// Runs the WebAssembly module of the page (src/scene) and does for it what only JavaScript can do.

const layer = document.getElementById('labels');
const canvas = document.getElementById('scene').appendChild(document.createElement('canvas'));
const context = canvas.getContext('2d', { alpha: false });
const utf8 = { in: new TextEncoder(), out: new TextDecoder() };

/** Where the fleet comes from, and where answers go. The website brings its own, because it has no server. */
const feed = window.villageFeed ?? {
  listen(url, send) {
    const source = new EventSource(url);
    source.addEventListener('open', () => send('open'));
    source.addEventListener('error', () => send('offline'));
    source.addEventListener('fleet', (event) => send('fleet', { text: event.data }));
  },
  post: (url, body) =>
    fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Cratebury': '1' }, body }).then((response) => response.text()),
};

let wasm = null;
let village = 0n;
let stopped = false;
/** Events for the module. They wait here while it starts or runs. */
const waiting = [];
/** Elements, which the module knows by their index. */
const things = [null];
const keep = (thing) => things.push(thing) - 1;

const text = (at, length) => utf8.out.decode(new Uint8Array(wasm.memory.buffer, at, length));
/** Makes a page function whose arguments are all text. */
const texts = (run) => (...args) => run(...args.flatMap((at, i) => (i % 2 ? [] : [text(at, args[i + 1])])));

function send(name, { text = '', x = 0, y = 0, id = 0, flags = 0 } = {}) {
  // A hidden page draws no frames, so old states must not pile up.
  if (name === 'fleet') waiting.splice(0, Infinity, ...waiting.filter(([other]) => other !== 'fleet'));
  waiting.push([name, text, x, y, id, flags]);
}

/** Calls the module with text arguments first, and frees their memory. */
function call(run, strings, ...numbers) {
  const parts = strings.map((string) => {
    const bytes = utf8.in.encode(string);
    const at = bytes.length ? wasm.blood_alloc(bytes.length, 1) >>> 0 : 0;
    if (bytes.length && !at) throw new Error('The page has no memory left');
    return { at, bytes };
  });
  for (const { at, bytes } of parts) new Uint8Array(wasm.memory.buffer).set(bytes, at);
  const result = run(...parts.flatMap(({ at, bytes }) => [at, bytes.length]), ...numbers);
  for (const { at, bytes } of parts) if (at) wasm.blood_free(at, bytes.length);
  return result;
}

