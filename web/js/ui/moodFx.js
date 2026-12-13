/* Web-only mood distortion controller.
 *
 * Extension points (keep engine free of DOM):
 * - intensityFor(r)          tier → visual knobs
 * - tears / scars / glyphs   additive overlay systems; clear via clearEffects/reset
 * - getRadarDistort()        visual-only radar wobble (no subject mutation)
 * - createMoodFx({ onClimaxStart, onClimaxDone, submitAnswer, onAnimFrame })
 *
 * Lifecycle: update(mood) drives tiers; clearEffects() after climax settlement;
 * reset() on io.clear / new run (unfreezes FX). RAF runs only while needsAnim().
 */

const GLITCH_CHARS = '░▒▓█ｱｲｳｴｵｶｷｸｹｺ￥※†‡♠♣#$%@&*<>/\\╬╫╪';
const BLOCK_CHAR = '█';
const POSITIVE_RE = /认真|练习|报名|是|努力|学习|上课|参加|同意|好的|去/;
const NEGATIVE_RE = /否|不|逃课|玩手机|放弃|拒绝|躺|睡|算了|随便/;
const HALLUCINATION_LABELS = [
  '1. 一切都会好起来的',
  '2. 再试一次就行',
  '3. 没有人注意到你',
  '4. 出去走走',
];

const FAST = typeof window !== 'undefined'
  && new URLSearchParams(window.location.search).has('fast');

function clamp01(v) {
  if (v < 0) return 0;
  if (v > 1) return 1;
  return v;
}

