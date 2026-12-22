# turbowarp-structured-data-catalog

[日本語の手順](#キューを追加する) · [Epic #245](https://github.com/kubohiroya/turbowarp-plus-packages/issues/245) · [P0 #254](https://github.com/kubohiroya/turbowarp-plus-packages/issues/254)

A versioned catalog of data structure descriptions for TurboWarp Plus. This private TypeScript reference package runs without a DOM. The editor supplies document text and known local IDs. The catalog parses text and returns detached data. The host owns blocks, function calls, rendering and tracing.

## Try it

Use Node 24, run `npm ci --ignore-scripts` then `npm test`. After building, try the following in an ES module at the project root.

```js
import {readFileSync} from 'node:fs';
import {Catalog, parseDefinition} from './dist/index.js';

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

## キューを追加する

1. [queue.yaml](examples/queue.yaml) を文書エディタで開き、IDと完全な版を設定します。初期値は空の整数配列で、先頭は添字0です。応用例と課題のIDを [references.json](examples/references.json) のようにホストの一覧に追加します。
2. 文書の原文を `parseDefinition(text, refs, 'yaml')` で確認し、`catalog.register(text, refs)` で登録します。同じIDと版の上書きは拒否されます。版を変えると併存できます。
3. 課題では `practice: true` のまま、末尾への追加と、先頭の値を読んで削除する処理をブロックで作ります。4、9の順に入れて同じ順に出ること、空なら取り出せないことを確認します。
4. 完成例は別の版を用意し、各操作の practice を `implementationRef: queue.enqueue` 等に置き換えます。実装した名前付き関数のIDを `refs.functions` に追加して、教材側で明示的に呼び出します。カタログ本体の変更は不要です。

## Data contract

- [definitionSchema](src/definition.ts) validates the definition envelope. The separate `schema` in each document validates `initial`. Both use the named-functions validator. Supported value constraints are type (including type arrays), properties, required, boolean additionalProperties, items, enum, const, minimum, maximum, minLength, maxLength, minItems and maxItems. Other keywords such as $ref are ignored by that validator. Check relational invariants in the host after operations.
- The shared yaml-json codec reads bounded input. References are local ID strings checked against a host inventory. Only the host decides which trusted code to run. The catalog performs no dynamic evaluation, external fetching, persistence or mutation of source documents.
- `catalog.get`, `list` and `initial` return independent copies. Register built-ins before project documents. IDs use the structured-data grammar. Errors include the ID and path. Unparseable text uses `<unparsed>` and a line/column.
- `visualization` is a recommendation. Explicit user settings take precedence. The renderer resolves mapping fields and handles missing vertices. The catalog checks the display vocabulary and nonempty field targets.
- [push.json](examples/push.json) links a sample trace to [stack.yaml](examples/stack.yaml). Group primitive events by invocation ID. The dynamic-array model gives amortized O(1) for push. It does not predict the runtime cost of immutable copies or schema checks.
- [stack-host.mjs](examples/stack-host.mjs) is an explicit test harness for LIFO operations. [array.yaml](examples/array.yaml) includes repeated values for sorting. Sort before binary search. [graph.json](examples/graph.json) provides a directed cycle for the renderer comparison and multiple views. The queue file supplies a learner exercise. The inventory lists symbolic references for lessons and blocks to be supplied by the host.
