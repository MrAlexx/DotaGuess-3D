import { useEffect, useRef } from 'react'
import { mountWarTableScene } from './war-table/scene-runtime'
import { applyWarTableSettings } from './war-table/settings-runtime'
import { mountWarTableEffects } from './war-table/effects-runtime'
import { mountSceneEditor } from './war-table/editor-runtime'
import { mountCardSettings } from './war-table/cards-runtime'
import './war-table/scene.css'
import './war-table/integration.css'

type HomeRoute = 'classic' | 'quotes' | 'abilities' | 'loading' | 'chronicles' | 'items'
type Props = { onNavigate: (page: HomeRoute) => void }

const sceneMarkup = `
<section id="wt-scene-host" aria-label="2.5D сцена військового столу з меню">
  <div id="wt-layer-sky" class="wt-depth-layer" style="z-index:5">
    <img class="wt-bg-cover" src="image_7098849e.webp" alt="Небо та гори" fetchpriority="high" decoding="async" />
  </div>
  <div id="wt-cave-frame" aria-hidden="true"><img src="image_4d777715.webp" decoding="async" alt="" /></div>
  <div class="wt-aegis-warmth"></div>
  <div id="wt-layer-mid" class="wt-depth-layer" style="z-index:15">
    <img src="image_dcea1c19.webp" decoding="async" alt="Статуї воїнів" />
  </div>
  <div id="wt-layer-aegis" class="wt-depth-layer" aria-hidden="true">
    <img src="image_b593758c.webp" decoding="async" alt="" />
  </div>
  <div id="wt-title-mark" aria-hidden="true"><img src="image_749c0da6.webp" decoding="async" alt="" /></div>
  <div id="wt-stone-terrace" aria-hidden="true"><img src="image_bcbc0c4b.webp" decoding="async" alt="" /></div>
  <div id="wt-braziers" aria-hidden="true">
    <img class="wt-brazier wt-brazier-left" src="image_22ec837c.webp" decoding="async" alt="" />
    <img class="wt-brazier wt-brazier-right" src="image_22ec837c.webp" decoding="async" alt="" />
  </div>
  <div id="wt-layer-table" class="wt-depth-layer" style="z-index:20">
    <img src="image_f51fd525.webp" decoding="async" alt="Військовий стіл" />
  </div>
  <div id="wt-cards-arc"></div>
  <canvas id="wt-atmosphere"></canvas>
  <div class="wt-edge-vignette"></div>
  <div id="wt-section-dialog" class="wt-dialog" role="dialog" aria-modal="true" aria-labelledby="wt-dialog-heading">
    <div class="wt-dialog-panel">
      <div class="wt-dialog-header">
        <h2 id="wt-dialog-heading" class="wt-dialog-title">Розділ</h2>
        <button id="wt-dialog-close" type="button" class="wt-dialog-close">Закрити ✕</button>
      </div>
      <div class="wt-dialog-content">
        <img id="wt-dialog-thumb" alt="" decoding="async" class="wt-dialog-thumb" />
        <div class="wt-dialog-copy">
          <p id="wt-dialog-summary" class="wt-dialog-summary"></p>
          <div class="wt-dialog-badges">
            <span class="wt-dialog-badge wt-dialog-badge-accent">Пункт меню на столі</span>
            <span class="wt-dialog-badge">2.5D сцена</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>
`

export default function HomePage({ onNavigate }: Props) {
  const mountRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    mount.innerHTML = sceneMarkup
    const host = mount.querySelector<HTMLElement>('#wt-scene-host')
    if (!host) return

    const routes: Record<string, HomeRoute> = {
      '01': 'classic',
      '02': 'quotes',
      '03': 'abilities',
      '04': 'loading',
      '05': 'chronicles',
      '06': 'items',
    }

    const disposeScene = mountWarTableScene(host, (sectionId: string) => {
      const route = routes[sectionId]
      if (route) onNavigate(route)
    })
    // Apply the approved scene/card values silently: no public configurator UI.
    applyWarTableSettings(host)
    const disposeEffects = mountWarTableEffects(host)
    // Keep the constructor private: it is mounted only when explicitly requested by query string.
    if (new URLSearchParams(window.location.search).get('constructor') === '1') {
      mountSceneEditor(host)
      mountCardSettings(host)
    }

    return () => {
      disposeEffects?.()
      disposeScene?.()
      mount.innerHTML = ''
    }
  }, [onNavigate])

  return <div className="wt-scene-frame" ref={mountRef} />
}
