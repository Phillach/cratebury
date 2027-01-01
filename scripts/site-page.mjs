// Makes the page of the village that the website shows in a frame. It gets its fleet from demo.js instead of a server.
import { readFileSync, writeFileSync } from 'node:fs';

const script = '<script type="module" src="village.js"></script>';
const page = readFileSync('public/index.html', 'utf8');
if (!page.includes(script)) throw new Error(`public/index.html does not have ${script}`);
writeFileSync(
  'website/public/village/index.html',
  page.replace(script, `<meta name="robots" content="noindex" />\n    <link rel="stylesheet" href="embed.css" />\n    <script src="demo.js"></script>\n    ${script}`),
);