const host = {
  page_show: (at, length, width, height, zoom) => {
    if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height });
    // Whole device pixels keep every pixel of the village square.
    canvas.style.width = `${(width * zoom) / devicePixelRatio}px`;
    canvas.style.height = `${(height * zoom) / devicePixelRatio}px`;
    context.putImageData(new ImageData(new Uint8ClampedArray(wasm.memory.buffer, at, length * 4), width, height), 0, 0);
  },

  page_element: texts((id) => keep(document.getElementById(id))),
  page_label: () => keep(layer.appendChild(document.createElement('div'))),
  page_html: (element, at, length) => setHtml(things[element], text(at, length)),
  page_attr: (element, ...args) => texts((name, value) => things[element].setAttribute(name, value))(...args),
  page_removeAttr: (element, at, length) => things[element].removeAttribute(text(at, length)),
  page_place: (element, x, y) => {
    things[element].style.transform = `translate(-50%, -100%) translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  },
  page_remove: (element) => {
    things[element].remove();
    delete things[element];
  },

  page_listen: texts((url) => feed.listen(url, send)),
  page_post: texts((url, body, event) => {
    feed
      .post(url, body)
      .catch(() => '')
      .then((answer) => send(event, { text: answer }));
  }),
  page_store: texts((key, value) => {
    try {
      localStorage.setItem(key, value);
    } catch (error) {
      console.warn('The browser does not store the project:', error);
    }
  }),
  page_setParam: texts((name, value) => {
    const url = new URL(location.href);
    url.searchParams.set(name, value);
    history.replaceState(null, '', url);
  }),
  page_warn: texts((message) => console.warn(message)),
};

/** Replaces the content, writes times the way the system does, and keeps the focus on the same button. */
function setHtml(element, html) {
  const focused = element.contains(document.activeElement) && JSON.stringify(document.activeElement.dataset);
  element.innerHTML = html;
  for (const time of element.querySelectorAll('time[data-at]')) {
    time.textContent = new Date(Number(time.dataset.at)).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  if (focused) [...element.querySelectorAll('button')].find((button) => JSON.stringify(button.dataset) === focused)?.focus({ preventScroll: true });
}

const BUTTON_DOWN = 32;
function pointer(event) {
  send(event.type, { x: event.clientX, y: event.clientY, flags: event.buttons ? BUTTON_DOWN : 0 });
}

let density = 0;
function resize() {
  density = devicePixelRatio;
  send('resize', { x: innerWidth, y: innerHeight, id: devicePixelRatio });
}

function listen() {
  if (feed.embedded) canvas.style.touchAction = 'pan-y';
  canvas.addEventListener('pointerdown', (event) => {
    canvas.setPointerCapture(event.pointerId);
    pointer(event);
  });
  for (const type of ['pointermove', 'pointerup', 'pointercancel']) canvas.addEventListener(type, pointer);
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  canvas.addEventListener(
    'wheel',
    (event) => {
      // Inside another page, scrolling belongs to that page.
      if (feed.embedded && !event.ctrlKey) return;
      event.preventDefault();
      // A pinch on a trackpad arrives as a small scroll with the Control key.
      send('wheel', { y: event.deltaY * [1, 16, 100][event.deltaMode] * (event.ctrlKey ? 10 : 1) });
    },
    { passive: false },
  );
  document.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (button) send('click', { text: JSON.stringify(button.dataset) });
  });
  document.addEventListener('submit', (event) => {
    event.preventDefault();
    send('submit', { text: JSON.stringify([...new FormData(event.target)]) });
  });
  addEventListener('keydown', (event) => {
    // Keys belong to the text field that the user writes in. Escape leaves it, and Command-Enter sends.
    if (!event.target.closest?.('textarea')) return send('key', { text: event.key });
    if (event.key === 'Escape') event.target.blur();
    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) event.target.form.requestSubmit();
  });
  addEventListener('resize', resize);
}

function frame(now) {
  if (stopped) return;
  requestAnimationFrame(frame);
  // A window that moves to another screen can change its density without a resize event.
  if (density !== devicePixelRatio) resize();
  for (const [name, text, ...numbers] of waiting.splice(0)) call(wasm.village_event.bind(null, village), [name, text], ...numbers);
  wasm.village_frame(village, now, Date.now(), -new Date().getTimezoneOffset());
}

function fail(message) {
  stopped = true;
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.hidden = false;
}

// A trap in the module ends it, so the last picture stays and the page says why.
addEventListener('error', (event) => {
  if (event.error instanceof WebAssembly.RuntimeError) fail('The village stopped because of an error. Reload the page to start it again.');
});

// The desktop program calls these. Early calls wait for the module, and then for the first state.
window.village = {
  focusAgent: (id) => send('focus-agent', { text: String(id) }),
  /** Shows a fixed time of day, from 0 to 24. */
  showHour: (hour) => send('hour', { text: String(hour) }),
  focusProject: (id) => send('focus-project', { text: String(id) }),
};

async function start() {
  const bytes = await fetch('village.wasm').then((response) => response.arrayBuffer());
  const module = await WebAssembly.compile(bytes);
  const env = {};
  for (const { name } of WebAssembly.Module.imports(module)) env[name] = host[name];
  wasm = (await WebAssembly.instantiate(module, { env })).exports;
  wasm.__wasm_call_ctors?.();

  let stored = {};
  try {
    stored = { ...localStorage };
  } catch (error) {
    console.warn('The browser does not give access to its storage:', error);
  }
  const params = Object.fromEntries(new URLSearchParams(location.search));
  density = devicePixelRatio;
  waiting.unshift(['resize', '', innerWidth, innerHeight, density, 0]);
  village = call(wasm.village_open, [JSON.stringify({ params, stored })]);
  listen();
  requestAnimationFrame(frame);
}

start().catch((error) => {
  console.error(error);
  fail('The village could not start. Reload the page to try again.');
});
