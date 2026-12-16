/* Headless check: mood<=0 triggers climax and ASCII frames appear on #fxClimax. */

function el(tag, id, className) {
  const node = {
    tagName: tag.toUpperCase(),
    id: id || '',
    className: className || '',
    style: { setProperty() {}, width: '', height: '' },
    dataset: {},
    children: [],
    parentNode: null,
    isConnected: true,
    textContent: '',
    innerHTML: '',
    width: 800,
    height: 600,
    getContext() {
      return {
        setTransform() {},
        clearRect() {},
        beginPath() {},
        moveTo() {},
        lineTo() {},
        stroke() {},
        arc() {},
        fill() {},
        strokeStyle: '',
        fillStyle: '',
        lineWidth: 1,
        lineCap: 'butt',
      };
    },
    querySelector(sel) {
      if (sel.startsWith('#')) {
        const want = sel.slice(1);
        return this._byId[want] || null;
      }
      return null;
    },
    querySelectorAll() { return []; },
    appendChild(child) {
      child.parentNode = this;
      this.children.push(child);
      return child;
    },
    removeChild(child) {
      this.children = this.children.filter((c) => c !== child);
      child.parentNode = null;
      return child;
    },
    classList: {
      _set: new Set(),
      add(c) { this._set.add(c); node.className = [...this._set].join(' '); },
      remove(c) { this._set.delete(c); node.className = [...this._set].join(' '); },
      toggle(c, force) {
        if (force === true) this.add(c);
        else if (force === false) this.remove(c);
        else if (this._set.has(c)) this.remove(c);
        else this.add(c);
      },
      contains(c) { return this._set.has(c); },
    },
    setAttribute() {},
    addEventListener() {},
    removeEventListener() {},
    closest() { return null; },
    _byId: {},
  };
  return node;
}

const appEl = el('div', 'app');
appEl.dataset = { mood: 'ok', fx: 'ok' };

const fxRoot = el('div', 'fxRoot');
fxRoot._byId = {};
function mount(id, className) {
  const n = el('div', id, className || 'fx-layer');
  if (id === 'scarCanvas') {
    n.tagName = 'CANVAS';
    n.getContext = () => ({
      setTransform() {},
      clearRect() {},
      beginPath() {},
      moveTo() {},
      lineTo() {},
      stroke() {},
      arc() {},
      fill() {},
      strokeStyle: '',
      fillStyle: '',
      lineWidth: 1,
      lineCap: 'butt',
    });
  }
  fxRoot._byId[id] = n;
  fxRoot.appendChild(n);
  return n;
}
mount('moodOverlay');
mount('fxMosaic');
mount('fxInvert');
mount('scarCanvas');
mount('fxFloatHost');
mount('fxPopupHost');
const climaxEl = mount('fxClimax');

globalThis.window = {
  innerWidth: 800,
  innerHeight: 600,
  devicePixelRatio: 1,
  location: { search: '?fast=1' },
  addEventListener() {},
  removeEventListener() {},
};
globalThis.document = {
  documentElement: { style: { setProperty() {}, getPropertyValue() { return ''; } } },
  body: el('body'),
  createElement: (tag) => el(tag),
  addEventListener() {},
};
globalThis.URLSearchParams = URLSearchParams;
globalThis.performance = { now: () => Date.now() };
globalThis.requestAnimationFrame = (cb) => setTimeout(() => cb(Date.now()), 16);
globalThis.cancelAnimationFrame = (id) => clearTimeout(id);

const { createMoodFx } = await import('../js/ui/moodFx.js');

const seenAscii = [];
let climaxStarted = false;
let climaxDone = false;

const fx = createMoodFx({
  appEl,
  fxRoot,
  fast: true,
  onClimaxStart() { climaxStarted = true; },
  onClimaxDone() { climaxDone = true; },
});

// Watch climax content
const origDesc = Object.getOwnPropertyDescriptor(climaxEl, 'innerHTML')
  || { configurable: true, enumerable: true, writable: true, value: '' };
let htmlValue = '';
Object.defineProperty(climaxEl, 'innerHTML', {
  configurable: true,
  get() { return htmlValue; },
  set(v) {
    htmlValue = String(v);
    if (htmlValue.includes('ascii') || /风灌进|往上抽走|地面越来|落地之前/.test(htmlValue)) {
      seenAscii.push(htmlValue.replace(/\s+/g, ' ').trim().slice(0, 100));
    }
  },
});
Object.defineProperty(climaxEl, 'textContent', {
  configurable: true,
  get() { return climaxEl._text || ''; },
  set(v) { climaxEl._text = String(v); },
});
Object.defineProperty(climaxEl, 'className', {
  configurable: true,
  get() { return climaxEl._class || ''; },
  set(v) {
    climaxEl._class = String(v);
    climaxEl.classList._set = new Set(String(v).split(/\s+/).filter(Boolean));
  },
});

fx.update(110, 110);
fx.update(0, 110);

const deadline = Date.now() + 12000;
while (!climaxDone && Date.now() < deadline) {
  await new Promise((r) => setTimeout(r, 50));
}

fx.stop();

const okStart = climaxStarted === true;
const okDone = climaxDone === true;
const okAscii = seenAscii.length >= 1;
const hasFrameHint = seenAscii.some((s) => /风灌进|往上抽走|地面越来|落地之前|ascii/.test(s));

console.log('=== MOOD CLIMAX ASCII TEST ===');
console.log('climaxStarted:', climaxStarted);
console.log('climaxDone:', climaxDone);
console.log('asciiSnapshots:', seenAscii.length);
for (let i = 0; i < seenAscii.length; i++) console.log('  frame', i + 1, seenAscii[i]);
console.log('final className:', climaxEl.className);

if (!okStart || !okDone || !okAscii || !hasFrameHint) {
  console.error('FAIL');
  process.exit(1);
}
console.log('PASS');