function rand(a, b) {
  return a + Math.random() * (b - a);
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function tierFromRatio(r) {
  if (r <= 0) return 'zero';
  if (r <= 0.05) return 'bleed';
  if (r < 0.1) return 'critical';
  if (r < 0.2) return 'worse';
  if (r < 0.3) return 'bad';
  if (r < 0.4) return 'low';
  if (r < 0.5) return 'mid';
  if (r < 0.6) return 'tint2';
  if (r < 0.7) return 'tint1';
  return 'ok';
}

function intensityFor(r) {
  return {
    red: r >= 0.7 ? 0 : clamp01((0.7 - r) / 0.7) * 0.55,
    glitchPx: r >= 0.6 ? 0 : Math.round((0.6 - r) * 8),
    shake: r >= 0.2 ? 0 : Math.round((0.2 - r) * 14),
    mosaic: r >= 0.15 ? 0 : clamp01((0.15 - r) / 0.15) * 0.55,
    invertPulse: r < 0.1,
    floatGlyphs: r < 0.4,
    popups: r < 0.3,
    smiles: r < 0.1,
    bleed: r <= 0.05,
    scars: r < 0.1,
    /** Region tear / misalignment bands */
    tears: r < 0.4,
    tearMax: r < 0.1 ? 3 : r < 0.2 ? 2 : r < 0.4 ? 1 : 0,
    /** Radar visual-only jitter (does not change real subject values) */
    radarJitter: r < 0.5 ? clamp01((0.5 - r) / 0.5) : 0,
  };
}

function createGlyphTrack(text) {
  const chars = Array.from(String(text ?? ''));
  return chars.map((ch) => ({
    base: ch,
    state: 'normal',
    shown: ch,
  }));
}

function evolveGlyph(g, r) {
  if (g.base === ' ' || g.base === '\n' || g.base === '\t') return;
  const tickChance = r < 0.2 ? 0.55 : r < 0.35 ? 0.38 : r < 0.5 ? 0.22 : 0.08;
  const recover = r < 0.2 ? 0.04 : r < 0.4 ? 0.1 : 0.22;
  if (g.state === 'normal') {
    if (Math.random() < tickChance) {
      g.state = 'glitch';
      g.shown = GLITCH_CHARS.charAt(Math.floor(Math.random() * GLITCH_CHARS.length));
    }
  } else if (g.state === 'glitch') {
    if (Math.random() < recover) {
      g.state = 'normal';
      g.shown = g.base;
    } else if (Math.random() < 0.3) {
      g.state = 'block';
      g.shown = BLOCK_CHAR;
    } else if (Math.random() < tickChance) {
      g.shown = GLITCH_CHARS.charAt(Math.floor(Math.random() * GLITCH_CHARS.length));
    }
  } else if (g.state === 'block') {
    if (Math.random() < recover * 0.6) {
      g.state = 'normal';
      g.shown = g.base;
    }
  }
}

function trackToText(track) {
  let out = '';
  for (let i = 0; i < track.length; i++) {
    const ch = track[i].shown;
    out += ch === '' ? '\u00a0' : ch;
  }
  return out;
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * @param {object} opts
 * @param {HTMLElement} opts.appEl
 * @param {HTMLElement} opts.fxRoot
 * @param {() => void} [opts.onClimaxStart]
 * @param {() => void} [opts.onClimaxDone]
 * @param {(value: string) => void} [opts.submitAnswer]
 * @param {() => void} [opts.onAnimFrame]
 */
export function createMoodFx(opts) {
  const appEl = opts.appEl;
  const fxRoot = opts.fxRoot;
  const fast = FAST || !!opts.fast;
  const onAnimFrame = typeof opts.onAnimFrame === 'function' ? opts.onAnimFrame : null;

  const scarCanvas = fxRoot.querySelector('#scarCanvas');
  const tearHost = fxRoot.querySelector('#fxTearHost');
  const floatHost = fxRoot.querySelector('#fxFloatHost');
  const popupHost = fxRoot.querySelector('#fxPopupHost');
  const climaxEl = fxRoot.querySelector('#fxClimax');
  const scarCtx = scarCanvas && scarCanvas.getContext ? scarCanvas.getContext('2d') : null;

  let ratio = 1;
  let mood = 100;
  let moodMax = 100;
  let lastMood = null;
  let tier = 'ok';
  let intensity = intensityFor(1);
  let raf = 0;
  let lastTick = 0;
  let lastTearTick = 0;
  let running = false;
  let climaxStarted = false;
  let climaxDone = false;
  let climaxPromise = null;
  let climaxGen = 0;
  /** After settlement: visuals stay clean; ignore further low-mood FX until reset(). */
  let fxFrozen = false;
  let hijackTimer = 0;
  let popupTimer = 0;
  let floatTimer = 0;
  let smileTimer = 0;
  let invertTimer = 0;
  let glyphNodes = new Set();
  let scars = [];
  let drips = [];
  let tears = [];
  let radarPhase = 0;
  let climaxProgress = 0; // 0..1 during veil (fixed-count spawn progress)
  let climaxPhase = null;
  let syncBurst = 0;
  let resizeBound = false;
  let scarDirty = false;
  let continueAbort = null;
  const tearPool = [];
  const MAX_SCARS = 24;
  const MAX_DRIPS = 24;
  const MAX_TEARS = 3;
  const MAX_GLYPH_NODES = 24;
  const MAX_FLOATS = 6;
  const MAX_PARTICLES = 14;
  const MAX_CLIMAX_PARTICLES = 18;
  const CLIMAX_SCAR_TOTAL = fast ? 14 : 28;

  function resizeScar() {
    if (!scarCanvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    const w = window.innerWidth;
    const h = window.innerHeight;
    const tw = Math.floor(w * dpr);
    const th = Math.floor(h * dpr);
    if (scarCanvas.width !== tw || scarCanvas.height !== th) {
      scarCanvas.width = tw;
      scarCanvas.height = th;
      scarCanvas.style.width = w + 'px';
      scarCanvas.style.height = h + 'px';
    }
    if (scarCtx) scarCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function needsAnim() {
    if (fxFrozen) return false;
    if (climaxStarted && !climaxDone) return true;
    if (scars.length || drips.length) return true;
    if (tears.length || (intensity.tears && (intensity.tearMax || 0) > 0)) return true;
    if (glyphNodes.size > 0 && glyphsActive()) return true;
    if (intensity.radarJitter > 0) return true;
    if (floatTimer || popupTimer || smileTimer || invertTimer) return true;
    if (floatHost && floatHost.children.length > 0) return true;
    return false;
  }

  function ensureAnim() {
    if (!running && needsAnim()) start();
  }

  function applyCssVars() {
    const root = document.documentElement;
    let red = intensity.red;
    let shake = intensity.shake;
    let mosaicAmt = intensity.mosaic;
    let invertAmt = 0;
    let glitch = intensity.glitchPx;
    let chroma = ratio < 0.1 ? (0.1 - ratio) * 4 : 0;

    if (climaxPhase === 'veil') {
      const t = clamp01(climaxProgress);
      red = 0.35 + t * 0.5;
      shake = 2 + t * 18;
      mosaicAmt = 0.2 + t * 0.75;
      invertAmt = syncBurst;
      glitch = 2 + t * 10;
      chroma = 0.3 + t * 0.8;
    } else if (climaxPhase === 'black' || climaxPhase === 'ascii' || climaxPhase === 'black2' || climaxPhase === 'hold') {
      red = 0;
      shake = 0;
      mosaicAmt = 0;
      invertAmt = 0;
      glitch = 0;
      chroma = 0;
    }

    root.style.setProperty('--fx-red', String(red));
    root.style.setProperty('--fx-shake', shake + 'px');
    root.style.setProperty('--fx-shake-amt', String(clamp01(shake / 20)));
    root.style.setProperty('--fx-mosaic', String(mosaicAmt));
    root.style.setProperty('--fx-invert', String(invertAmt));
    root.style.setProperty('--fx-glitch', glitch + 'px');
    root.style.setProperty('--fx-chroma', String(chroma));

    appEl.classList.toggle('fx-shake', shake > 0);
    appEl.classList.toggle('fx-chroma', chroma > 0.05);
  }

  function setTier(next) {
    tier = next;
    appEl.dataset.fx = next;
    appEl.dataset.mood = next === 'ok' || next === 'tint1' ? 'ok'
      : next === 'tint2' || next === 'mid' ? 'mid'
        : next === 'low' || next === 'bad' ? 'low'
          : 'critical';
  }

  function addScar(strength) {
    if (scars.length >= MAX_SCARS) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const s = Math.min(5, Math.max(1, strength || 1));
    const climaxBoost = climaxPhase === 'veil' ? 1.55 : 1;
    const len = (48 + s * 22 + Math.random() * 55) * climaxBoost;
    const x = rand(w * 0.04, w * 0.92);
    const y = rand(h * 0.06, h * 0.92);
    const angle = rand(-Math.PI, Math.PI);
    const particles = [];
    const cap = climaxPhase === 'veil' ? MAX_CLIMAX_PARTICLES : MAX_PARTICLES;
    const n = Math.min(cap, Math.max(8, Math.floor((10 + s * 2) * (climaxBoost > 1 ? 1.2 : 1))));
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? 0 : i / (n - 1);
      const jitter = rand(-5, 5) * climaxBoost;
      particles.push({
        x: x + Math.cos(angle) * len * t + Math.cos(angle + Math.PI / 2) * jitter,
        y: y + Math.sin(angle) * len * t + Math.sin(angle + Math.PI / 2) * jitter,
        r: rand(1.6, 3.6 + s * 0.3) * (climaxBoost > 1 ? 1.2 : 1),
        a: rand(0.6, 0.98),
      });
    }
    scars.push({ particles, bleed: intensity.bleed || climaxPhase === 'veil' });
    ensureAnim();
  }

  function releaseTearEl(el) {
    if (!el) return;
    if (el.parentNode) el.parentNode.removeChild(el);
    el.style.cssText = '';
    el.className = 'fx-tear';
    if (tearPool.length < MAX_TEARS) tearPool.push(el);
  }

  function clearTears() {
    for (let i = 0; i < tears.length; i++) releaseTearEl(tears[i].el);
    tears = [];
  }

  function spawnTear() {
    if (!tearHost || fxFrozen || tears.length >= Math.min(MAX_TEARS, intensity.tearMax || 0)) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const el = tearPool.pop() || document.createElement('div');
    el.className = 'fx-tear';
    const bandH = rand(18, 64);
    const bandW = rand(w * 0.18, w * 0.5);
    const left = rand(0, Math.max(8, w - bandW));
    const top = rand(0, Math.max(8, h - bandH));
    el.style.width = bandW + 'px';
    el.style.height = bandH + 'px';
    el.style.left = left + 'px';
    el.style.top = top + 'px';
    const dx = rand(-28, 28);
    const dy = rand(-10, 10);
    el.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
    tearHost.appendChild(el);
    tears.push({
      el,
      dx,
      dy,
      targetDx: dx,
      targetDy: dy,
      life: fast ? rand(18, 40) : rand(40, 110),
      returning: false,
    });
    ensureAnim();
  }

  function tickTears() {
    if (fxFrozen || !intensity.tears) {
      if (tears.length) clearTears();
      return;
    }
    const want = intensity.tearMax || 0;
    if (tears.length < want && Math.random() < (ratio < 0.25 ? 0.45 : 0.28)) {
      spawnTear();
    }
    for (let i = tears.length - 1; i >= 0; i--) {
      const t = tears[i];
      t.life -= 1;
      if (!t.returning && t.life < 18) {
        t.returning = true;
        t.targetDx = 0;
        t.targetDy = 0;
      } else if (!t.returning && Math.random() < 0.08) {
        // jump to a new misalignment
        t.targetDx = rand(-32, 32);
        t.targetDy = rand(-14, 14);
      }
      t.dx += (t.targetDx - t.dx) * 0.22;
      t.dy += (t.targetDy - t.dy) * 0.22;
      if (t.el) t.el.style.transform = 'translate(' + t.dx + 'px,' + t.dy + 'px)';
      if (t.returning && Math.abs(t.dx) < 0.4 && Math.abs(t.dy) < 0.4 && t.life <= 0) {
        releaseTearEl(t.el);
        tears.splice(i, 1);
      } else if (t.life < -20) {
        releaseTearEl(t.el);
        tears.splice(i, 1);
      }
    }
  }

  function drawScars() {
    if (!scarCtx || !scarCanvas) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (!scars.length && !drips.length) {
      if (scarDirty) {
        scarCtx.clearRect(0, 0, w, h);
        scarDirty = false;
      }
      return;
    }
    scarDirty = true;
    scarCtx.clearRect(0, 0, w, h);
    const bleeding = intensity.bleed || climaxPhase === 'veil';
    // At most one new drip per frame — avoids drip forkbomb
    let spawnedDrip = false;
    for (let s = 0; s < scars.length; s++) {
      const scar = scars[s];
      for (let i = 0; i < scar.particles.length; i++) {
        const p = scar.particles[i];
        scarCtx.beginPath();
        scarCtx.fillStyle = `rgba(160, 20, 28, ${p.a})`;
        scarCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        scarCtx.fill();
      }
      if (!spawnedDrip && drippingAllowed(scar, bleeding) && drips.length < MAX_DRIPS) {
        const tip = scar.particles[scar.particles.length - 1];
        if (tip) {
          drips.push({
            x: tip.x + rand(-2, 2),
            y: tip.y,
            vy: rand(0.6, 1.8),
            life: rand(28, 55),
            r: rand(1, 2.2),
          });
          spawnedDrip = true;
        }
      }
    }
    for (let i = drips.length - 1; i >= 0; i--) {
      const d = drips[i];
      d.y += d.vy;
      d.life -= 1;
      scarCtx.beginPath();
      scarCtx.fillStyle = `rgba(140, 8, 16, ${Math.max(0, d.life / 55)})`;
      scarCtx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      scarCtx.fill();
      if (d.life <= 0 || d.y > h + 10) drips.splice(i, 1);
    }
  }

  function drippingAllowed(scar, bleeding) {
    if (!(scar.bleed || bleeding)) return false;
    return Math.random() < 0.08;
  }

  function spawnFloat(kind) {
    if (!floatHost) return;
    while (floatHost.children.length >= MAX_FLOATS) {
      floatHost.removeChild(floatHost.firstChild);
    }
    const el = document.createElement('div');
    el.className = 'fx-float' + (kind === 'smile' ? ' smile' : '');
    el.textContent = kind === 'smile'
      ? '🙂'
      : GLITCH_CHARS.charAt(Math.floor(Math.random() * GLITCH_CHARS.length)).repeat(1 + Math.floor(Math.random() * 3));
    el.style.left = rand(5, 90) + '%';
    el.style.top = rand(8, 85) + '%';
    el.style.setProperty('--dx', rand(-80, 80) + 'px');
    el.style.setProperty('--dy', rand(-100, 60) + 'px');
    el.style.animationDuration = (fast ? 0.5 : rand(1.6, 3.2)) + 's';
    floatHost.appendChild(el);
    const ttl = fast ? 550 : 2800;
    setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, ttl);
    ensureAnim();
  }

  function spawnPopup() {
    if (!popupHost || climaxStarted) return;
    const el = document.createElement('div');
    el.className = 'fx-popup';
    const track = createGlyphTrack(pick([
      '你还好吗',
      '没有人在听',
      '再撑一下',
      '别停下',
      '████ 看见你了',
      '输入无效',
    ]));
    for (let i = 0; i < track.length; i++) evolveGlyph(track[i], Math.min(ratio, 0.25));
    const body = document.createElement('div');
    body.textContent = trackToText(track);
    el.appendChild(body);
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'fx-popup-close';
    close.textContent = '关闭';
    close.addEventListener('click', () => { if (el.parentNode) el.parentNode.removeChild(el); });
    el.appendChild(close);
    el.style.left = rand(8, 70) + '%';
    el.style.top = rand(12, 70) + '%';
    popupHost.appendChild(el);
    const maxPop = 4;
    while (popupHost.children.length > maxPop) {
      popupHost.removeChild(popupHost.firstChild);
    }
  }

  function clearInterferenceUi() {
    if (popupHost) popupHost.innerHTML = '';
    if (floatHost) floatHost.innerHTML = '';
    clearTears();
    if (hijackTimer) {
      clearTimeout(hijackTimer);
      hijackTimer = 0;
    }
    if (popupTimer) {
      clearTimeout(popupTimer);
      popupTimer = 0;
    }
    if (floatTimer) {
      clearTimeout(floatTimer);
      floatTimer = 0;
    }
    if (smileTimer) {
      clearTimeout(smileTimer);
      smileTimer = 0;
    }
  }

  function scheduleAmbient() {
    if (climaxStarted) return;
    if (intensity.floatGlyphs && !floatTimer) {
      const loop = () => {
        if (climaxStarted || !intensity.floatGlyphs) {
          floatTimer = 0;
          return;
        }
        spawnFloat('glyph');
        floatTimer = setTimeout(loop, fast ? 400 : rand(900, 2200));
      };
      floatTimer = setTimeout(loop, fast ? 200 : 800);
    }
    if (intensity.popups && !popupTimer) {
      const loop = () => {
        if (climaxStarted || !intensity.popups) {
          popupTimer = 0;
          return;
        }
        if (Math.random() < (ratio < 0.2 ? 0.65 : 0.4)) spawnPopup();
        popupTimer = setTimeout(loop, fast ? 800 : rand(4200, 9000));
      };
      popupTimer = setTimeout(loop, fast ? 600 : 3200);
    }
    if (intensity.smiles && !smileTimer) {
      const loop = () => {
        if (climaxStarted || !intensity.smiles) {
          smileTimer = 0;
          return;
        }
        spawnFloat('smile');
        smileTimer = setTimeout(loop, fast ? 700 : rand(3500, 8000));
      };
      smileTimer = setTimeout(loop, fast ? 500 : 2500);
    }
    if (intensity.invertPulse && !invertTimer) {
      const loop = () => {
        if (climaxStarted || !intensity.invertPulse) {
          invertTimer = 0;
          return;
        }
        if (Math.random() < 0.35) {
          document.documentElement.style.setProperty('--fx-invert', '0.85');
          setTimeout(() => {
            if (climaxPhase !== 'veil') {
              document.documentElement.style.setProperty('--fx-invert', '0');
            }
          }, fast ? 60 : 120);
        }
        invertTimer = setTimeout(loop, fast ? 500 : rand(1800, 4200));
      };
      invertTimer = setTimeout(loop, 1000);
    }
    ensureAnim();
  }

  function glyphsActive() {
    return ratio < 0.7 || climaxPhase === 'veil';
  }

  function tickGlyphs() {
    if (!glyphsActive()) return;
    glyphNodes.forEach((node) => {
      if (!node.isConnected) {
        glyphNodes.delete(node);
        return;
      }
      const track = node._fxTrack;
      if (!track) return;
      for (let i = 0; i < track.length; i++) evolveGlyph(track[i], ratio);
      node.textContent = trackToText(track);
    });
  }

  function pruneGlyphNodes() {
    if (glyphNodes.size <= MAX_GLYPH_NODES) return;
    const stale = [];
    glyphNodes.forEach((node) => {
      if (!node.isConnected) stale.push(node);
    });
    for (let i = 0; i < stale.length; i++) {
      const node = stale[i];
      node._fxTrack = null;
      glyphNodes.delete(node);
    }
    if (glyphNodes.size <= MAX_GLYPH_NODES) return;
    const ordered = Array.from(glyphNodes);
    const drop = ordered.length - MAX_GLYPH_NODES;
    for (let i = 0; i < drop; i++) {
      const node = ordered[i];
      if (node._fxTrack) node.textContent = trackToText(node._fxTrack);
      node._fxTrack = null;
      delete node.dataset.fxMode;
      glyphNodes.delete(node);
    }
  }

  /** Freeze a live glyph node to static text (keeps current/base display). */
  function freezeGlyph(el) {
    if (!el) return;
    const track = el._fxTrack;
    if (track) el.textContent = trackToText(track);
    el._fxTrack = null;
    delete el.dataset.fxMode;
    glyphNodes.delete(el);
  }

  function bindGlyph(el, text, mode) {
    if (!el) return;
    const raw = text === undefined || text === null ? '' : String(text);
    if (!glyphsActive()) {
      el.textContent = raw;
      el._fxTrack = null;
      delete el.dataset.fxMode;
      glyphNodes.delete(el);
      return;
    }
    el._fxTrack = createGlyphTrack(raw);
    el.dataset.fxMode = 'text';
    el.textContent = trackToText(el._fxTrack);
    glyphNodes.add(el);
    pruneGlyphNodes();
    ensureAnim();
  }

  /** One-shot cook for lines that are not live-tracked. */
  function cookText(text) {
    if (!glyphsActive() || !text) return { text: String(text ?? ''), glitched: false };
    const track = createGlyphTrack(text);
    const passes = ratio < 0.2 ? 3 : ratio < 0.4 ? 2 : 1;
    for (let p = 0; p < passes; p++) {
      for (let i = 0; i < track.length; i++) evolveGlyph(track[i], ratio);
    }
    const out = trackToText(track);
    const glitched = out !== String(text);
    return { text: out, glitched };
  }

  function weightChoice(label, value) {
    let w = 1;
    const s = String(label) + ' ' + String(value);
    if (NEGATIVE_RE.test(s)) w += ratio < 0.2 ? 4 : 2.5;
    if (POSITIVE_RE.test(s)) w *= ratio < 0.2 ? 0.25 : 0.45;
    return Math.max(0.05, w);
  }

  function pickHijackValue(choicesEl) {
    const buttons = Array.from(choicesEl.querySelectorAll('button.choice:not([disabled]):not(.fx-hallucination)'));
    if (!buttons.length) return null;
    const weights = buttons.map((b) => weightChoice(b.textContent, b.dataset.value));
    let sum = 0;
    for (let i = 0; i < weights.length; i++) sum += weights[i];
    let roll = Math.random() * sum;
    for (let i = 0; i < buttons.length; i++) {
      roll -= weights[i];
      if (roll <= 0) return buttons[i].dataset.value;
    }
    return buttons[buttons.length - 1].dataset.value;
  }

  function afterRenderChoices(choicesEl) {
    if (!choicesEl || climaxStarted) return;
    const buttons = Array.from(choicesEl.querySelectorAll('button.choice'));
    if (!buttons.length) return;

    if (ratio < 0.4) {
      const order = buttons.slice();
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = order[i];
        order[i] = order[j];
        order[j] = tmp;
      }
      for (let i = 0; i < order.length; i++) choicesEl.appendChild(order[i]);

      const fresh = Array.from(choicesEl.querySelectorAll('button.choice:not(.fx-hallucination)'));
      const candidates = fresh.filter((b) => POSITIVE_RE.test(b.textContent || ''));
      const disableN = Math.min(candidates.length, ratio < 0.2 ? 2 : 1);
      for (let i = 0; i < disableN; i++) {
        if (Math.random() < 0.7) candidates[i].disabled = true;
      }
    }

    if (glyphsActive()) {
      const all = Array.from(choicesEl.querySelectorAll('button.choice'));
      for (let i = 0; i < all.length; i++) {
        bindGlyph(all[i], all[i].textContent, 'text');
      }
    }

    if (ratio < 0.2) {
      const n = 1 + (Math.random() < 0.45 ? 1 : 0);
      for (let i = 0; i < n; i++) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice fx-hallucination';
        btn.textContent = pick(HALLUCINATION_LABELS);
        btn.dataset.value = '__hallucination__';
        btn.addEventListener('click', () => {
          document.documentElement.style.setProperty('--fx-invert', '0.9');
          setTimeout(() => document.documentElement.style.setProperty('--fx-invert', '0'), 100);
          spawnFloat('glyph');
          btn.disabled = true;
          btn.textContent = BLOCK_CHAR.repeat(6);
        });
        if (Math.random() < 0.5) choicesEl.appendChild(btn);
        else choicesEl.insertBefore(btn, choicesEl.firstChild);
      }
    }

    if (ratio < 0.3 && typeof opts.submitAnswer === 'function') {
      if (hijackTimer) clearTimeout(hijackTimer);
      const chance = ratio < 0.2 ? 0.42 : 0.22;
      const delay = fast ? rand(400, 900) : rand(1600, 4200);
      hijackTimer = setTimeout(() => {
        hijackTimer = 0;
        if (climaxStarted || ratio >= 0.3) return;
        if (Math.random() > chance) return;
        const value = pickHijackValue(choicesEl);
        if (value != null) opts.submitAnswer(value);
      }, delay);
    }
  }

  async function runClimax() {
    if (climaxDone) return;
    const myGen = ++climaxGen;
    climaxStarted = true;
    clearInterferenceUi();
    if (typeof opts.onClimaxStart === 'function') opts.onClimaxStart();

    climaxPhase = 'veil';
    climaxProgress = 0;
    setTier('zero');
    resizeScar();

    // Fixed scar count, random positions; spawn accelerates then blackout.
    const total = CLIMAX_SCAR_TOTAL;
    let spawned = 0;
    let interval = fast ? 140 : 380;
    const minInterval = fast ? 35 : 70;

    await new Promise((resolve) => {
      const step = () => {
        if (myGen !== climaxGen || climaxDone) {
          resolve();
          return;
        }
        addScar(2.5 + (spawned / total) * 2);
        spawned++;
        climaxProgress = spawned / total;
        syncBurst = 0.55 + Math.random() * 0.45;
        applyCssVars();
        // single short invert pulse without stacking timers unboundedly
        const burstGen = climaxGen;
        setTimeout(() => {
          if (burstGen !== climaxGen) return;
          syncBurst = Math.random() < 0.35 ? 0.2 : 0;
          applyCssVars();
        }, fast ? 40 : 90);

        if (spawned >= total) {
          resolve();
          return;
        }
        interval = Math.max(minInterval, interval * (fast ? 0.86 : 0.9));
        setTimeout(step, interval);
      };
      step();
    });

    if (myGen !== climaxGen) return;

    climaxPhase = 'black';
    syncBurst = 0;
    applyCssVars();
    if (climaxEl) {
      climaxEl.className = 'fx-layer active black';
      climaxEl.textContent = '';
    }
    await sleep(fast ? 400 : 3000);
    if (myGen !== climaxGen) return;

    climaxPhase = 'ascii';
    applyCssVars();
    // First-person: ledge → fall rush → ground rises (light perspective via CSS)
    const frames = [
      {
        depth: 1,
        art:
          '___________________\n'
          + '\\                 /\n'
          + ' \\               /\n'
          + '  \\             /\n'
          + '   \\    ···    /\n'
          + '    \\         /\n'
          + '     \\       /\n'
          + '      \\     /\n'
          + '       \\   /\n'
          + '        \\ /\n'
          + '         V\n'
          + '   风灌进领口',
      },
      {
        depth: 2,
        art:
          '\\                     /\n'
          + ' \\                   /\n'
          + '  \\                 /\n'
          + '   \\               /\n'
          + '    \\      ·      /\n'
          + '     \\           /\n'
          + '      \\         /\n'
          + '       \\_______/\n'
          + '    楼体往上抽走',
      },
      {
        depth: 3,
        art:
          '\\                       /\n'
          + ' \\                     /\n'
          + '  \\___________________/\n'
          + '   ###################\n'
          + '   ###################\n'
          + '    #################\n'
          + '         ···\n'
          + '     地面越来越大',
      },
      {
        depth: 4,
        art:
          '        ·\n'
          + '\n'
          + '   ~~~~~~~~~~~~~~~\n'
          + '   落地之前',
      },
    ];
    if (climaxEl) {
      climaxEl.className = 'fx-layer active';
      for (let i = 0; i < frames.length; i++) {
        if (myGen !== climaxGen) return;
        const f = frames[i];
        climaxEl.innerHTML = '<div class="ascii fp depth-' + f.depth + '">' + escapeHtml(f.art) + '</div>';
        await sleep(fast ? 280 : 900);
      }
    }

    if (myGen !== climaxGen) return;

    climaxPhase = 'black2';
    if (climaxEl) {
      climaxEl.className = 'fx-layer active black';
      climaxEl.textContent = '';
    }
    await sleep(fast ? 280 : 1600);
    if (myGen !== climaxGen) return;

    climaxPhase = 'hold';
    await waitForContinue(myGen);
    if (myGen !== climaxGen) return;

    if (climaxEl) {
      climaxEl.className = 'fx-layer';
      climaxEl.textContent = '';
    }
    climaxPhase = null;
    climaxDone = true;
    climaxStarted = false;
    applyCssVars();
    if (typeof opts.onClimaxDone === 'function') opts.onClimaxDone();
  }

  /** Soft black hold: blink prompt until click / key, or short auto-advance in fast mode. */
  function waitForContinue(myGen) {
    return new Promise((resolve) => {
      if (!climaxEl || myGen !== climaxGen) {
        resolve();
        return;
      }
      climaxEl.className = 'fx-layer active black hold';
      climaxEl.innerHTML =
        '<div class="fx-continue" role="button" tabindex="0">'
        + '<span class="fx-continue-mark" aria-hidden="true"></span>'
        + '<span class="fx-continue-label">点击继续</span>'
        + '</div>';

      let settled = false;
      let autoTimer = 0;
      const finish = () => {
        if (settled) return;
        settled = true;
        if (continueAbort === finish) continueAbort = null;
        climaxEl.removeEventListener('click', onPointer);
        window.removeEventListener('keydown', onKey);
        if (autoTimer) clearTimeout(autoTimer);
        resolve();
      };
      const onPointer = () => finish();
      const onKey = (e) => {
        const k = e.key;
        if (k === 'Enter' || k === ' ' || k === 'Escape' || k === 'Spacebar') {
          e.preventDefault();
          finish();
        }
      };
      continueAbort = finish;
      climaxEl.addEventListener('click', onPointer);
      window.addEventListener('keydown', onKey);
      // fast/lab: don't hang headless tests; normal play waits on the user
      autoTimer = setTimeout(finish, fast ? 700 : 120000);
    });
  }

  function maybeStartClimax() {
    if (fxFrozen || climaxDone || climaxPromise) return climaxPromise || null;
    if (mood > 0) return null;
    climaxPromise = runClimax().catch((e) => {
      console.error(e);
      climaxDone = true;
      climaxStarted = false;
      if (typeof opts.onClimaxDone === 'function') opts.onClimaxDone();
    });
    ensureAnim();
    return climaxPromise;
  }

  /** Wipe all distortion after climax settlement (and keep frozen until reset). */
  function clearEffects() {
    climaxGen++;
    if (continueAbort) continueAbort();
    fxFrozen = true;
    climaxStarted = false;
    climaxDone = true;
    climaxPromise = null;
    climaxPhase = null;
    climaxProgress = 0;
    syncBurst = 0;
    radarPhase = 0;
    scars = [];
    drips = [];
    clearInterferenceUi();
    if (invertTimer) {
      clearTimeout(invertTimer);
      invertTimer = 0;
    }
    restoreAllGlyphs();
    if (climaxEl) {
      climaxEl.className = 'fx-layer';
      climaxEl.textContent = '';
    }
    if (scarCtx) {
      resizeScar();
      scarCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
    ratio = 1;
    intensity = intensityFor(1);
    setTier('ok');
    appEl.classList.remove('fx-shake', 'fx-chroma');
    applyCssVars();
    pauseAnim();
  }

  function restoreAllGlyphs() {
    glyphNodes.forEach((node) => {
      const track = node._fxTrack;
      const raw = track ? track.map((g) => g.base).join('') : (node.textContent || '');
      node._fxTrack = null;
      delete node.dataset.fxMode;
      node.textContent = raw;
      if (node.classList && node.classList.remove) node.classList.remove('glitch');
    });
    glyphNodes.clear();
  }

  /** Soft-reset live glyphs toward base, then let current tier re-corrupt. */
  function softenGlyphsToBase() {
    glyphNodes.forEach((node) => {
      const track = node._fxTrack;
      if (!track) return;
      for (let i = 0; i < track.length; i++) {
        track[i].state = 'normal';
        track[i].shown = track[i].base;
      }
      node.textContent = trackToText(track);
    });
  }

  function syncVisualsToMood() {
    if (!glyphsActive()) {
      restoreAllGlyphs();
      clearInterferenceUi();
    } else {
      softenGlyphsToBase();
    }
    // Leave scar tier: wipe scars. Stay in tier: keep existing scars.
    if (ratio >= 0.1 && climaxPhase !== 'veil') {
      scars = [];
      drips = [];
      if (scarCtx) {
        resizeScar();
        scarCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    }
    if (ratio >= 0.3) {
      if (hijackTimer) {
        clearTimeout(hijackTimer);
        hijackTimer = 0;
      }
      if (popupHost) popupHost.innerHTML = '';
    }
    if (ratio >= 0.4 && floatHost) floatHost.innerHTML = '';
    if (ratio >= 0.55) clearTears();
    applyCssVars();
  }

  function update(nextMood, nextMoodMax) {
    moodMax = Math.max(1, nextMoodMax || 1);
    mood = nextMood;
    if (fxFrozen) {
      lastMood = mood;
      return;
    }
    ratio = clamp01(mood / moodMax);
    // absolute zero / negative always treated as zero tier
    if (mood <= 0) ratio = 0;

    intensity = intensityFor(ratio);
    const nextTier = tierFromRatio(ratio);
    if (!climaxStarted) setTier(nextTier);

    if (lastMood != null && intensity.scars && mood < lastMood) {
      const delta = lastMood - mood;
      addScar(Math.max(1, delta));
    }
    lastMood = mood;

    syncVisualsToMood();
    scheduleAmbient();
    ensureAnim();

    if (mood <= 0) maybeStartClimax();
  }

  function loop(now) {
    if (!running) return;
    if (!fxFrozen) {
      if (intensity.radarJitter > 0) {
        radarPhase += 0.045 + (1 - ratio) * 0.08;
      }
      if (now - lastTick > (ratio < 0.3 ? 180 : 320)) {
        lastTick = now;
        tickGlyphs();
      }
      if (now - lastTearTick > (ratio < 0.25 ? 70 : 110)) {
        lastTearTick = now;
        tickTears();
      }
    }
    drawScars();
    if (climaxPhase === 'veil') applyCssVars();
    if (onAnimFrame) onAnimFrame();
    if (!needsAnim()) {
      pauseAnim();
      return;
    }
    raf = requestAnimationFrame(loop);
  }

  function pauseAnim() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  function start() {
    if (running) return;
    running = true;
    resizeScar();
    if (!resizeBound) {
      window.addEventListener('resize', resizeScar);
      resizeBound = true;
    }
    raf = requestAnimationFrame(loop);
  }

  function stop() {
    pauseAnim();
    if (resizeBound) {
      window.removeEventListener('resize', resizeScar);
      resizeBound = false;
    }
    clearInterferenceUi();
    if (invertTimer) {
      clearTimeout(invertTimer);
      invertTimer = 0;
    }
  }

  function reset() {
    stop();
    climaxGen++;
    if (continueAbort) continueAbort();
    fxFrozen = false;
    scars = [];
    drips = [];
    clearTears();
    radarPhase = 0;
    climaxProgress = 0;
    climaxStarted = false;
    climaxDone = false;
    climaxPromise = null;
    climaxPhase = null;
    syncBurst = 0;
    lastMood = null;
    mood = 100;
    moodMax = 100;
    glyphNodes.clear();
    if (popupHost) popupHost.innerHTML = '';
    if (floatHost) floatHost.innerHTML = '';
    if (climaxEl) {
      climaxEl.className = 'fx-layer';
      climaxEl.textContent = '';
    }
    if (scarCtx) {
      resizeScar();
      scarCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
    ratio = 1;
    intensity = intensityFor(1);
    setTier('ok');
    appEl.classList.remove('fx-shake', 'fx-chroma');
    applyCssVars();
  }

  /** Visual-only radar distortion params (real subject values stay untouched). */
  function getRadarDistort() {
    if (fxFrozen || !intensity.radarJitter) {
      return { jitter: 0, phase: 0, glitchNames: false };
    }
    return {
      jitter: intensity.radarJitter,
      phase: radarPhase,
      glitchNames: ratio < 0.5,
    };
  }

  function isClimaxing() {
    return !fxFrozen && climaxStarted && !climaxDone;
  }

  function awaitClimax() {
    if (fxFrozen || climaxDone) return Promise.resolve();
    if (climaxPromise) return climaxPromise;
    if (mood <= 0) return maybeStartClimax() || Promise.resolve();
    return Promise.resolve();
  }

  /** Lab helper: allow climax to play again without wiping scars unless requested. */
  function rearmClimax(clearScars) {
    climaxGen++;
    fxFrozen = false;
    climaxStarted = false;
    climaxDone = false;
    climaxPromise = null;
    climaxPhase = null;
    syncBurst = 0;
    if (climaxEl) {
      climaxEl.className = 'fx-layer';
      climaxEl.textContent = '';
    }
    climaxProgress = 0;
    if (clearScars) {
      scars = [];
      drips = [];
      if (scarCtx) {
        resizeScar();
        scarCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    }
    applyCssVars();
    ensureAnim();
  }

  applyCssVars();

  return {
    update,
    cookText,
    bindGlyph,
    freezeGlyph,
    glyphsActive,
    restoreAllGlyphs,
    syncVisualsToMood,
    clearEffects,
    afterRenderChoices,
    reset,
    stop,
    start,
    isClimaxing,
    awaitClimax,
    rearmClimax,
    getRadarDistort,
    getRatio: () => ratio,
    getTier: () => tier,
    isFrozen: () => fxFrozen,
  };
}
