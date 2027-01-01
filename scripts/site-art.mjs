// Writes the pictures of the village as PNG files for the website, and their sizes.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';

const folder = 'website/public/art';
rmSync(folder, { recursive: true, force: true });
mkdirSync(folder, { recursive: true });

function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc32(body), body.length + 4);
  return out;
}

function png(pixels, width, height) {
  const head = Buffer.alloc(13);
  head.writeUInt32BE(width, 0);
  head.writeUInt32BE(height, 4);
  head.set([8, 6, 0, 0, 0], 8);
  const rows = Buffer.alloc(height * (width * 4 + 1));
  for (let y = 0; y < height; y++) rows.set(pixels.subarray(y * width * 4, (y + 1) * width * 4), y * (width * 4 + 1) + 1);
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  return Buffer.concat([signature, chunk('IHDR', head), chunk('IDAT', deflateSync(rows, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

const sizes = {};
const env = {
  site_fleet() {},
  site_picture(nameAt, nameLength, at, length, width, height) {
    const name = Buffer.from(wasm.memory.buffer, nameAt, nameLength).toString();
    writeFileSync(`${folder}/${name}.png`, png(new Uint8Array(wasm.memory.buffer, at, length * 4), width, height));
    sizes[name] = [width, height];
  },
};
const { instance } = await WebAssembly.instantiate(readFileSync('target/site.wasm'), { env });
const wasm = instance.exports;
wasm.__wasm_call_ctors?.();
wasm.site_pictures();
writeFileSync('website/lib/art.json', `${JSON.stringify(sizes, null, 2)}\n`);
console.log(`${Object.keys(sizes).length} pictures in ${folder}`);
