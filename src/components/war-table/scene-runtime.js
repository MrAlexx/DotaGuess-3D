import { SECTIONS } from './data/sections.js';

    export function mountWarTableScene(host, onNavigate) {

      // Шлях до папки з ассетами (за потреби змінити на '/assets/war-table/')
      const ASSETS_PREFIX = '/assets/war-table-latest';

      function resolvePath(fileName) {
        if (!ASSETS_PREFIX) return fileName;
        return ASSETS_PREFIX.endsWith('/') ? `${ASSETS_PREFIX}${fileName}` : `${ASSETS_PREFIX}/${fileName}`;
      }

      host.querySelectorAll('img[src]').forEach((img) => {
        const raw = img.getAttribute('src');
        if (raw && !raw.startsWith('http') && !raw.startsWith('data:') && !raw.startsWith('assets/')) {
          img.setAttribute('src', resolvePath(raw));
        }
      });

      const cardsArc = host.querySelector('#wt-cards-arc');
const dialog = host.querySelector('#wt-section-dialog');
      const dialogHeading = host.querySelector('#wt-dialog-heading');
      const dialogThumb = host.querySelector('#wt-dialog-thumb');
      const dialogSummary = host.querySelector('#wt-dialog-summary');
      const dialogClose = host.querySelector('#wt-dialog-close');
function hideDialog() {
        dialog.classList.remove('is-open');
      }

      dialogClose.addEventListener('click', hideDialog);
      dialog.addEventListener('click', (e) => {
        if (e.target === dialog) hideDialog();
      });

      cardsArc.innerHTML = '';

      SECTIONS.forEach((sec) => {
        const cardSrc = resolvePath(sec.file);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'wt-card-item';
        btn.style.left = sec.left;
        btn.style.top = sec.top;
        btn.setAttribute('aria-label', sec.title);

        const img = document.createElement('img');
        img.src = cardSrc;
        img.alt = sec.title;
        img.decoding = 'async';
        btn.appendChild(img);

        const baseTransform = `translate(-50%, -50%) perspective(720px) rotateX(${sec.tiltX}) rotateZ(${sec.rot})`;
        const activeTransform = `translate(-50%, calc(-50% - 20px)) perspective(720px) rotateX(16deg) rotateZ(${sec.rot}) scale(1.16)`;

        btn.style.transform = baseTransform;
        btn.dataset.baseTransform = baseTransform;
        btn.dataset.activeTransform = activeTransform;

        btn.addEventListener('mouseenter', () => {
          btn.style.transform = activeTransform;
        });

        btn.addEventListener('mouseleave', () => {
          if (!btn.classList.contains('is-selected')) {
            btn.style.transform = baseTransform;
          }
        });

        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          host.querySelectorAll('.wt-card-item').forEach((node) => {
            node.classList.remove('is-selected');
            node.style.transform = node.dataset.baseTransform || baseTransform;
          });

          btn.classList.add('is-selected');
          btn.style.transform = activeTransform;
if (typeof onNavigate === 'function') { onNavigate(String(sec.id).padStart(2, '0')); return; }
          dialogHeading.textContent = sec.title;
          dialogThumb.src = cardSrc;
          dialogThumb.alt = sec.title;
          dialogSummary.textContent = sec.summary;
          dialog.classList.add('is-open');
        });

        cardsArc.appendChild(btn);
      });

      const skyLayer = host.querySelector('#wt-layer-sky');
      const midLayer = host.querySelector('#wt-layer-mid');
      const aegisLayer = host.querySelector('#wt-layer-aegis');
      const tableLayer = host.querySelector('#wt-layer-table');
      const currentPreset = { x: 0, y: 0, scale: 1 };
      const pointerTarget = { x: 0, y: 0 };
      const pointerSmooth = { x: 0, y: 0 };

      function trackPointer(clientX, clientY) {
        const rect = host.getBoundingClientRect();
        const nx = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
        const ny = ((clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
        pointerTarget.x = Math.max(-1, Math.min(1, nx));
        pointerTarget.y = Math.max(-1, Math.min(1, ny));
      }

      const onPointerMove = (e) => trackPointer(e.clientX, e.clientY);
      host.addEventListener('pointermove', onPointerMove);
      const onTouchMove = (e) => {
        if (e.touches && e.touches.length > 0) {
          trackPointer(e.touches[0].clientX, e.touches[0].clientY);
        }
      };
      host.addEventListener('touchmove', onTouchMove, { passive: true });

      const fxCanvas = host.querySelector('#wt-atmosphere');
      const fxCtx = fxCanvas.getContext('2d');

      let sceneWidth = 1;
      let sceneHeight = 1;
      function fitCanvas() {
        const rect = host.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        sceneWidth = Math.max(1, rect.width);
        sceneHeight = Math.max(1, rect.height);
        const w = Math.max(1, Math.floor(sceneWidth));
        const h = Math.max(1, Math.floor(sceneHeight));
        fxCanvas.width = Math.floor(w * dpr);
        fxCanvas.height = Math.floor(h * dpr);
        fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      fitCanvas();
      window.addEventListener('resize', fitCanvas);

      const mistClouds = Array.from({ length: 28 }, (_, i) => ({
        xRatio: 0.05 + (i / 27) * 0.9,
        yRatio: 0.42 + (i % 5) * 0.054,
        rx: 170 + (i % 4) * 64,
        ry: 42 + (i % 3) * 16,
        driftSpeed: 0.14 + (i % 5) * 0.05,
        waveSpeed: 0.34 + (i % 4) * 0.1,
        phase: i * 0.77,
        opacity: 0.12 + (i % 3) * 0.05
      }));

      const mistSprite = document.createElement('canvas');
      mistSprite.width = mistSprite.height = 256;
      const mistCtx = mistSprite.getContext('2d');
      const mistGradient = mistCtx.createRadialGradient(128, 128, 5, 128, 128, 128);
      mistGradient.addColorStop(0, 'rgba(202, 216, 230, 1)');
      mistGradient.addColorStop(0.55, 'rgba(150, 168, 188, 0.55)');
      mistGradient.addColorStop(1, 'rgba(25, 32, 42, 0)');
      mistCtx.fillStyle = mistGradient;
      mistCtx.fillRect(0, 0, 256, 256);

      const sparks = Array.from({ length: 65 }, (_, i) => ({
        xRatio: 0.18 + ((i * 37) % 64) / 100,
        yRatio: 0.55 + ((i * 23) % 42) / 100,
        riseSpeed: 0.025 + (i % 6) * 0.011,
        swaySpeed: 0.8 + (i % 5) * 0.35,
        swayRadius: 8 + (i % 4) * 5,
        size: 1.4 + (i % 3) * 0.9,
        phase: i * 0.63,
        offset: (i * 0.19) % 1
      }));

      let animationFrameId = 0;
      let editorSpeed = 1;
      let lastSpeedRead = 0;
      let lastFrame = 0;
      function step(nowMs) {
        if (document.hidden) { animationFrameId = requestAnimationFrame(step); return; }
        if (nowMs - lastFrame < 1000 / 30) { animationFrameId = requestAnimationFrame(step); return; }
        lastFrame = nowMs;
        if (nowMs - lastSpeedRead > 1000) {
          const configuredSpeed = Number.parseFloat(getComputedStyle(host).getPropertyValue('--wt-editor-speed'));
          editorSpeed = Number.isFinite(configuredSpeed) ? configuredSpeed : 1;
          lastSpeedRead = nowMs;
        }
        const t = nowMs * 0.001 * editorSpeed;
        const w = sceneWidth;
        const h = sceneHeight;

        const parallaxEnabled = host.dataset.parallax !== 'off';
        const targetX = (parallaxEnabled ? pointerTarget.x : 0) + currentPreset.x;
        const targetY = (parallaxEnabled ? pointerTarget.y : 0) + currentPreset.y;
        pointerSmooth.x += (targetX - pointerSmooth.x) * 0.08;
        pointerSmooth.y += (targetY - pointerSmooth.y) * 0.08;

        const z = currentPreset.scale;
        skyLayer.style.transform = `translate3d(${-pointerSmooth.x * 8 / 16.48}cqw, ${-pointerSmooth.y * 5 / 16.48}cqw, 0) scale(${z})`;
        midLayer.style.transform = `translate3d(${-pointerSmooth.x * 17 / 16.48}cqw, ${-pointerSmooth.y * 11 / 16.48}cqw, 0) scale(${z})`;
        aegisLayer.style.transform = `translate3d(${-pointerSmooth.x * 25 / 16.48}cqw, ${-pointerSmooth.y * 16 / 16.48}cqw, 0) scale(${z})`;
        tableLayer.style.transform = `translate3d(${-pointerSmooth.x * 38 / 16.48}cqw, ${-pointerSmooth.y * 22 / 16.48}cqw, 0) scale(${z})`;
        cardsArc.style.transform = `translate3d(${-pointerSmooth.x * 46 / 16.48}cqw, ${-pointerSmooth.y * 26 / 16.48}cqw, 0) scale(${z})`;

        fxCtx.clearRect(0, 0, w, h);

        mistClouds.forEach((f) => {
          const fx = w * f.xRatio + Math.sin(t * f.waveSpeed + f.phase) * 48 + Math.cos(t * f.driftSpeed + f.phase) * 26 - pointerSmooth.x * 18;
          const fy = h * f.yRatio + Math.cos(t * (f.waveSpeed * 0.65) + f.phase) * 9 - pointerSmooth.y * 10;
          fxCtx.globalAlpha = f.opacity;
          fxCtx.drawImage(mistSprite, fx - f.rx, fy - f.ry, f.rx * 2, f.ry * 2);
          fxCtx.globalAlpha = 1;
        });

        sparks.forEach((em) => {
          const progress = (t * em.riseSpeed + em.offset) % 1;
          const alpha = Math.sin(progress * Math.PI) * 0.75;
          const ex = w * em.xRatio + Math.sin(t * em.swaySpeed + em.phase) * em.swayRadius - pointerSmooth.x * 20;
          const ey = h * (em.yRatio - progress * 0.42) - pointerSmooth.y * 14;

          fxCtx.fillStyle = `rgba(255, 198, 86, ${alpha})`;
          fxCtx.beginPath();
          fxCtx.arc(ex, ey, em.size, 0, Math.PI * 2);
          fxCtx.fill();
        });

        animationFrameId = requestAnimationFrame(step);
      }

      animationFrameId = requestAnimationFrame(step);
    
      return () => {
        cancelAnimationFrame(animationFrameId);
        window.removeEventListener('resize', fitCanvas);
        host.removeEventListener('pointermove', onPointerMove);
        host.removeEventListener('touchmove', onTouchMove);
      };
    }
