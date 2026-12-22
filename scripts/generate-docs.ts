import assert from 'node:assert/strict';
import {readFile, writeFile} from 'node:fs/promises';
import definitions from '../src/block-definitions.json' with {type: 'json'};
import config from '../src/extension-config.json' with {type: 'json'};
import japanese from '../src/ja.json' with {type: 'json'};
import samples from '../samples/manifest.json' with {type: 'json'};
import policy from '../repo-policy.json' with {type: 'json'};

const start = '<!-- BEGIN GENERATED BLOCKS -->';
const end = '<!-- END GENERATED BLOCKS -->';
const escape = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const project = 'samples/' + samples.samples[0]!.name + '.sb3';
const open = 'https://turbowarp.org/editor?project_url=' + encodeURIComponent(config.docsURI + project);
assert.equal(samples.baseURL, config.docsURI);
assert.equal(samples.extension.id, config.id);
assert.equal(samples.extension.unsandboxed, config.unsandboxed);
assert.equal(samples.extension.bundle, 'dist/' + config.slug + '.js');
const opcodes = definitions.blocks.map(b => b.opcode);
assert.equal(new Set(opcodes).size, opcodes.length);
assert.deepEqual(Object.keys(japanese.blocks).sort(), opcodes.sort());

async function output(file: string, content: string) {
  if (process.argv.includes('--check')) {
    assert.equal(await readFile(file, 'utf8'), content, 'Run pnpm run docs to refresh ' + file);
  } else {
    await writeFile(file, content);
  }
}

for (const lang of ['en', 'ja']) {
  const ja = lang === 'ja';
  const base = ja ? '../' : './';
  const title = ja ? japanese.extensionName : definitions.extensionName;
  const readmePath = ja ? 'README.ja.md' : 'README.md';
  const pagePath = ja ? 'docs/ja/index.html' : 'docs/index.html';
  const docs = config.docsURI + (ja ? 'ja/' : '');
  const source = await readFile(readmePath, 'utf8');
  assert.ok(source.includes(open) && source.includes(config.docsURI + project));
  assert.ok(source.includes(start) && source.includes(end));
  const markdown = [];
  const sections = [];
  const links = [];
  for (const block of definitions.blocks) {
    const {opcode} = block;
    const localized = ja ? japanese.blocks[opcode as keyof typeof japanese.blocks] : block;
    const {text, description} = localized;
    const anchor = 'block-' + opcode;
    const defaults = Object.entries(block.arguments)
      .map(([key, arg]) => key + ' (' + arg.type + ') = ' + arg.defaultValue).join(', ');
    markdown.push('### [`' + text + '`](' + docs + '#' + anchor + ')\n\n' + description +
      '\n\n`' + opcode + '` · ' + block.blockType + (defaults ? ' · `' + defaults + '`' : ''));
    links.push(`<li><a href="#${anchor}">${escape(text)}</a></li>`);
    sections.push(`<article id="${anchor}"><h3><a href="#${anchor}">${escape(text)}</a></h3>
<p>${escape(description)}</p><code>${block.blockType} / ${opcode}</code>
${defaults ? '<p>' + (ja ? '初期設定　' : 'Defaults · ') + '<code>' + escape(defaults) + '</code></p>' : ''}</article>`);
  }
  const generated = [start, ...markdown, end].join('\n\n');
  await output(readmePath, source.slice(0, source.indexOf(start)) + generated + source.slice(source.indexOf(end) + end.length));
  const intro = ja
    ? '配列（array）、スタック（stack）、キュー（queue）、グラフ（graph）の版 1.0.0 を参照できます。サンドボックスで読み込み、定義のIDと版を指定します。未知のIDや版には診断を返します。'
    : 'Load the extension in a sandbox. Inspect array, stack, queue or graph at version 1.0.0. Unknown IDs and versions return a diagnostic.';
  const lesson = ja
    ? '緑の旗を押すと push, pop, peek, isEmpty と表示されます。stack を queue に変えて比べましょう。'
    : 'Click the green flag to see push, pop, peek, isEmpty. Change stack to queue and compare the operations.';
  await output(pagePath, `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} · TurboWarp Plus</title>
<script type="module" src="${policy.sharedSiteHeader}"></script>
<style>
:root { color-scheme: light dark; --ink:#155968; --rule:#96b8b8; }
@media (prefers-color-scheme:dark) { :root { --ink:#80e2d6; --rule:#487479; } }
main { max-width: 48rem; margin: 2rem auto; padding: 1rem; font: 1.05rem/1.7 system-ui,sans-serif; overflow-wrap:anywhere; }
a,h1 { color:var(--ink); }
article { border-top:1px solid var(--rule); padding-block:1rem; scroll-margin-top:6rem; }
article:target { border-left:4px solid var(--ink); padding-left:1em; }
</style>
</head>
<body><main>
<nav><a href="${ja ? '../' : './ja/'}">${ja ? 'English' : '日本語'}</a> · <a href="https://github.com/kubohiroya/turbowarp-structured-data-catalog">GitHub</a></nav>
<h1>${title}</h1>
<p>${intro}</p>
<p><a href="${base}${samples.extension.bundle}">${ja ? '拡張を取得' : 'Download extension'}</a> · <a href="${open}">${ja ? 'Editorで開く' : 'Open in TurboWarp Editor'}</a> · <a href="${base}${project}">SB3</a></p>
<p>${lesson}</p>
<section id="extension-block-reference"><h2>${ja ? 'ブロック一覧' : 'Block reference'}</h2>
<nav aria-label="${ja ? 'ブロック目次' : 'Block contents'}"><ul>${links.join('')}</ul></nav>
${sections.join('\n')}
</section>
</main></body></html>
`);
}
