import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { format } from 'prettier';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { components } from '../src/index.mjs';
import { createExports } from '../src/export.mjs';
import { paletteFor } from '../src/palette.mjs';

const output = fileURLToPath(new URL('../dist/', import.meta.url));
const options = {
  printWidth: 92,
  tabWidth: 2,
  htmlWhitespaceSensitivity: 'ignore',
  singleQuote: true,
  trailingComma: 'none'
};
const clean = async (text, parser) => (await format(text, { ...options, parser })).trim();

export async function build() {
  const license = (await readFile(new URL('../LICENSE', import.meta.url), 'utf8'))
    .replaceAll('\r\n', '\n')
    .trim();
  if (!license.startsWith('MIT License\n') || /--|\*\//.test(license)) {
    throw new Error('Review the license before embedding it in HTML, CSS and JavaScript comments.');
  }
  const { fileFor } = createExports(license);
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
    await writeFile(join(output, id + '.html'), fileFor(item));
    const { mount: fn, ...fields } = item;
    specs.push('  { ...' + JSON.stringify(fields, null, 2) + ', mount: ' + fn + ' }');
  }
  // Embed one copy of the license for the catalogue. Each exported file
  // or clipboard fragment is also self-contained when used on its own.
  const module = [
    '// Generated from components-lab. Rebuild with npm run build.',
    'export ' + paletteFor.toString().replaceAll('\r\n', '\n'),
    'export const license = ' + JSON.stringify(license) + ';',
    'export const collection = [\n' + specs.join(',\n') + '\n];',
    'export const { scriptFor, parts, fileFor } = (' +
      createExports.toString().replaceAll('\r\n', '\n') +
      ')(license);',
    ''
  ].join('\n');
  await writeFile(join(output, 'collection.mjs'), module);
  return specs.length;
}
if (process.argv[1] === fileURLToPath(import.meta.url))
  console.log('Built', await build(), 'independent specimens');
