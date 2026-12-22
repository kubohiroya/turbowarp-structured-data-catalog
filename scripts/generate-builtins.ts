import {readFile, writeFile} from 'node:fs/promises';

const read = (file: string) => readFile(new URL('../examples/' + file, import.meta.url), 'utf8');
const builtins = {
  references: JSON.parse(await read('references.json')),
  sources: await Promise.all(['array.yaml', 'stack.yaml', 'queue.yaml', 'graph.json'].map(read))
};
const output = new URL('../src/builtins.json', import.meta.url);
const bytes = JSON.stringify(builtins, null, 2) + '\n';
if (process.argv.includes('--check')) {
  if ((await readFile(output, 'utf8')) !== bytes) throw new Error('Rebuild catalog fixtures with pnpm run builtins');
} else {
  await writeFile(output, bytes);
}
