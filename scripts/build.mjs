import { mkdir, writeFile } from 'node:fs/promises';
import { format } from 'prettier';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { components } from '../src/index.mjs';

const output = fileURLToPath(new URL('../dist/', import.meta.url));
const options = {
  printWidth: 92,
  tabWidth: 2,
  htmlWhitespaceSensitivity: 'ignore',
  singleQuote: true,
  trailingComma: 'none'
};
const clean = async (text, parser) => (await format(text, { ...options, parser })).trim();

// The lab imports the same source used in standalone files. No HTML parser,
// template compiler, dynamic evaluation or dependency is needed at runtime.
function scriptFor(item) {
  return "document.querySelectorAll('" + item.scope + "').forEach(" + item.mount + ');';
}
export async function build() {
  const titles = new Set();
  const specs = [];
  await mkdir(output, { recursive: true });
  for (const entry of components) {
    const { id, mount, ...rest } = entry;
    if (titles.has(id)) throw new Error('Duplicate ' + id);
    titles.add(id);
    const item = { ...rest, id };
    item.html = await clean(item.html, 'html');
    item.css = await clean(item.css, 'css');
    item.mount = await clean(mount, 'babel');
    const script = scriptFor(item);
    const block =
      '<style>\n' + item.css + '\n</style>\n\n' + item.html + '\n\n<script>\n' + script + '\n</script>';
    const page =
      '<!doctype html>\n<html lang="en">\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<title>Numen UI · ' +
      entry.name.replaceAll('&', '&amp;') +
      '</title>\n<style>body{display:grid;place-items:center;min-height:100svh;margin:0;background:#101012}</style>\n<body>\n' +
      block +
      '\n</body>\n</html>\n';
    await writeFile(join(output, id + '.html'), page);
    const { mount: fn, ...fields } = item;
    specs.push('  { ...' + JSON.stringify(fields, null, 2) + ', mount: ' + fn + ' }');
  }
  const header = '// Generated from numen-ui. Rebuild with npm run build.\n';
  const module =
    header +
    'export const collection = [\n' +
    specs.join(',\n') +
    '\n];\n\nexport ' +
    scriptFor.toString().replaceAll('\r\n', '\n') +
    '\n';
  await writeFile(join(output, 'collection.mjs'), module);
  return specs.length;
}
if (process.argv[1] === fileURLToPath(import.meta.url))
  console.log('Built', await build(), 'independent specimens');
