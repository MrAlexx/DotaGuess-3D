import { useEffect, useRef, useState } from 'react'
import type { Hero } from '../types'
import { useTranslation } from '../i18n'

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
      const addFile = (value: unknown, prefix = '') => {
        if (typeof value === 'string' && /\.(?:glb|webp|png|jpe?g|ktx2|bin)(?:[?#].*)?$/i.test(value)) {
          files.add(prefix + value.replace(/^\/+/, ''))
        }
      }
      const values = (value: unknown) => value && typeof value === 'object' && !Array.isArray(value)
        ? Object.values(value as Record<string, unknown>)
        : []

      // The loadout service keeps hero models at their manifest paths, hero materials under
      // textures/, and particle textures under fx/. Resolve each namespace explicitly instead
      // of treating every filename in the manifest as a file at the hero root.
      for (const file of values(manifest.models)) addFile(file)
      for (const material of values(manifest.materials)) {
        if (!material || typeof material !== 'object') continue
        const record = material as Record<string, unknown>
        for (const key of ['color', 'masks', 'specular', 'normal', 'detail', 'fresnel', 'cube']) {
          addFile(record[key], 'textures/')
        }
      }
      for (const texture of values(manifest.textures)) {
        if (texture && typeof texture === 'object') addFile((texture as Record<string, unknown>).file, 'fx/')
      }
      const extraModels = [
        ...(Array.isArray(manifest.props) ? manifest.props : []),
        ...values(manifest.fxModels),
      ]
      for (const model of extraModels) {
        if (model && typeof model === 'object') addFile((model as Record<string, unknown>).file)
      }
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
  const { t } = useTranslation()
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
      <canvas ref={canvasRef} aria-label={`${t('3D character model')} ${hero.name}`} />
      {loading && !error && (
        <div className="hero-model-status">
          <span className="model-spinner" />
          <b>{t('Loading 3D model')}</b>
          <small>{progress > 0 ? `${Math.round(progress * 100)}%` : t('Connecting to the dota-loadout library…')}</small>
        </div>
      )}
      {error && (
        <div className="hero-model-fallback">
          <img src={hero.image} alt="" />
          <b>{modelId ? t('3D model temporarily unavailable') : t('No 3D model is available for this hero yet')}</b>
          <small>{modelId ? t('Check the library connection.') : t('This hero will be added separately later.')}</small>
        </div>
      )}
      {showHint && <div className="hero-model-hint">{t('Drag to rotate · Scroll to zoom')}</div>}
    </div>
  )
}
