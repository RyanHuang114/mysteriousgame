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
const SELF_NEGATION = [
  '没用', '别挣扎', '没人在乎', '你又搞砸了', '干脆停下', '都是错觉',
  '不配', '太晚了', '谁会救你', '闭嘴', '消失吧', '又是你', '假的',
  '你在浪费时间', '他们都在看你', '别假装正常', '谁需要你', '烂掉吧',
];
const HALLUCINATION_LABELS = [
  '1. 一切都会好起来的',
  '2. 再试一次就行',
  '3. 没有人注意到你',
  '4. 出去走走',
  '5. 跟着那个声音走',
  '6. 把眼睛闭上',
  '7. 对着镜子说对不起',
  '8. 把伤口再划深一点',
];
const VISION_LINES = [
  '有人站在你身后。',
  '屏幕里有一张不是你的脸。',
  '走廊尽头多了一扇不存在的门。',
  '你听见自己的名字，但嘴唇没动。',
  '血从天花板往下滴——没有伤口。',
  '选项在笑。',
  '教室里多了几排空椅子，但有呼吸声。',
  '你的影子比你先走出门外。',
  '字在自己重排，像在骂你。',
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

/** Below this mood ratio, every mood drop adds a scar. */
const SCAR_MOOD_RATIO = 0.3;

function intensityFor(r) {
  // Mania ramps hard from ~15% downward
  const mania = r < 0.15 ? 1 : r < 0.25 ? 0.65 : r < 0.35 ? 0.35 : 0;
  return {
    red: r >= 0.7 ? 0 : clamp01((0.7 - r) / 0.7) * (0.55 + mania * 0.25),
    glitchPx: r >= 0.55 ? 0 : Math.round((0.55 - r) * (10 + mania * 14)),
    shake: r >= 0.35 ? 0 : Math.round((0.35 - r) * (28 + mania * 24)),
    mosaic: r >= 0.3 ? 0 : clamp01((0.3 - r) / 0.3) * (0.5 + mania * 0.4),
    /** B&W / distort / invert are flash-only (see scheduleAmbient), not sustained */
    invertPulse: r < 0.28,
    bwPulse: r < 0.35,
    distortPulse: r < 0.4,
    floatGlyphs: r < 0.5,
    popups: r < 0.45,
    smiles: r < 0.15,
    bleed: r <= 0.12,
    scars: r <= SCAR_MOOD_RATIO,
    icons: r < 0.4,
    /** Region tear / misalignment bands */
    tears: r < 0.5,
    tearMax: r < 0.1 ? 5 : r < 0.15 ? 4 : r < 0.25 ? 3 : r < 0.4 ? 2 : r < 0.5 ? 1 : 0,
    /** Radar visual-only jitter (does not change real subject values) */
    radarJitter: r < 0.55 ? clamp01((0.55 - r) / 0.55) : 0,
    mania,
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

function negationGlyph() {
  const phrase = SELF_NEGATION[Math.floor(Math.random() * SELF_NEGATION.length)];
  return phrase.charAt(Math.floor(Math.random() * phrase.length)) || '█';
}

function evolveGlyph(g, r) {
  if (g.base === ' ' || g.base === '\n' || g.base === '\t') return;
  // From ~15% down: dense corruption + sticky self-negation + solid fault blocks
  const tickChance = r < 0.15 ? 0.72 : r < 0.25 ? 0.48 : r < 0.4 ? 0.26 : r < 0.55 ? 0.1 : 0.03;
  const recover = r < 0.15 ? 0.025 : r < 0.25 ? 0.06 : r < 0.4 ? 0.12 : 0.28;
  const negChance = r < 0.15 ? 0.48 : r < 0.25 ? 0.3 : 0.14;
  const blockBias = r < 0.15 ? 0.45 : r < 0.25 ? 0.28 : 0.16;
  if (g.state === 'negation') {
    // Sticky self-negation — rarely recovers while mood is bad
    if (Math.random() < recover * 0.35) {
      g.state = 'normal';
      g.shown = g.base;
    }
    return;
  }
  if (g.state === 'normal') {
    if (Math.random() < tickChance) {
      if (Math.random() < negChance) {
        g.state = 'negation';
        g.shown = negationGlyph();
      } else {
        g.state = 'glitch';
        g.shown = GLITCH_CHARS.charAt(Math.floor(Math.random() * GLITCH_CHARS.length));
      }
    }
  } else if (g.state === 'glitch') {
    if (Math.random() < recover) {
      g.state = 'normal';
      g.shown = g.base;
    } else if (Math.random() < negChance * 0.7) {
      g.state = 'negation';
      g.shown = negationGlyph();
    } else if (Math.random() < blockBias) {
      g.state = 'block';
      g.shown = BLOCK_CHAR;
    } else if (Math.random() < tickChance) {
      g.shown = GLITCH_CHARS.charAt(Math.floor(Math.random() * GLITCH_CHARS.length));
    }
  } else if (g.state === 'block') {
    // Fault blocks stick longer while manic
    if (Math.random() < recover * (r < 0.15 ? 0.25 : 0.5)) {
      g.state = 'normal';
      g.shown = g.base;
    } else if (Math.random() < negChance * 0.35) {
      g.state = 'negation';
      g.shown = negationGlyph();
    } else if (Math.random() < 0.2) {
      g.shown = Math.random() < 0.5 ? BLOCK_CHAR : '▓';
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
  const MAX_SCARS = 220;
  const MAX_DRIPS = 80;
  const MAX_TEARS = 4;
  const MAX_GLYPH_NODES = 28;
  const MAX_FLOATS = 26;
  const MAX_PARTICLES = 18;
  const MAX_CLIMAX_PARTICLES = 22;
  let visionTimer = 0;
  let iconTimer = 0;
  let bwTimer = 0;
  let distortTimer = 0;
  const CLIMAX_SCAR_TOTAL = fast ? 36 : 72;
  const SYS_ICONS = ['error', 'warn', 'stop', 'info', 'cross'];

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
    if (scarCtx) {
      scarCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      scarCtx.imageSmoothingEnabled = false;
    }
  }

  function needsAnim() {
    if (fxFrozen) return false;
    if (climaxStarted && !climaxDone) return true;
    if (scars.length || drips.length) return true;
    if (tears.length || (intensity.tears && (intensity.tearMax || 0) > 0)) return true;
    if (glyphNodes.size > 0 && glyphsActive()) return true;
    if (intensity.radarJitter > 0) return true;
    if (floatTimer || popupTimer || smileTimer || invertTimer || visionTimer || iconTimer || bwTimer || distortTimer) return true;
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
    // Baseline optical: no sustained B&W / distort / invert — flashes set vars briefly
    let invertAmt = 0;
    let glitch = intensity.glitchPx;
    let chroma = ratio < 0.12 ? (0.12 - ratio) * 5 : 0;
    let bw = 0;
    let distort = 0;

    if (climaxPhase === 'veil') {
      const t = clamp01(climaxProgress);
      red = 0.4 + t * 0.55;
      shake = 10 + t * 42;
      mosaicAmt = 0.35 + t * 0.65;
      // Veil: stutter flashes via syncBurst, not a constant wash
      invertAmt = syncBurst > 0.35 ? syncBurst : 0;
      glitch = 4 + t * 16;
      chroma = 0.5 + t * 1.1;
      bw = syncBurst > 0.5 ? 0.55 + Math.random() * 0.4 : 0;
      distort = syncBurst > 0.4 ? 0.45 + t * 0.4 : t * 0.15;
    } else if (climaxPhase === 'black' || climaxPhase === 'ascii' || climaxPhase === 'black2' || climaxPhase === 'hold') {
      red = 0;
      shake = climaxPhase === 'ascii' ? 6 : 0;
      mosaicAmt = climaxPhase === 'ascii' ? 0.25 : 0;
      invertAmt = 0;
      glitch = climaxPhase === 'ascii' ? 4 : 0;
      chroma = 0;
      bw = 0;
      distort = climaxPhase === 'ascii' ? 0.2 : 0;
    }

    root.style.setProperty('--fx-red', String(red));
    root.style.setProperty('--fx-shake', shake + 'px');
    root.style.setProperty('--fx-shake-amt', String(clamp01(shake / 48)));
    root.style.setProperty('--fx-mosaic', String(mosaicAmt));
    // Don't stomp an in-flight flash unless climax veil is driving bursts
    if (climaxPhase === 'veil' || climaxPhase === 'ascii' || climaxPhase === 'black'
      || climaxPhase === 'black2' || climaxPhase === 'hold') {
      root.style.setProperty('--fx-invert', String(invertAmt));
      root.style.setProperty('--fx-bw', String(bw));
      root.style.setProperty('--fx-distort', String(distort));
    } else if (!bwTimer && !distortTimer && !invertTimer) {
      root.style.setProperty('--fx-invert', '0');
      root.style.setProperty('--fx-bw', '0');
      root.style.setProperty('--fx-distort', '0');
    }
    root.style.setProperty('--fx-glitch', glitch + 'px');
    root.style.setProperty('--fx-chroma', String(chroma));

    appEl.classList.toggle('fx-shake', shake > 0);
    appEl.classList.toggle('fx-chroma', chroma > 0.05);
    appEl.classList.toggle('fx-distort', Number(root.style.getPropertyValue('--fx-distort') || 0) > 0.04);
  }

  function flashOptical(kind, amount, ms) {
    const root = document.documentElement;
    const prop = kind === 'bw' ? '--fx-bw' : kind === 'distort' ? '--fx-distort' : '--fx-invert';
    root.style.setProperty(prop, String(amount));
    if (kind === 'distort') appEl.classList.add('fx-distort');
    setTimeout(() => {
      if (climaxPhase === 'veil') return;
      root.style.setProperty(prop, '0');
      if (kind === 'distort') {
        const d = Number(root.style.getPropertyValue('--fx-distort') || 0);
        if (d <= 0.04) appEl.classList.remove('fx-distort');
      }
    }, ms);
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
    // Never drop old scars for new ones — only settlement/reset clears.
    if (scars.length >= MAX_SCARS) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const s = Math.min(5, Math.max(1, strength || 1));
    const climaxBoost = climaxPhase === 'veil' ? 1.55 : 1;
    const len = (64 + s * 30 + Math.random() * 80) * climaxBoost;
    const x = rand(w * 0.05, w * 0.9);
    const y = rand(h * 0.07, h * 0.9);
    const angle = rand(-Math.PI, Math.PI);
    const width = (1.6 + s * 0.55) * climaxBoost;
    // Precompute pixel cells along a jagged slash (drawn every frame)
    const cells = [];
    const steps = Math.max(18, Math.floor(len / 2.4));
    for (let i = 0; i < steps; i++) {
      const t = i / (steps - 1);
      const jag = Math.sin(i * 2.3) * 1.8 + (i % 4 === 0 ? rand(-2, 2) : 0);
      const px = Math.round(x + Math.cos(angle) * len * t + Math.cos(angle + Math.PI / 2) * jag);
      const py = Math.round(y + Math.sin(angle) * len * t + Math.sin(angle + Math.PI / 2) * jag);
      const thick = Math.max(1, Math.round(width + (i % 5 === 0 ? 1.5 : 0) + Math.abs(Math.sin(i)) * 1.2));
      cells.push({
        x: px,
        y: py,
        w: thick + (i % 7 === 0 ? 1 : 0),
        h: Math.max(1, thick - (i % 3 === 0 ? 1 : 0)),
        a: 0.55 + (1 - Math.abs(t - 0.5) * 1.2) * 0.4,
      });
      // side flecks
      if (i % 4 === 0) {
        cells.push({
          x: px + Math.round(rand(-3, 3)),
          y: py + Math.round(rand(-3, 3)),
          w: 1,
          h: 1,
          a: rand(0.35, 0.7),
        });
      }
    }
    const tip = cells[cells.length - 1] || { x, y };
    scars.push({
      x,
      y,
      len,
      angle,
      width,
      cells,
      tipX: tip.x,
      tipY: tip.y,
      bleed: true, // once cut, it can keep seeping
      dripAcc: rand(0, 20),
    });
    ensureAnim();
  }

  function releaseTearEl(el) {
    if (!el) return;
    if (el.parentNode) el.parentNode.removeChild(el);
    el.style.cssText = '';
    el.className = 'fx-tear';
    el.innerHTML = '';
    if (tearPool.length < MAX_TEARS) tearPool.push(el);
  }

  function clearTears() {
    for (let i = 0; i < tears.length; i++) releaseTearEl(tears[i].el);
    tears = [];
  }

  function displaceSourceEl() {
    return document.getElementById('eventboard')
      || document.getElementById('stage')
      || appEl;
  }

  function spawnTear() {
    if (!tearHost || fxFrozen || tears.length >= Math.min(MAX_TEARS, intensity.tearMax || 0)) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const src = displaceSourceEl();
    const el = tearPool.pop() || document.createElement('div');
    el.className = 'fx-tear fx-displace';
    el.innerHTML = '';
    const bandH = Math.floor(rand(10, 36));
    const bandW = Math.floor(rand(w * 0.22, w * 0.72));
    const left = rand(0, Math.max(4, w - bandW));
    const top = rand(h * 0.08, Math.max(h * 0.08 + 8, h * 0.82));
    const dx = rand(-48, 48);
    el.style.width = bandW + 'px';
    el.style.height = bandH + 'px';
    el.style.left = left + 'px';
    el.style.top = top + 'px';
    el.style.transform = 'none';

    // Real slice offset: clip a frozen clone of UI and shift horizontally
    if (src) {
      const clone = src.cloneNode(true);
      clone.classList.add('fx-displace-clone');
      clone.removeAttribute('id');
      const srcRect = src.getBoundingClientRect();
      clone.style.width = srcRect.width + 'px';
      clone.style.height = srcRect.height + 'px';
      clone.style.left = (srcRect.left - left + dx) + 'px';
      clone.style.top = (srcRect.top - top) + 'px';
      el.appendChild(clone);
    }
    const chroma = document.createElement('div');
    chroma.className = 'fx-displace-chroma';
    el.appendChild(chroma);

    tearHost.appendChild(el);
    tears.push({
      el,
      dx,
      targetDx: dx,
      life: fast ? rand(14, 28) : rand(22, 55),
      returning: false,
      jitterEvery: fast ? 3 : 5,
    });
    ensureAnim();
  }

  function tickTears() {
    if (fxFrozen || !intensity.tears) {
      if (tears.length) clearTears();
      return;
    }
    const want = intensity.tearMax || 0;
    if (tears.length < want && Math.random() < (ratio < 0.25 ? 0.4 : 0.22)) {
      spawnTear();
    }
    for (let i = tears.length - 1; i >= 0; i--) {
      const t = tears[i];
      t.life -= 1;
      if (!t.returning && t.life < 10) {
        t.returning = true;
        t.targetDx = 0;
      } else if (!t.returning && t.life % (t.jitterEvery || 5) === 0) {
        // hop to a new horizontal misalignment (slice jump)
        t.targetDx = rand(-56, 56);
      }
      t.dx += (t.targetDx - t.dx) * 0.35;
      const clone = t.el && t.el.querySelector('.fx-displace-clone');
      if (clone) {
        const left = parseFloat(t.el.style.left) || 0;
        const top = parseFloat(t.el.style.top) || 0;
        const src = displaceSourceEl();
        const srcRect = src ? src.getBoundingClientRect() : { left: 0, top: 0 };
        clone.style.left = (srcRect.left - left + t.dx) + 'px';
        clone.style.top = (srcRect.top - top) + 'px';
      }
      if (t.returning && Math.abs(t.dx) < 0.5 && t.life <= 0) {
        releaseTearEl(t.el);
        tears.splice(i, 1);
      } else if (t.life < -12) {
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
    const heavyBleed = intensity.bleed || climaxPhase === 'veil' || ratio < 0.12;
    let spawnedDrip = false;
    for (let s = 0; s < scars.length; s++) {
      const scar = scars[s];
      const cells = scar.cells || [];
      for (let i = 0; i < cells.length; i++) {
        const c = cells[i];
        scarCtx.fillStyle = `rgba(120, 8, 14, ${c.a})`;
        scarCtx.fillRect(c.x, c.y, c.w, c.h);
        // brighter core pixel
        if (c.w > 1) {
          scarCtx.fillStyle = `rgba(190, 30, 38, ${Math.min(1, c.a + 0.15)})`;
          scarCtx.fillRect(c.x, c.y, Math.max(1, c.w - 1), Math.max(1, c.h - 1));
        }
      }
      // Seeping drip from tip — scars never vanish, blood keeps the cut “alive”
      scar.dripAcc = (scar.dripAcc || 0) + (heavyBleed ? 1.4 : 0.55);
      if (!spawnedDrip && scar.bleed && drips.length < MAX_DRIPS && scar.dripAcc > 18) {
        scar.dripAcc = 0;
        const tx = scar.tipX != null ? scar.tipX : scar.x;
        const ty = scar.tipY != null ? scar.tipY : scar.y;
        drips.push({
          x: tx + rand(-1.5, 1.5),
          y: ty,
          vy: rand(0.7, 2.1),
          life: rand(36, 70),
          maxLife: 70,
          r: rand(1.2, 2.6),
          trail: [],
        });
        spawnedDrip = true;
      }
    }
    for (let i = drips.length - 1; i >= 0; i--) {
      const d = drips[i];
      d.y += d.vy;
      d.vy += 0.04;
      d.life -= 1;
      if (!d.trail) d.trail = [];
      d.trail.push({ x: d.x, y: d.y, a: Math.max(0.15, d.life / (d.maxLife || 70)) });
      if (d.trail.length > 8) d.trail.shift();
      for (let t = 0; t < d.trail.length; t++) {
        const p = d.trail[t];
        const sz = Math.max(1, Math.round(d.r * (0.4 + t / d.trail.length)));
        scarCtx.fillStyle = `rgba(130, 6, 14, ${p.a * 0.85})`;
        scarCtx.fillRect(Math.round(p.x - sz / 2), Math.round(p.y - sz / 2), sz, sz);
      }
      scarCtx.fillStyle = `rgba(175, 18, 28, ${Math.max(0.2, d.life / (d.maxLife || 70))})`;
      const head = Math.max(1, Math.round(d.r));
      scarCtx.fillRect(Math.round(d.x - head / 2), Math.round(d.y - head / 2), head, head + 1);
      if (d.life <= 0 || d.y > h + 12) drips.splice(i, 1);
    }
  }

  function randomGlitchRun() {
    // Mix raw noise with fixed self-negation fragments
    if (Math.random() < (ratio < 0.25 ? 0.45 : 0.22)) {
      const phrase = pick(SELF_NEGATION);
      if (Math.random() < 0.5) return phrase;
      const noise = GLITCH_CHARS.charAt(Math.floor(Math.random() * GLITCH_CHARS.length)).repeat(1 + Math.floor(Math.random() * 3));
      return Math.random() < 0.5 ? (noise + phrase) : (phrase + noise);
    }
    const maxLen = ratio < 0.2 ? 16 : ratio < 0.35 ? 11 : 6;
    const n = 1 + Math.floor(Math.random() * maxLen);
    let s = '';
    for (let i = 0; i < n; i++) {
      s += GLITCH_CHARS.charAt(Math.floor(Math.random() * GLITCH_CHARS.length));
    }
    return s;
  }

  function spawnVision() {
    if (!floatHost || fxFrozen) return;
    const el = document.createElement('div');
    el.className = 'fx-vision';
    el.textContent = pick(VISION_LINES);
    el.style.left = rand(8, 70) + '%';
    el.style.top = rand(18, 70) + '%';
    const dur = fast ? 0.5 : rand(1.2, 2.1);
    el.style.setProperty('--fx-vision-dur', dur + 's');
    floatHost.appendChild(el);
    setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, Math.floor(dur * 1000) + 40);
    if (Math.random() < 0.5) flashOptical('invert', 0.5 + Math.random() * 0.45, fast ? 70 : 140);
    if (Math.random() < 0.35) flashOptical('bw', 0.7 + Math.random() * 0.3, fast ? 60 : 110);
  }

  function makeSysIconEl(kind) {
    const el = document.createElement('div');
    el.className = 'fx-sysicon fx-sysicon--' + (kind || pick(SYS_ICONS));
    el.setAttribute('aria-hidden', 'true');
    const mark = document.createElement('span');
    mark.className = 'fx-sysicon-mark';
    el.appendChild(mark);
    return el;
  }

  function spawnSysIcon() {
    if (!floatHost || fxFrozen || climaxStarted) return;
    while (floatHost.children.length >= MAX_FLOATS) {
      floatHost.removeChild(floatHost.firstChild);
    }
    const el = makeSysIconEl(pick(SYS_ICONS));
    el.classList.add('fx-sysicon-float');
    el.style.left = rand(3, 90) + '%';
    el.style.top = rand(5, 85) + '%';
    el.style.setProperty('--dx', rand(-160, 160) + 'px');
    el.style.setProperty('--dy', rand(-120, 100) + 'px');
    el.style.setProperty('--spin', rand(-40, 40) + 'deg');
    const dur = fast ? rand(0.35, 0.7) : rand(0.55, 1.4);
    el.style.animationDuration = dur + 's';
    // Pair with a fault-block strip beside it
    if (Math.random() < 0.7) {
      const fault = document.createElement('div');
      fault.className = 'fx-fault-strip';
      fault.textContent = BLOCK_CHAR.repeat(2 + Math.floor(Math.random() * (ratio < 0.15 ? 10 : 5)));
      el.appendChild(fault);
    }
    floatHost.appendChild(el);
    setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, Math.floor(dur * 1000) + 40);
    ensureAnim();
  }

  function spawnFloat(kind) {
    if (!floatHost) return;
    while (floatHost.children.length >= MAX_FLOATS) {
      floatHost.removeChild(floatHost.firstChild);
    }
    // Mix system icons into the float stream when manic
    if (kind !== 'smile' && intensity.icons && Math.random() < (ratio < 0.15 ? 0.45 : 0.28)) {
      spawnSysIcon();
      if (Math.random() < 0.55) { /* also continue into a text float */ }
      else return;
    }
    const stickyNeg = kind !== 'smile' && Math.random() < (ratio < 0.15 ? 0.55 : ratio < 0.25 ? 0.38 : 0.22);
    const el = document.createElement('div');
    el.className = 'fx-float'
      + (kind === 'smile' ? ' smile' : '')
      + (stickyNeg ? ' negation' : '')
      + (ratio < 0.15 ? ' manic' : '');
    const locked = stickyNeg ? pick(SELF_NEGATION) : null;
    if (kind === 'smile') {
      el.textContent = '🙂';
    } else if (locked) {
      el.textContent = locked;
    } else {
      // Chunkier fault runs when low
      const blocks = ratio < 0.15
        ? BLOCK_CHAR.repeat(1 + Math.floor(Math.random() * 6))
        : '';
      el.textContent = blocks && Math.random() < 0.4
        ? (blocks + randomGlitchRun())
        : randomGlitchRun();
    }
    el.style.left = rand(2, 94) + '%';
    el.style.top = rand(4, 90) + '%';
    el.style.setProperty('--dx', rand(-180, 180) + 'px');
    el.style.setProperty('--dy', rand(-160, 110) + 'px');
    const dur = fast
      ? rand(0.22, 0.5)
      : (stickyNeg ? rand(0.7, 1.6) : rand(0.28, 0.95));
    el.style.animationDuration = dur + 's';
    floatHost.appendChild(el);
    let mut = 0;
    if (kind !== 'smile') {
      mut = setInterval(() => {
        if (!el.parentNode) {
          clearInterval(mut);
          return;
        }
        if (locked) {
          const noise = GLITCH_CHARS.charAt(Math.floor(Math.random() * GLITCH_CHARS.length));
          const blk = Math.random() < 0.35 ? BLOCK_CHAR : noise;
          el.textContent = Math.random() < 0.55 ? locked : (blk + locked + blk);
        } else {
          el.textContent = randomGlitchRun();
        }
      }, fast ? 35 : (ratio < 0.15 ? 48 : 70));
    }
    const ttl = Math.floor(dur * 1000) + 40;
    setTimeout(() => {
      if (mut) clearInterval(mut);
      if (el.parentNode) el.parentNode.removeChild(el);
    }, ttl);
    ensureAnim();
  }

  function spawnPopup() {
    if (!popupHost || climaxStarted) return;
    const el = document.createElement('div');
    const hostile = ratio < 0.22 && Math.random() < 0.65;
    el.className = 'fx-popup'
      + (hostile ? ' fx-popup--hostile' : '')
      + (ratio < 0.2 ? ' fx-popup--manic' : '')
      + ' fx-popup--drift';
    const head = document.createElement('div');
    head.className = 'fx-popup-head';
    head.appendChild(makeSysIconEl(pick(hostile ? ['error', 'stop', 'cross'] : ['warn', 'error', 'info'])));
    const title = document.createElement('span');
    title.className = 'fx-popup-title';
    const titleBase = pick(hostile
      ? ['致命错误', '进程已终止', '无法继续', '访问被拒绝', '系统故障']
      : ['警告', '异常', '注意', '响应失败', '校验错误']);
    title.textContent = titleBase;
    head.appendChild(title);
    el.appendChild(head);

    const rawBody = pick([
      '你还好吗',
      '没有人在听',
      '再撑一下',
      '别停下',
      '████ 看见你了',
      '输入无效',
      pick(SELF_NEGATION),
      '别装了',
      '他们知道',
      '堆栈已损坏',
      '请勿关闭此窗口',
      BLOCK_CHAR.repeat(8),
    ]);
    const track = createGlyphTrack(rawBody);
    const passes = ratio < 0.15 ? 3 : 2;
    for (let p = 0; p < passes; p++) {
      for (let i = 0; i < track.length; i++) evolveGlyph(track[i], Math.min(ratio, 0.18));
    }
    const body = document.createElement('div');
    body.className = 'fx-popup-body';
    body.textContent = trackToText(track);
    el.appendChild(body);

    let fault = null;
    if (Math.random() < 0.75) {
      fault = document.createElement('div');
      fault.className = 'fx-fault-strip fx-fault-strip--block';
      fault.textContent = BLOCK_CHAR.repeat(4 + Math.floor(Math.random() * 14));
      el.appendChild(fault);
    }

    const actions = document.createElement('div');
    actions.className = 'fx-popup-actions';
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'fx-popup-close';
    close.textContent = hostile ? pick(['确定', '忽略', '关闭', '重试']) : pick(['关闭', '确定']);
    let refused = false;
    let live = 0;
    let drift = 0;
    const stopLive = () => {
      if (live) {
        clearInterval(live);
        live = 0;
      }
      if (drift) {
        clearInterval(drift);
        drift = 0;
      }
    };
    close.addEventListener('click', (ev) => {
      ev.stopPropagation();
      if (hostile && !refused && Math.random() < 0.4) {
        refused = true;
        body.textContent = pick(SELF_NEGATION) + ' ' + BLOCK_CHAR.repeat(3);
        close.textContent = '关闭';
        spawnSysIcon();
        return;
      }
      stopLive();
      if (el.parentNode) el.parentNode.removeChild(el);
    });
    actions.appendChild(close);
    el.appendChild(actions);

    let x = rand(6, 68);
    let y = rand(8, 70);
    // Velocity in % of viewport per tick — large enough to read as wandering
    let vx = rand(0.35, 1.1) * (Math.random() < 0.5 ? -1 : 1);
    let vy = rand(0.3, 0.95) * (Math.random() < 0.5 ? -1 : 1);
    if (ratio < 0.15) {
      vx *= 1.55;
      vy *= 1.55;
    }
    el.style.left = x + '%';
    el.style.top = y + '%';
    el.style.setProperty('--fx-pop-rot', rand(-10, 10) + 'deg');
    el.style.setProperty('--fx-pop-dx', rand(-70, 70) + 'px');
    el.style.setProperty('--fx-pop-dy', rand(-55, 55) + 'px');
    el.style.setProperty('--fx-pop-drift', rand(1.8, 3.6) + 's');
    el.style.zIndex = String(6 + (popupHost.children.length % 40));
    popupHost.appendChild(el);

    // Live glitch on body / title / fault while the dialog lives
    live = setInterval(() => {
      if (!el.parentNode) {
        stopLive();
        return;
      }
      for (let i = 0; i < track.length; i++) evolveGlyph(track[i], Math.min(ratio, 0.2));
      body.textContent = trackToText(track);
      if (Math.random() < 0.35) {
        const tTrack = createGlyphTrack(titleBase);
        for (let i = 0; i < tTrack.length; i++) evolveGlyph(tTrack[i], Math.min(ratio, 0.22));
        title.textContent = trackToText(tTrack);
      }
      if (fault && Math.random() < 0.5) {
        fault.textContent = BLOCK_CHAR.repeat(3 + Math.floor(Math.random() * 16));
      }
    }, fast ? 55 : 90);

    // Continuous wander + occasional direction jolts (tremble is CSS translate)
    drift = setInterval(() => {
      if (!el.parentNode) {
        stopLive();
        return;
      }
      if (Math.random() < 0.12) {
        vx += rand(-0.45, 0.45);
        vy += rand(-0.4, 0.4);
      }
      const speedCap = ratio < 0.15 ? 2.2 : 1.6;
      vx = Math.max(-speedCap, Math.min(speedCap, vx));
      vy = Math.max(-speedCap, Math.min(speedCap, vy));
      x += vx;
      y += vy;
      if (x < 1) { x = 1; vx = Math.abs(vx) + rand(0.1, 0.4); }
      if (x > 78) { x = 78; vx = -Math.abs(vx) - rand(0.1, 0.4); }
      if (y < 2) { y = 2; vy = Math.abs(vy) + rand(0.1, 0.35); }
      if (y > 82) { y = 82; vy = -Math.abs(vy) - rand(0.1, 0.35); }
      el.style.left = x + '%';
      el.style.top = y + '%';
      el.style.setProperty('--fx-pop-rot', (Math.sin(Date.now() / 280 + x) * 8 + rand(-2, 2)) + 'deg');
    }, fast ? 50 : 70);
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
    if (visionTimer) {
      clearTimeout(visionTimer);
      visionTimer = 0;
    }
    if (iconTimer) {
      clearTimeout(iconTimer);
      iconTimer = 0;
    }
    if (bwTimer) {
      clearTimeout(bwTimer);
      bwTimer = 0;
    }
    if (distortTimer) {
      clearTimeout(distortTimer);
      distortTimer = 0;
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
        if (Math.random() < (ratio < 0.15 ? 0.7 : 0.4)) spawnFloat('glyph');
        if (ratio < 0.15 && Math.random() < 0.35) spawnFloat('glyph');
        const gap = ratio < 0.15 ? rand(50, 160)
          : ratio < 0.25 ? rand(90, 240)
            : ratio < 0.35 ? rand(160, 360)
              : rand(280, 650);
        floatTimer = setTimeout(loop, fast ? 50 : gap);
      };
      floatTimer = setTimeout(loop, fast ? 40 : 90);
    }
    if (intensity.icons && !iconTimer) {
      const loop = () => {
        if (climaxStarted || !intensity.icons) {
          iconTimer = 0;
          return;
        }
        spawnSysIcon();
        if (ratio < 0.15 && Math.random() < 0.5) spawnSysIcon();
        iconTimer = setTimeout(loop, fast ? 120 : (ratio < 0.15 ? rand(280, 700) : rand(600, 1600)));
      };
      iconTimer = setTimeout(loop, fast ? 80 : 400);
    }
    if (ratio < 0.4 && !visionTimer) {
      const loop = () => {
        if (climaxStarted || ratio >= 0.4) {
          visionTimer = 0;
          return;
        }
        if (Math.random() < (ratio < 0.15 ? 0.7 : ratio < 0.25 ? 0.4 : 0.22)) spawnVision();
        visionTimer = setTimeout(loop, fast ? 300 : rand(900, 3600));
      };
      visionTimer = setTimeout(loop, fast ? 200 : 800);
    }
    if (intensity.popups && !popupTimer) {
      const loop = () => {
        if (climaxStarted || !intensity.popups) {
          popupTimer = 0;
          return;
        }
        const burst = ratio < 0.12 ? 3 : ratio < 0.2 ? 2 : 1;
        for (let i = 0; i < burst; i++) {
          if (Math.random() < (ratio < 0.2 ? 0.95 : 0.7)) spawnPopup();
        }
        popupTimer = setTimeout(loop, fast ? 180 : (ratio < 0.12 ? rand(180, 480) : ratio < 0.2 ? rand(350, 900) : rand(800, 2200)));
      };
      popupTimer = setTimeout(loop, fast ? 120 : 500);
    }
    if (intensity.smiles && !smileTimer) {
      const loop = () => {
        if (climaxStarted || !intensity.smiles) {
          smileTimer = 0;
          return;
        }
        spawnFloat('smile');
        smileTimer = setTimeout(loop, fast ? 500 : rand(2200, 5500));
      };
      smileTimer = setTimeout(loop, fast ? 400 : 1600);
    }
    if (intensity.invertPulse && !invertTimer) {
      const loop = () => {
        if (climaxStarted || !intensity.invertPulse) {
          invertTimer = 0;
          return;
        }
        if (Math.random() < (ratio < 0.12 ? 0.7 : 0.4)) {
          flashOptical('invert', 0.75 + Math.random() * 0.25, fast ? 45 : rand(60, 160));
        }
        invertTimer = setTimeout(loop, fast ? 320 : rand(1000, 3000));
      };
      invertTimer = setTimeout(loop, 500);
    }
    if (intensity.bwPulse && !bwTimer) {
      const loop = () => {
        if (climaxStarted || !intensity.bwPulse) {
          bwTimer = 0;
          return;
        }
        if (Math.random() < (ratio < 0.15 ? 0.55 : 0.32)) {
          flashOptical('bw', 0.85 + Math.random() * 0.15, fast ? 40 : rand(50, 120));
        }
        bwTimer = setTimeout(loop, fast ? 400 : rand(1400, 4200));
      };
      bwTimer = setTimeout(loop, 700);
    }
    if (intensity.distortPulse && !distortTimer) {
      const loop = () => {
        if (climaxStarted || !intensity.distortPulse) {
          distortTimer = 0;
          return;
        }
        if (Math.random() < (ratio < 0.15 ? 0.6 : 0.35)) {
          flashOptical('distort', 0.55 + Math.random() * 0.45, fast ? 55 : rand(70, 180));
        }
        distortTimer = setTimeout(loop, fast ? 380 : rand(1200, 3600));
      };
      distortTimer = setTimeout(loop, 900);
    }
    ensureAnim();
  }

  function glyphsActive() {
    return ratio < 0.6 || climaxPhase === 'veil';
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
    const prev = el._fxTrack;
    const prevBase = prev ? prev.map((g) => g.base).join('') : null;
    // Same source text: keep evolving track (status HUD rebinds every push)
    if (prev && prevBase === raw) {
      el.dataset.fxMode = 'text';
      glyphNodes.add(el);
      ensureAnim();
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
    const passes = ratio < 0.18 ? 2 : 1;
    for (let p = 0; p < passes; p++) {
      for (let i = 0; i < track.length; i++) evolveGlyph(track[i], Math.max(ratio, 0.35));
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

    if (ratio < 0.5) {
      const order = buttons.slice();
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = order[i];
        order[i] = order[j];
        order[j] = tmp;
      }
      for (let i = 0; i < order.length; i++) choicesEl.appendChild(order[i]);

      const fresh = Array.from(choicesEl.querySelectorAll('button.choice:not(.fx-hallucination):not(.fx-moodgate)'));
      const candidates = fresh.filter((b) => POSITIVE_RE.test(b.textContent || ''));
      const disableN = Math.min(candidates.length, ratio < 0.12 ? 3 : ratio < 0.2 ? 2 : 1);
      for (let i = 0; i < disableN; i++) {
        if (Math.random() < (ratio < 0.15 ? 0.9 : ratio < 0.25 ? 0.75 : 0.55)) {
          candidates[i].disabled = true;
          candidates[i].classList.add('fx-moodgate');
          if (ratio < 0.25 && Math.random() < 0.65) {
            candidates[i].textContent = pick(SELF_NEGATION) + '……';
          }
        }
      }
      // Corrupt some labels with negation / fault blocks while keeping dataset.value
      for (let i = 0; i < fresh.length; i++) {
        if (fresh[i].disabled) continue;
        if (ratio < 0.35 && Math.random() < (ratio < 0.15 ? 0.45 : 0.25)) {
          const base = fresh[i].textContent || '';
          fresh[i].dataset.fxClean = base;
          fresh[i].textContent = Math.random() < 0.45
            ? (pick(SELF_NEGATION) + ' / ' + base)
            : (base.replace(/./g, (ch, idx) => (idx % 3 === 1 ? BLOCK_CHAR : ch)));
        }
      }
    }

    if (glyphsActive()) {
      const all = Array.from(choicesEl.querySelectorAll('button.choice'));
      for (let i = 0; i < all.length; i++) {
        bindGlyph(all[i], all[i].textContent, 'text');
      }
    }

    // Hallucinated choices — only in bad mental states
    if (ratio < 0.28) {
      const n = ratio < 0.12 ? 2 : 1 + (Math.random() < 0.5 ? 1 : 0);
      for (let i = 0; i < n; i++) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice fx-hallucination';
        btn.textContent = pick(HALLUCINATION_LABELS);
        btn.dataset.value = '__hallucination__';
        btn.addEventListener('click', () => {
          spawnVision();
          spawnFloat('glyph');
          spawnFloat('glyph');
          document.documentElement.style.setProperty('--fx-invert', '0.95');
          setTimeout(() => document.documentElement.style.setProperty('--fx-invert', '0'), fast ? 90 : 220);
          btn.disabled = true;
          btn.textContent = pick(SELF_NEGATION);
        });
        if (Math.random() < 0.55) choicesEl.appendChild(btn);
        else choicesEl.insertBefore(btn, choicesEl.firstChild);
      }
    }

    // Mood-gated phantom option: looks real, resolves to a random real choice or nothing
    if (ratio < 0.22 && typeof opts.submitAnswer === 'function') {
      const real = Array.from(choicesEl.querySelectorAll('button.choice:not(.fx-hallucination):not([disabled])'));
      if (real.length) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice fx-moodgate';
        btn.textContent = pick([
          '听那个声音的',
          '选一个不存在的出口',
          '把一切交出去',
          '别再想了',
        ]);
        btn.addEventListener('click', () => {
          spawnVision();
          if (Math.random() < 0.55) {
            const victim = real[Math.floor(Math.random() * real.length)];
            if (victim && victim.dataset.value != null) opts.submitAnswer(victim.dataset.value);
          } else {
            btn.disabled = true;
            btn.textContent = '……没有这条路';
          }
        });
        choicesEl.appendChild(btn);
      }
    }

    if (ratio < 0.3 && typeof opts.submitAnswer === 'function') {
      if (hijackTimer) clearTimeout(hijackTimer);
      const chance = ratio < 0.15 ? 0.5 : ratio < 0.22 ? 0.35 : 0.2;
      const delay = fast ? rand(350, 800) : rand(1400, 3800);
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

    // Dense scar storm — accelerates hard, multi-slash per tick, heavy invert/shake.
    const total = CLIMAX_SCAR_TOTAL;
    let spawned = 0;
    let interval = fast ? 70 : 220;
    const minInterval = fast ? 16 : 28;

    await new Promise((resolve) => {
      const step = () => {
        if (myGen !== climaxGen || climaxDone) {
          resolve();
          return;
        }
        const perTick = spawned < total * 0.3 ? 1 : spawned < total * 0.65 ? 2 : 3;
        for (let k = 0; k < perTick && spawned < total; k++) {
          addScar(3 + (spawned / total) * 3.5);
          spawned++;
        }
        climaxProgress = spawned / total;
        syncBurst = 0.7 + Math.random() * 0.3;
        applyCssVars();
        const burstGen = climaxGen;
        setTimeout(() => {
          if (burstGen !== climaxGen) return;
          syncBurst = Math.random() < 0.55 ? 0.45 + Math.random() * 0.4 : 0.15;
          applyCssVars();
        }, fast ? 30 : 70);

        if (spawned >= total) {
          resolve();
          return;
        }
        interval = Math.max(minInterval, interval * (fast ? 0.78 : 0.82));
        setTimeout(step, interval);
      };
      step();
    });

    if (myGen !== climaxGen) {
      climaxStarted = false;
      return;
    }

    climaxPhase = 'black';
    syncBurst = 0;
    applyCssVars();
    if (climaxEl) {
      climaxEl.className = 'fx-layer active black';
      climaxEl.textContent = '';
    }
    await sleep(fast ? 400 : 3000);
    if (myGen !== climaxGen) {
      climaxStarted = false;
      return;
    }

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
        if (myGen !== climaxGen) {
          climaxStarted = false;
          return;
        }
        const f = frames[i];
        climaxEl.innerHTML = '<div class="ascii fp depth-' + f.depth + '">' + escapeHtml(f.art) + '</div>';
        await sleep(fast ? 280 : 900);
      }
    }

    if (myGen !== climaxGen) {
      climaxStarted = false;
      return;
    }

    climaxPhase = 'black2';
    if (climaxEl) {
      climaxEl.className = 'fx-layer active black';
      climaxEl.textContent = '';
    }
    await sleep(fast ? 280 : 1600);
    if (myGen !== climaxGen) {
      climaxStarted = false;
      return;
    }

    climaxPhase = 'hold';
    await waitForContinue(myGen);
    if (myGen !== climaxGen) {
      climaxStarted = false;
      return;
    }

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
    if (fxFrozen) return null;
    if (mood > 0) return null;
    if (climaxStarted && climaxPromise) return climaxPromise;
    if (climaxDone) return null;
    const p = runClimax()
      .catch((e) => {
        console.error(e);
        if (fxFrozen) return;
        climaxDone = true;
        climaxStarted = false;
        if (typeof opts.onClimaxDone === 'function') opts.onClimaxDone();
      })
      .finally(() => {
        // Aborted mid-run (gen bump) leaves climaxDone false — drop stale promise so we can retry
        if (!climaxDone && !climaxStarted && climaxPromise === p) {
          climaxPromise = null;
        }
      });
    climaxPromise = p;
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
    clearScars();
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
    ratio = 1;
    intensity = intensityFor(1);
    setTier('ok');
    appEl.classList.remove('fx-shake', 'fx-chroma', 'fx-distort');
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

  function syncVisualsToMood(tierChanged) {
    if (!glyphsActive()) {
      restoreAllGlyphs();
      clearInterferenceUi();
    } else if (tierChanged) {
      // Only soft-reset on tier change — keep live glyph flicker between updates
      softenGlyphsToBase();
    }
    // Scars never fade with mood recovery — only clearEffects/reset wipe them.
    // Popups pile up with no cap; only wipe when mood recovers well above spawn range.
    if (ratio >= 0.35) {
      if (hijackTimer) {
        clearTimeout(hijackTimer);
        hijackTimer = 0;
      }
    }
    if (ratio >= 0.55 && popupHost) popupHost.innerHTML = '';
    if (ratio >= 0.48 && floatHost) {
      // Keep sticky negation floats a beat longer; wipe only ambient noise
      const keep = [];
      for (let i = 0; i < floatHost.children.length; i++) {
        const child = floatHost.children[i];
        if (child.classList && child.classList.contains('negation')) keep.push(child);
      }
      floatHost.innerHTML = '';
      for (let i = 0; i < keep.length; i++) floatHost.appendChild(keep[i]);
    }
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
    const tierChanged = nextTier !== tier;
    if (!climaxStarted) setTier(nextTier);

    // Below SCAR_MOOD_RATIO: every mood decrease adds scar(s). Never clears on recovery.
    if (lastMood != null && mood < lastMood) {
      const prevRatio = clamp01(lastMood / moodMax);
      if (prevRatio <= SCAR_MOOD_RATIO || ratio <= SCAR_MOOD_RATIO) {
        const delta = lastMood - mood;
        const count = Math.min(6, Math.max(1, Math.ceil(delta / 4)));
        for (let i = 0; i < count; i++) addScar(Math.max(1, delta / count));
      }
    }
    lastMood = mood;

    syncVisualsToMood(tierChanged);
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
      if (now - lastTick > (ratio < 0.25 ? 110 : ratio < 0.4 ? 160 : 260)) {
        lastTick = now;
        tickGlyphs();
      }
      if (now - lastTearTick > (ratio < 0.25 ? 55 : 90)) {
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
    clearScars();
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
    ratio = 1;
    intensity = intensityFor(1);
    setTier('ok');
    appEl.classList.remove('fx-shake', 'fx-chroma', 'fx-distort');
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

  /** Explicit wipe — only lab “清刀疤” / settlement / reset. Mood edits must not call this. */
  function clearScars() {
    scars = [];
    drips = [];
    if (scarCtx) {
      resizeScar();
      scarCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
    scarDirty = false;
  }

  /** Lab helper: allow climax to play again. clearScars=true only for explicit wipe. */
  function rearmClimax(shouldClearScars) {
    climaxGen++;
    if (continueAbort) continueAbort();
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
    if (shouldClearScars) clearScars();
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
    clearScars,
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
