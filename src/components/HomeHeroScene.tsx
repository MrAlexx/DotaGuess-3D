import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import type { HeroViewer } from 'dota-loadout'

const HERO_ROTATION = [
  'antimage',
  'pudge',
  'juggernaut',
  'axe',
  'crystal_maiden',
  'invoker',
  'dragon_knight',
  'queenofpain',
  'nevermore',
  'earthshaker',
]

type ViewerInternals = HeroViewer & {
  hero?: {
    turntable: THREE.Group
    lib: { group: THREE.Group }
  } | null
  hdr: THREE.WebGLRenderTarget
  sun: THREE.DirectionalLight
}

function createSilhouetteMaterial(side: THREE.Side) {
  const material = new THREE.MeshStandardMaterial({
    color: 0x05080c,
    emissive: 0x102334,
    emissiveIntensity: 0.72,
    roughness: 0.94,
    metalness: 0.08,
    side,
  })

  material.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <dithering_fragment>',
      `#include <dithering_fragment>
      float dgRim = pow(1.0 - max(dot(normalize(normal), normalize(vViewPosition)), 0.0), 2.7);
      vec3 dgRimColor = mix(vec3(0.12, 0.25, 0.34), vec3(0.46, 0.31, 0.16), dgRim * 0.38);
      gl_FragColor.rgb += dgRimColor * dgRim * 1.65;`,
    )
  }
  material.customProgramCacheKey = () => 'dotaguess-home-hero-silhouette-v1'
  return material
}

function applySilhouette(viewer: HeroViewer) {
  const internal = viewer as ViewerInternals
  const hero = internal.hero
  if (!hero) return

  // Keep the actual Dota skeleton and idle animation, but replace the bright loadout shaders
  // with a single dark material and a restrained view-dependent rim light.
  hero.turntable.traverse(object => {
    const mesh = object as THREE.Mesh
    if (!mesh.isMesh) return
    const previous = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
    const replacements = previous.map(source => createSilhouetteMaterial(source.side))
    mesh.material = Array.isArray(mesh.material) ? replacements : replacements[0]
    previous.forEach(material => material.dispose())
    mesh.castShadow = false
    mesh.receiveShadow = false
  })

  // The stock particle systems are deliberately disabled here; the page supplies lighter CSS mist.
  hero.lib.group.visible = false
  internal.sun.intensity = 0
  internal.renderer.shadowMap.enabled = false
  internal.hdr.samples = 0
  viewer.zoom(1.08)
}

function shuffledHeroes() {
  const result = [...HERO_ROTATION]
  for (let index = result.length - 1; index > 0; index--) {
    const swap = Math.floor(Math.random() * (index + 1))
    ;[result[index], result[swap]] = [result[swap], result[index]]
  }
  return result
}

export default function HomeHeroScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [changing, setChanging] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    let alive = true
    let timer = 0
    let viewer: HeroViewer | null = null
    let rotation: string[] = []
    let index = 0
    let inView = true
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      if (!inView) {
        window.clearTimeout(timer)
        timer = 0
      } else if (viewer && !reducedMotion && !timer) {
        scheduleNext()
      }
    })
    observer.observe(canvas)

    const scheduleNext = () => {
      if (!alive || reducedMotion || !inView) return
      window.clearTimeout(timer)
      timer = window.setTimeout(() => { void showNext() }, 9200)
    }

    const showNext = async (initial = false) => {
      if (!viewer || !alive) return
      if (index >= rotation.length) {
        rotation = shuffledHeroes()
        index = 0
      }
      const heroId = rotation[index++]
      if (!initial) setChanging(true)
      try {
        const loaded = await viewer.load(heroId)
        if (!alive || !loaded) return
        applySilhouette(viewer)
        setFailed(false)
        setChanging(false)
        if (!initial && index % 2 === 0) viewer.rotate(0.11, { relative: true })
      } catch (error) {
        console.warn('Не вдалося завантажити силует героя для головної:', heroId, error)
        if (alive) {
          setFailed(true)
          setChanging(false)
        }
      }
      scheduleNext()
    }

    const initialize = async () => {
      try {
        const { HeroViewer: Viewer } = await import('dota-loadout')
        if (!alive) return
        viewer = new Viewer(canvas, {
          controls: false,
          wheel: false,
          framing: 'hero',
          pixelRatio: Math.min(window.devicePixelRatio || 1, 0.95),
          textureScale: 0.5,
          bloom: false,
          softParticles: false,
        })
        const internal = viewer as ViewerInternals
        internal.renderer.shadowMap.enabled = false
        internal.hdr.samples = 0

        const ambient = new THREE.AmbientLight(0x9db8cf, 0.48)
        const coldRim = new THREE.DirectionalLight(0x9ac9e5, 2.2)
        coldRim.position.set(-3.5, 4.5, -4)
        const warmRim = new THREE.DirectionalLight(0xd5a66b, 1.35)
        warmRim.position.set(4.5, 2.2, -2.5)
        viewer.scene.add(ambient, coldRim, warmRim)

        rotation = shuffledHeroes()
        await showNext(true)
      } catch (error) {
        console.warn('3D-сцена героя недоступна:', error)
        if (alive) setFailed(true)
      }
    }

    void initialize()
    return () => {
      alive = false
      window.clearTimeout(timer)
      observer.disconnect()
      viewer?.dispose()
    }
  }, [])

  return (
    <div className={`home-hero-scene${changing ? ' is-changing' : ''}`} aria-hidden="true">
      <canvas ref={canvasRef} />
      {failed && <div className="home-hero-fallback" />}
      <div className="home-hero-mist"><i /><i /><i /></div>
      <div className="home-hero-question-wrap"><span className="home-hero-question">?</span></div>
      <div className="home-hero-sparks" />
    </div>
  )
}
