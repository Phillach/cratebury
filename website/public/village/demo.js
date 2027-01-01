// Plays the demo fleet (src/site) in the browser, in place of the server of the app.
{
  const READ_MS = 1000;

  const play = async (send) => {
    let wasm = null;
    const env = {
      site_fleet: (at, length) => send('fleet', { text: new TextDecoder().decode(new Uint8Array(wasm.memory.buffer, at, length)) }),
      site_picture() {},
    };
    const bytes = await fetch('demo.wasm').then((response) => response.arrayBuffer());
    wasm = (await WebAssembly.instantiate(bytes, { env })).instance.exports;
    wasm.__wasm_call_ctors?.();
    const demo = wasm.site_demo(Date.now());
    const read = () => document.hidden || wasm.site_read(demo, Date.now());
    send('open');
    read();
    setInterval(read, READ_MS);
    // The website shows a picture until now.
    requestAnimationFrame(() => parent.postMessage('village-ready', location.origin));
  };

  window.villageFeed = {
    embedded: parent !== window,
    listen(_url, send) {
      play(send).catch((error) => {
        console.error(error);
        send('offline');
      });
    },
    post: async () => JSON.stringify({ ok: false, error: 'This is the demo, so nothing was sent.' }),
  };
}
