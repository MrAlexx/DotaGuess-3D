import { useEffect, useRef, useState } from 'react'
import type { Hero } from '../types'

// Load the viewer code when the current round is known, well before victory.
let viewerModulePromise: Promise<typeof import('dota-loadout')> | null = null
const getViewerModule = () => viewerModulePromise ??= import('dota-loadout')
const modelPreloads = new Map<string, Promise<void>>()
const ASSET_ROOT = 'https://loadout.nyan.cafe/'

export function preloadHeroModel(modelId: string | null | undefined) {
  if (!modelId) return Promise.resolve()
  const cached = modelPreloads.get(modelId)
  if (cached) return cached

  void getViewerModule().catch(() => {})
  const task = (async () => {
    try {
      const root = new URL(`heroes/${modelId}/`, ASSET_ROOT).href
      const response = await fetch(`${root}hero.json`, { cache: 'force-cache' })
      if (!response.ok) return
      const manifest = await response.json() as Record<string, unknown>
      const files = new Set<string>()
      const visit = (value: unknown) => {
        if (typeof value === 'string') {
          if (/\.(?:glb|webp|png|jpe?g|ktx2|bin)(?:[?#].*)?$/i.test(value)) files.add(value)
        } else if (Array.isArray(value)) {
          value.forEach(visit)
        } else if (value && typeof value === 'object') {
          Object.values(value as Record<string, unknown>).forEach(visit)
        }
      }
      visit(manifest)
      const urls = [...files].map(file => new URL(file, root).href)
      // Warm the browser HTTP cache before the player wins. A small concurrency
      // limit avoids a burst of requests and keeps the active game responsive.
      for (let i = 0; i < urls.length; i += 4) {
        await Promise.all(urls.slice(i, i + 4).map(async url => {
          try {
            const asset = await fetch(url, { cache: 'force-cache' })
            if (asset.ok) await asset.arrayBuffer()
          } catch { /* the viewer will report a real loading error if needed */ }
        }))
      }
    } catch { /* preloading is opportunistic; normal loading remains available */ }
  })()
  modelPreloads.set(modelId, task)
  return task
}

type Props = {
  hero: Hero
  modelId: string | null
  showHint?: boolean
  onSettled?: () => void
}

export default function HeroModelView({ hero, modelId, showHint = true, onSettled }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [loading, setLoading] = useState(true)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    let alive = true
    let viewer: { dispose: () => void; load: (id: string) => Promise<unknown> } | undefined
    setLoading(true)
    setProgress(0)
    setError(false)

    if (!modelId) {
      setLoading(false)
      setError(true)
      onSettled?.()
      return
    }

    const requestedModelId = modelId
    async function initialize() {
      try {
        const { HeroViewer } = await getViewerModule()
        if (!alive || !canvas) return
        const activeViewer = new HeroViewer(canvas, {
          controls: true,
          wheel: 'zoom',
          framing: 'hero',
          pixelRatio: Math.min(window.devicePixelRatio || 1, 1.1),
          textureScale: 0.5,
          bloom: false,
          softParticles: false,
          onProgress: (loaded, total) => {
            if (alive && total > 0) setProgress(loaded / total)
          },
        })
        viewer = activeViewer
        const result = await activeViewer.load(requestedModelId)
        if (alive) {
          setLoading(false)
          if (!result) setError(true)
          onSettled?.()
        }
      } catch {
        if (alive) {
          setLoading(false)
          setError(true)
          onSettled?.()
        }
      }
    }

    void initialize()
    return () => {
      alive = false
      viewer?.dispose()
    }
  }, [modelId])

  return (
    <div className="hero-model-stage">
      <canvas ref={canvasRef} aria-label={`3D-модель героя ${hero.name}`} />
      {loading && !error && (
        <div className="hero-model-status">
          <span className="model-spinner" />
          <b>Завантаження 3D-моделі</b>
          <small>{progress > 0 ? `${Math.round(progress * 100)}%` : 'Підключення до бібліотеки dota-loadout…'}</small>
        </div>
      )}
      {error && (
        <div className="hero-model-fallback">
          <img src={hero.image} alt="" />
          <b>{modelId ? '3D-модель тимчасово недоступна' : 'Для цього героя ще немає готової 3D-моделі'}</b>
          <small>{modelId ? 'Перевір підключення до бібліотеки.' : 'Цього героя додамо окремо пізніше.'}</small>
        </div>
      )}
      {showHint && <div className="hero-model-hint">Перетягни мишкою — обертання · Коліщатко — масштаб</div>}
    </div>
  )
}
