# TurboWarp-Structured-Data-Catalog

<img src="assets/block-icon.svg" alt="" width="48" height="48">

English | [日本語](README.ja.md)

Browse versioned array, stack, queue and graph definitions in TurboWarp. Inspect initial values and operations, or check your own YAML or JSON definition.

## Runnable sample

[Open in TurboWarp Editor](https://turbowarp.org/editor?project_url=https%3A%2F%2Fkubohiroya.github.io%2Fturbowarp-structured-data-catalog%2Fsamples%2Fstack-operations.sb3) · [Download the SB3](https://kubohiroya.github.io/turbowarp-structured-data-catalog/samples/stack-operations.sb3) · [Editable source](samples/README.md)

Allow the sandboxed extension, then click the green flag. The monitor displays `push, pop, peek, isEmpty`. Change the ID from `stack` to `queue` and run again.

## What it does

[Five reporter blocks](https://kubohiroya.github.io/turbowarp-structured-data-catalog/) read definitions without running algorithms. The TypeScript library also lets a host register teacher and learner documents, supply a local reference inventory and instantiate independent values. See [Epic #245](https://github.com/kubohiroya/turbowarp-plus-packages/issues/245) and [P0 #254](https://github.com/kubohiroya/turbowarp-plus-packages/issues/254).

## Requirements and safety

Load [dist/structured-data-catalog.js](https://kubohiroya.github.io/turbowarp-structured-data-catalog/dist/structured-data-catalog.js) with the sandbox enabled. The standalone bundle contains its own codecs. Lookups require a full version. Unknown entries return a diagnostic. Catalog operations neither fetch references nor run them.

For local development use Node 26 (minimum 24), pnpm 11.28.8, `pnpm install --frozen-lockfile` and `pnpm run check`. To refresh generated assets after editing examples or blocks, run `pnpm run builtins`, `pnpm run docs`, `pnpm run build` and `pnpm run samples:build` in that order.

After an npm release, pin with `pnpm add --save-exact @kubohiroya/turbowarp-structured-data-catalog@0.1.0`. The root export provides the DOM-free library. The `/bundle-module` export supplies a factory for hosts that manage registration.

## Block reference

<!-- BEGIN GENERATED BLOCKS -->

### [`catalog entries as JSON`](https://kubohiroya.github.io/turbowarp-structured-data-catalog/#block-listDefinitions)

List IDs, exact versions and bilingual names.

`listDefinitions` · REPORTER

### [`definition of [ID] version [VERSION] as JSON`](https://kubohiroya.github.io/turbowarp-structured-data-catalog/#block-getDefinition)

Read the full definition, including constraints and display hints.

`getDefinition` · REPORTER · `ID (STRING) = stack, VERSION (STRING) = 1.0.0`

### [`initial value of [ID] version [VERSION] as JSON`](https://kubohiroya.github.io/turbowarp-structured-data-catalog/#block-initialValue)

Return the initial value for a new instance.

`initialValue` · REPORTER · `ID (STRING) = stack, VERSION (STRING) = 1.0.0`

### [`operations of [ID] version [VERSION]`](https://kubohiroya.github.io/turbowarp-structured-data-catalog/#block-operationIds)

Show operation IDs in declaration order, separated by commas.

`operationIds` · REPORTER · `ID (STRING) = stack, VERSION (STRING) = 1.0.0`

### [`check catalog YAML or JSON [SOURCE]`](https://kubohiroya.github.io/turbowarp-structured-data-catalog/#block-validateDefinition)

Return OK or a diagnostic. References use the bundled example inventory. No registration occurs.

`validateDefinition` · REPORTER · `SOURCE (STRING) = id: stack`

<!-- END GENERATED BLOCKS -->

## Try it

After building, try the following in an ES module at the project root.

```js
import {readFileSync} from 'node:fs';
import {Catalog, parseDefinition} from './lib-module/catalog.js';

const read = file => readFileSync('examples/' + file, 'utf8');
const refs = JSON.parse(read('references.json'));
const catalog = new Catalog();
catalog.register(read('array.yaml'), refs);
catalog.register(read('stack.yaml'), refs);
catalog.register(read('queue.yaml'), refs);
console.log(catalog.list());
const queue = catalog.get('queue', '1.0.0');
const first = catalog.initial(queue.id, queue.version);
const second = catalog.initial(queue.id, queue.version);
const preview = parseDefinition(read('graph.json'), refs, 'json');
```

## Add a queue

1. Use [queue.yaml](examples/queue.yaml) as the teacher document. Set a unique ID and full SemVer. The integer array starts empty, with the front at index 0. Add the example and exercise IDs to the host's local inventory as in [references.json](examples/references.json).
2. Preview with `parseDefinition(text, refs, 'yaml')`. Pass the original source text from the document editor. Register it once per catalog. New versions coexist and lookups require an exact version.
3. In the exercise, leave `practice: true`. Implement enqueue by appending and dequeue by reading and removing index 0. Report underflow on empty input. Test that 4 then 9 come out in that order.
4. To offer a completed example, give it a separate version, replace each practice flag with an `implementationRef` such as `queue.enqueue`, and include the IDs of the corresponding named functions in `refs.functions`. Invoke the functions explicitly in the host. No catalog source change is needed.

## Data contract

- [definitionSchema](src/definition.ts) validates the definition envelope. The separate `schema` in each document validates `initial`. Both use the named-functions validator. Supported value constraints are type (including type arrays), properties, required, boolean additionalProperties, items, enum, const, minimum, maximum, minLength, maxLength, minItems and maxItems. Other keywords such as $ref are ignored by that validator. Check relational invariants in the host after operations.
- The shared yaml-json codec reads bounded input. References are local ID strings checked against a host inventory. Only the host decides which trusted code to run. The catalog performs no dynamic evaluation, external fetching, persistence or mutation of source documents.
- `catalog.get`, `list` and `initial` return independent copies. Register built-ins before project documents. IDs use the structured-data grammar. Errors include the ID and path. Unparseable text uses `<unparsed>` and a line/column.
- `visualization` is a recommendation. Explicit user settings take precedence. The renderer resolves mapping fields and handles missing vertices. The catalog checks the display vocabulary and nonempty field targets.
- [push.json](examples/push.json) links a sample trace to [stack.yaml](examples/stack.yaml). Group primitive events by invocation ID. The dynamic-array model gives amortized O(1) for push. It does not predict the runtime cost of immutable copies or schema checks.
- [stack-host.mjs](examples/stack-host.mjs) is an explicit test harness for LIFO operations. [array.yaml](examples/array.yaml) includes repeated values for sorting. Sort before binary search. [graph.json](examples/graph.json) provides a directed cycle for the renderer comparison and multiple views. The queue file supplies a learner exercise. The inventory lists symbolic references for lessons and blocks to be supplied by the host.


## Release

The tag workflow checks the package version and attaches the verified distribution and archives. Configure npm Trusted Publishing for this repository and `release.yml` before tagging. No registry token is stored. The template's dependency-free local build profile does not apply because this library imports the family's codec and validator.

## License

[MPL-2.0](LICENSE) · [Third-party notices](THIRD_PARTY_NOTICES.md)
