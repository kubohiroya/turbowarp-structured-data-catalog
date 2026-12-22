import {URL} from 'node:url';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test, vi} from 'vitest';
import {Catalog, CatalogError, parseDefinition} from '../src/catalog.js';
import {stackFunctions} from '../examples/stack-host.mjs';

const read = path => readFileSync(new URL('../examples/' + path, import.meta.url), 'utf8');
const refs = JSON.parse(read('references.json'));
const source = read('stack.yaml');
const definition = () => parseDefinition(source, refs, 'yaml');
const errorAt = (id, path) => e =>
  e instanceof CatalogError && e.id === id && e.path === path && e.message.includes(path);

test('YAML and JSON round-trip for built-in and teacher entries without a DOM', () => {
  const catalog = new Catalog();
  for (const id of ['array', 'stack', 'queue']) {
    const yaml = read(id + '.yaml');
    const json = JSON.stringify(parseDefinition(yaml, refs, 'yaml'));
    catalog.register(yaml, refs);
    assert.deepEqual(catalog.get(id, '1.0.0'), parseDefinition(json, refs, 'json'));
  }
  assert.deepEqual(catalog.list().map(entry => entry.id), ['array', 'stack', 'queue']);
  assert.ok(catalog.get('queue', '1.0.0').operations.every(op => op.practice && !op.implementationRef));
});

test('exact identities, no overwrites or fallback, defensive copies', () => {
  const catalog = new Catalog();
  catalog.register(source, refs);
  const shadow = definition();
  shadow.name.ja = '変更';
  assert.throws(() => catalog.register(JSON.stringify(shadow), refs), errorAt('stack', '$.version'));
  for (const version of ['1', 'latest', '1.0.1', '01.0.0', '1.0.0-01']) {
    assert.throws(() => catalog.get('stack', version), errorAt('stack', '$.version'));
  }
  shadow.version = '1.0.0-beta.1+build';
  catalog.register(JSON.stringify(shadow), refs);
  catalog.list()[0].name.ja = 'changed';
  catalog.get('stack', '1.0.0').initial.push(88);
  assert.deepEqual(catalog.get('stack', '1.0.0'), definition());
  assert.deepEqual(catalog.get('stack', shadow.version), shadow);
});

test('explicit host operations on independent instances; empty and invalid inputs are safe', () => {
  const catalog = new Catalog();
  catalog.register(source, refs);
  const {operations, invariants} = catalog.get('stack', '1.0.0');
  const a = catalog.initial('stack', '1.0.0');
  const b = catalog.initial('stack', '1.0.0');
  const run = (id, ...args) => stackFunctions.get(operations.find(op => op.id === id).implementationRef)(a, ...args);
  assert.equal(run('isEmpty'), true);
  for (const op of ['pop', 'peek']) assert.throws(() => run(op), /Underflow/);
  assert.throws(() => run('push', '4'), TypeError);
  run('push', 4);
  run('push', 9);
  assert.equal(run('peek'), 9);
  assert.equal(run('pop'), 9);
  assert.equal(run('isEmpty'), false);
  assert.equal(stackFunctions.get(invariants[0].checkRef)(a), true);
  assert.deepEqual(a, [4]);
  assert.deepEqual(b, []);
  assert.deepEqual(catalog.initial('stack', '1.0.0'), []);
  assert.equal(run('pop'), 4);
  assert.equal(run('isEmpty'), true);
});

for (const [path, mutate] of [
  ['$.schema', d => { d.schema.items.type = 'int'; }],
  ['$.initial[0]', d => { d.initial = ['1']; }],
  ['$.operations[0].implementationRef', d => { d.operations[0].implementationRef = 'missing'; }],
  ['$.operations[0].implementationRef', d => { d.operations[0].practice = true; }],
  ['$.operations[1].id', d => { d.operations[1].id = 'push'; }],
  ['$.invariants[0].checkRef', d => { d.invariants[0].checkRef = 'missing'; }],
  ['$.examples[0]', d => { d.examples = ['absent']; }],
  ['$.exercises[0]', d => { d.exercises = ['absent']; }],
  ['$.visualization.direction', d => { d.visualization.direction = 'north'; }],
  ['$.visualization.view', d => { d.visualization.view = 'undefined'; }],
  ['$.visualization.mapping.label', d => { d.visualization.mapping = {label: false}; }]
]) {
  test('atomic validation reports ' + path, () => {
    const catalog = new Catalog();
    const invalid = definition();
    mutate(invalid);
    assert.throws(() => catalog.register(JSON.stringify(invalid), refs), errorAt('stack', path));
    assert.deepEqual(catalog.list(), []);
  });
}

test('never invoke or fetch references while validating', () => {
  const fetch = vi.spyOn(globalThis, 'fetch').mockImplementation( () => { throw new Error('Unexpected fetch'); });
  const data = definition();
  data.operations[0].implementationRef = 'https://example.invalid/function';
  assert.throws(() => parseDefinition(JSON.stringify(data), refs), errorAt('stack', '$.operations[0].implementationRef'));
  assert.equal(fetch.mock.calls.length, 0); fetch.mockRestore();
  assert.throws(() => parseDefinition('id: [broken', refs, 'yaml'), errorAt('<unparsed>', '$'));
});

test('trace identity resolves an operation and a cost model; graph uses generic display settings', () => {
  const catalog = new Catalog();
  catalog.register(source, refs);
  const {id, version, operationId} = JSON.parse(read('push.json')).catalog;
  const push = catalog.get(id, version).operations.find(op => op.id === operationId);
  assert.deepEqual(push.complexity, {model: 'dynamic-array', time: 'O(1)', case: 'amortized'});
  const graph = parseDefinition(read('graph.json'), refs, 'json');
  assert.equal(graph.visualization.mapping.nodes, '$.nodes');
  assert.equal(graph.initial.nodes.length, 3);
  assert.deepEqual(graph.initial.edges.at(-1), ['c', 'a']);
});
