import { RECOVERED_SCENE_SETTINGS } from './data/scene-settings.js';

const SCENE_OBJECTS = [
  '#wt-layer-sky', '#wt-layer-mid', '#wt-layer-aegis', '.wt-aegis-warmth',
  '#wt-cave-frame', '#wt-title-mark', '#wt-stone-terrace', '#wt-braziers',
  '.wt-brazier-left', '.wt-brazier-right', '#wt-layer-table', '#wt-cards-arc',
];

function readJson(key) {
  try { return JSON.parse(localStorage.getItem(key) || 'null'); }
  catch { return null; }
}

/** Restores the approved scene/card values without mounting editor controls. */
export function applyWarTableSettings(host) {
  if (!host) return;

  const storedScene = readJson('wt-scene-editor-v1');
  const scene = storedScene && typeof storedScene === 'object'
    ? { ...RECOVERED_SCENE_SETTINGS.scene, ...storedScene,
        objects: { ...RECOVERED_SCENE_SETTINGS.scene.objects, ...(storedScene.objects || {}) } }
    : RECOVERED_SCENE_SETTINGS.scene;

  Object.entries(scene.objects || {}).forEach(([rawIndex, value]) => {
    const index = Number(rawIndex);
    const selector = Number.isInteger(index) && index >= 0
      ? (index < SCENE_OBJECTS.length
        ? SCENE_OBJECTS[index]
        : '.wt-card-item:nth-child(' + (index - SCENE_OBJECTS.length + 1) + ')')
      : null;
    const el = selector ? host.querySelector(selector) : null;
    if (!el || !value || typeof value !== 'object') return;
    const d = value;
    el.style.translate = ((Number(d.x) || 0) / 16.48) + 'cqw ' + ((Number(d.y) || 0) / 16.48) + 'cqw';
    el.style.scale = String(Number.isFinite(Number(d.s)) ? d.s : 1);
    el.style.rotate = (Number(d.r) || 0) + 'deg';
    if (d.o !== undefined) el.style.opacity = String(d.o);
    if (d.v !== undefined) el.style.visibility = d.v ? '' : 'hidden';
    if (d.z !== undefined) el.style.zIndex = d.z ? String(d.z) : '';
    el.style.filter = 'brightness(' + (Number.isFinite(Number(d.b)) ? d.b : 1) +
      ') contrast(' + (Number.isFinite(Number(d.c)) ? d.c : 1) +
      ') blur(' + (Number(d.blur) || 0) + 'px)';
  });

  const atmosphere = host.querySelector('#wt-atmosphere');
  const warmth = host.querySelector('.wt-aegis-warmth');
  if (atmosphere && scene.fx !== undefined) atmosphere.style.opacity = String(scene.fx);
  if (warmth && scene.warm !== undefined) warmth.style.filter = 'blur(20px) brightness(' + scene.warm + ')';
  if (scene.speed !== undefined) host.style.setProperty('--wt-editor-speed', String(scene.speed));
  if (scene.parallax !== undefined) host.dataset.parallax = scene.parallax ? 'on' : 'off';
  if (atmosphere && scene.fxvisible !== undefined) atmosphere.style.display = scene.fxvisible ? '' : 'none';

  const storedCards = readJson('wt-card-editor-v1');
  const savedCards = Array.isArray(storedCards) && storedCards.length
    ? RECOVERED_SCENE_SETTINGS.cards.map((base, i) => ({ ...base, ...(storedCards[i] || {}) }))
    : RECOVERED_SCENE_SETTINGS.cards;
  const cards = [...host.querySelectorAll('.wt-card-item')];

  cards.forEach((el, index) => {
    const d = savedCards[index];
    if (!d) return;
    const img = el.querySelector('img');
    el.style.left = Number(d.left) + '%';
    el.style.top = Number(d.top) + '%';
    el.style.width = (Number(d.width) / 16.48) + 'cqw';
    el.style.height = Number(d.height) ? (Number(d.height) / 16.48) + 'cqw' : 'auto';
    el.style.zIndex = d.z ? String(d.z) : '';
    el.style.opacity = String(d.opacity);
    el.style.pointerEvents = d.enabled ? 'auto' : 'none';
    if (img) {
      img.style.objectFit = d.fit || 'contain';
      img.style.objectPosition = (d.imageX ?? 50) + '% ' + (d.imageY ?? 50) + '%';
      img.style.borderRadius = Number(d.radius || 0) + 'px';
    }

    const transform = (hover = false) => {
      const lift = hover ? Number(d.hoverLift ?? 20) : 0;
      const scale = Number(d.scale ?? 1) * (hover ? Number(d.hoverScale ?? 1.16) : 1);
      el.style.transformOrigin = d.origin || 'center bottom';
      el.style.transform = 'translate(-50%, calc(-50% - ' + (lift / 16.48) + 'cqw)) perspective(' +
        (Number(d.perspective ?? 720) / 16.48) + 'cqw) rotateX(' + Number(d.tiltX ?? 0) +
        'deg) rotateY(' + Number(d.tiltY ?? 0) + 'deg) rotateZ(' + Number(d.rotate ?? 0) +
        'deg) scale(' + scale + ')';
      const brightness = hover ? Number(d.hoverBrightness ?? 1.09) : Number(d.brightness ?? 1);
      el.style.filter = 'brightness(' + brightness + ') contrast(' + Number(d.contrast ?? 1) +
        ') saturate(' + Number(d.saturation ?? 1) + ') blur(' + Number(d.blur ?? 0) +
        'px) drop-shadow(' + Number(d.shadowX ?? 0) + 'px ' + Number(d.shadowY ?? 14) +
        'px ' + Number(d.shadowBlur ?? 18) + 'px rgba(0,0,0,' + Number(d.shadowAlpha ?? .85) + '))';
    };
    transform(false);
    el.addEventListener('mouseenter', () => transform(true));
    el.addEventListener('mouseleave', () => {
      if (!el.classList.contains('is-selected')) transform(false);
    });
  });
}
