/* Hidden mood QA lab for tier / climax testing.
 * Unlock: type ::lab in the answer box, Ctrl+Alt+M, or ?lab=1
 */

const UNLOCK_CODE = '::lab';
const PRESETS = [
  { label: '100%', ratio: 1 },
  { label: '65%', ratio: 0.65 },
  { label: '55%', ratio: 0.55 },
  { label: '45%', ratio: 0.45 },
  { label: '35%', ratio: 0.35 },
  { label: '25%', ratio: 0.25 },
  { label: '15%', ratio: 0.15 },
  { label: '8%', ratio: 0.08 },
  { label: '3%', ratio: 0.03 },
  { label: '0', ratio: 0 },
];

/**
 * @param {object} deps
 * @param {() => any} deps.getCharacter
 * @param {() => any} deps.getMoodFx
 * @param {(mood: number, moodMax: number) => void} deps.onMoodChanged
 * @param {(text: string, kind?: string) => void} [deps.setStatus]
 */
export function createMoodLab(deps) {
  let unlocked = false;
  let open = false;
  let root = null;
  let readout = null;
  let errEl = null;
  let absInput = null;
  let debuffInput = null;

  function ensureDom() {
    if (root) return root;
    root = document.createElement('aside');
    root.id = 'moodLab';
    root.setAttribute('aria-label', '心情内测台');
    root.innerHTML = `
      <div class="lab-head">
        <span class="lab-title">Mood Lab</span>
        <button type="button" class="lab-close" data-act="close">关闭</button>
      </div>
      <div class="lab-err" data-role="err"></div>
      <div class="lab-readout" data-role="readout">—</div>
      <div class="lab-row" data-role="presets"></div>
      <div class="lab-row">
        <label>绝对值 <input type="number" data-role="abs" step="1" /></label>
        <button type="button" class="lab-btn" data-act="apply-abs">应用</button>
      </div>
      <div class="lab-row">
        <button type="button" class="lab-btn" data-act="delta" data-delta="-10">-10</button>
        <button type="button" class="lab-btn" data-act="delta" data-delta="-5">-5</button>
        <button type="button" class="lab-btn" data-act="delta" data-delta="5">+5</button>
        <button type="button" class="lab-btn" data-act="delta" data-delta="10">+10</button>
      </div>
      <div class="lab-row">
        <label>debuff 天 <input type="number" data-role="debuff" min="0" step="1" value="0" /></label>
        <button type="button" class="lab-btn" data-act="apply-debuff">设 debuff</button>
      </div>
      <div class="lab-row">
        <button type="button" class="lab-btn" data-act="rearm">重武装归零片</button>
        <button type="button" class="lab-btn" data-act="clear-scars">清刀疤</button>
      </div>
      <div class="lab-hint">口令 ${UNLOCK_CODE} · Ctrl+Alt+M · 控制台 __mg.mood(n)</div>
    `;
    document.body.appendChild(root);

    readout = root.querySelector('[data-role="readout"]');
    errEl = root.querySelector('[data-role="err"]');
    absInput = root.querySelector('[data-role="abs"]');
    debuffInput = root.querySelector('[data-role="debuff"]');

    const presets = root.querySelector('[data-role="presets"]');
    for (let i = 0; i < PRESETS.length; i++) {
      const p = PRESETS[i];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lab-btn';
      btn.textContent = p.label;
      btn.dataset.act = 'preset';
      btn.dataset.ratio = String(p.ratio);
      presets.appendChild(btn);
    }

    root.addEventListener('click', (ev) => {
      const btn = ev.target.closest('[data-act]');
      if (!btn || !root.contains(btn)) return;
      const act = btn.dataset.act;
      if (act === 'close') {
        hide();
        return;
      }
      if (act === 'preset') {
        setMoodRatio(Number(btn.dataset.ratio));
        return;
      }
      if (act === 'apply-abs') {
        setMoodAbsolute(Number(absInput.value));
        return;
      }
      if (act === 'delta') {
        bumpMood(Number(btn.dataset.delta));
        return;
      }
      if (act === 'apply-debuff') {
        setDebuff(Number(debuffInput.value));
        return;
      }
      if (act === 'rearm') {
        const fx = deps.getMoodFx && deps.getMoodFx();
        if (fx && fx.rearmClimax) fx.rearmClimax(false);
        setErr('');
        refreshReadout();
        if (deps.setStatus) deps.setStatus('归零片已重武装', 'ok');
        return;
      }
      if (act === 'clear-scars') {
        const fx = deps.getMoodFx && deps.getMoodFx();
        if (fx && fx.clearScars) fx.clearScars();
        else if (fx && fx.rearmClimax) fx.rearmClimax(true);
        setErr('');
        refreshReadout();
        return;
      }
    });

    absInput.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter') {
        ev.preventDefault();
        setMoodAbsolute(Number(absInput.value));
      }
    });

    return root;
  }

  function setErr(msg) {
    if (errEl) errEl.textContent = msg || '';
  }

  function character() {
    try {
      return deps.getCharacter ? deps.getCharacter() : null;
    } catch (e) {
      return null;
    }
  }

  function refreshReadout() {
    const c = character();
    const fx = deps.getMoodFx && deps.getMoodFx();
    if (!c) {
      if (readout) readout.innerHTML = '角色未创建';
      return;
    }
    const mood = c.getMood();
    const max = c.getMood_max();
    const r = max > 0 ? mood / max : 0;
    const debuff = typeof c.getMooddebuff_time === 'function' ? c.getMooddebuff_time() : '—';
    const tier = fx && fx.getTier ? fx.getTier() : '—';
    if (readout) {
      readout.innerHTML = '心情 <strong>' + mood + '/' + max + '</strong>'
        + ' · ' + Math.round(r * 1000) / 10 + '%'
        + ' · tier <strong>' + tier + '</strong>'
        + '<br>debuff ' + debuff + ' 天';
    }
    if (absInput && document.activeElement !== absInput) absInput.value = String(mood);
    if (debuffInput && document.activeElement !== debuffInput && typeof debuff === 'number') {
      debuffInput.value = String(debuff);
    }
  }

  function applyMood(next) {
    const c = character();
    if (!c) {
      setErr('角色尚未创建，先开局或读档');
      return false;
    }
    const max = c.getMood_max();
    let v = Number(next);
    if (!Number.isFinite(v)) {
      setErr('无效数值');
      return false;
    }
    // allow 0 and negative for climax / suicide paths; clamp only to max
    if (v > max) v = max;

    const fx = deps.getMoodFx && deps.getMoodFx();
    if (fx && fx.rearmClimax) {
      const climaxing = fx.isClimaxing && fx.isClimaxing();
      // Never abort an in-flight climax (that skipped settlement).
      // Only unfreeze after settlement, or re-arm so lab can force a fresh zero run.
      if (!climaxing) {
        const frozen = fx.isFrozen && fx.isFrozen();
        if (frozen || v <= 0) fx.rearmClimax(false);
      }
    }

    c.setMood(v);
    setErr('');
    if (typeof deps.onMoodChanged === 'function') {
      deps.onMoodChanged(c.getMood(), c.getMood_max());
    }
    refreshReadout();
    if (deps.setStatus) {
      deps.setStatus('内测：心情 → ' + c.getMood() + '/' + max, 'ok');
    }
    return true;
  }

  function setMoodAbsolute(v) {
    return applyMood(v);
  }

  function setMoodRatio(ratio) {
    const c = character();
    if (!c) {
      setErr('角色尚未创建，先开局或读档');
      return false;
    }
    const max = c.getMood_max();
    const r = Math.max(0, Math.min(1, Number(ratio) || 0));
    return applyMood(Math.round(max * r));
  }

  function bumpMood(delta) {
    const c = character();
    if (!c) {
      setErr('角色尚未创建，先开局或读档');
      return false;
    }
    return applyMood(c.getMood() + Number(delta));
  }

  function setDebuff(days) {
    const c = character();
    if (!c || typeof c.setMooddebuff_time !== 'function') {
      setErr('角色尚未创建');
      return false;
    }
    const n = Math.max(0, Math.floor(Number(days) || 0));
    c.setMooddebuff_time(n);
    try {
      c.moodisdebuff = c.getMood() < 75;
    } catch (e) { /* ignore */ }
    setErr('');
    refreshReadout();
    if (deps.setStatus) deps.setStatus('内测：mood debuff → ' + n + ' 天', 'ok');
    return true;
  }

  function show() {
    unlocked = true;
    ensureDom();
    open = true;
    root.classList.add('open');
    refreshReadout();
  }

  function hide() {
    open = false;
    if (root) root.classList.remove('open');
  }

  function toggle() {
    if (!unlocked) unlocked = true;
    if (open) hide();
    else show();
  }

  /** @returns {boolean} true if the input was consumed as a lab command */
  function tryCommand(raw) {
    const line = String(raw || '').trim();
    if (!line) return false;

    if (line === UNLOCK_CODE || line === '::moodlab' || line === '::mood') {
      show();
      return true;
    }

    // ::mood 45  /  ::mood 35%  /  ::mood +5  /  ::mood -10
    const m = line.match(/^::mood\s+([+-]?\d+%?)$/i);
    if (m) {
      unlocked = true;
      ensureDom();
      const token = m[1];
      if (token.endsWith('%')) {
        setMoodRatio(parseFloat(token) / 100);
      } else if (/^[+-]\d+$/.test(token)) {
        bumpMood(parseInt(token, 10));
      } else {
        setMoodAbsolute(parseInt(token, 10));
      }
      if (!open) show();
      else refreshReadout();
      return true;
    }

    return false;
  }

  document.addEventListener('keydown', (ev) => {
    if (ev.ctrlKey && ev.altKey && (ev.key === 'm' || ev.key === 'M')) {
      ev.preventDefault();
      toggle();
    }
  });

  const params = new URLSearchParams(window.location.search);
  if (params.has('lab') || params.get('qa') === 'mood') {
    // defer until DOM ready callers can also show(); auto-unlock
    setTimeout(() => show(), 0);
  }

  return {
    tryCommand,
    show,
    hide,
    toggle,
    setMood: setMoodAbsolute,
    setMoodRatio,
    bumpMood,
    setDebuff,
    refresh: refreshReadout,
    isOpen: () => open,
    unlockCode: UNLOCK_CODE,
  };
}
