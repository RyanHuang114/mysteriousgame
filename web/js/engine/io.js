/* Engine <-> host boundary.
 *
 * The engine never touches the DOM.  The UI installs handlers here:
 *   io.out(text, kind)           - one line of game output (without newline)
 *                                  kind: 'typed' (main.print, typewriter)
 *                                        'instant' (printline/printoptions/println)
 *   io.ask(request)              -> Promise<string>  - request one line of input
 *   io.storage.loadSave()        -> string|null      - read persisted save JSON
 *   io.storage.writeSave(json)   -> boolean          - persist save JSON
 *   io.storage.clearSave()
 *
 * request = { type: 'text'|'number'|'yn', min?, max? }
 */

export const io = {
  out: null,
  ask: null,
  clear: null,
  onSave: null,
  /** Optional structured HUD push: io.status(snapshot). */
  status: null,
  storage: {
    loadSave() {
      return null;
    },
    writeSave() {
      return false;
    },
    clearSave() {},
  },
};

export function emitStatus(snapshot) {
  if (io.status) {
    try {
      io.status(snapshot);
    } catch (e) {
      /* host optional */
    }
  }
}

export function emitLine(text, kind = 'instant') {
  if (io.out) io.out(String(text), kind);
}

export function askInput(request) {
  if (!io.ask) return Promise.resolve('');
  return io.ask(request);
}

export function loadSaveJson() {
  try {
    return io.storage.loadSave();
  } catch (e) {
    return null;
  }
}

export function writeSaveJson(json) {
  try {
    return io.storage.writeSave(json);
  } catch (e) {
    return false;
  }
}

export function clearSaveJson() {
  try {
    io.storage.clearSave();
  } catch (e) {
    /* ignore */
  }
}

/* GameIO：系统逻辑走这里，而不是直接调用 main.print / main.input。 */
let inputPort = null;

export function setInput(port) {
  inputPort = port;
}

export function getInput() {
  return inputPort;
}

export function print(text) {
  emitLine(text, 'typed');
}

export function printline() {
  emitLine('----------------------------------------------------------', 'instant');
}

export function printoptions(options) {
  for (let i = 0; i < options.length; i++) emitLine(options[i], 'instant');
}
