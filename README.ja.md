# TurboWarp-Structured-Data-Catalog

<img src="assets/block-icon.svg" alt="" width="48" height="48">

[English](README.md) | 日本語

配列・スタック・キュー・グラフの版付き定義をTurboWarpのブロックで参照できます。初期値や操作を確認し、独自のYAML・JSON定義を検査できます。

## サンプル

[TurboWarp Editorで開く](https://turbowarp.org/editor?project_url=https%3A%2F%2Fkubohiroya.github.io%2Fturbowarp-structured-data-catalog%2Fsamples%2Fstack-operations.sb3) · [SB3を取得](https://kubohiroya.github.io/turbowarp-structured-data-catalog/samples/stack-operations.sb3) · [編集用ファイル](samples/README.md)

サンドボックスでの読み込みを許可し、緑の旗を押します。操作一覧に `push, pop, peek, isEmpty` が表示されます。IDを `stack` から `queue` に変え、取り出す順序の違いを話し合ってください。

## 機能と動作条件

[ブロックの説明](https://kubohiroya.github.io/turbowarp-structured-data-catalog/ja/) · [拡張のJS](https://kubohiroya.github.io/turbowarp-structured-data-catalog/dist/structured-data-catalog.js)

`dist/structured-data-catalog.js` をサンドボックスで実行します。IDと完全な版を指定してください。未知の版には診断を返します。ブロックは定義を参照し、定義内の関数の実行や外部の取得は行いません。TypeScriptライブラリからはホスト側で授業用の定義を追加できます。

## ブロック一覧

<!-- BEGIN GENERATED BLOCKS -->

### [`カタログの一覧をJSONで取得`](https://kubohiroya.github.io/turbowarp-structured-data-catalog/ja/#block-listDefinitions)

ID、完全な版、日英の名前の一覧を返します。

`listDefinitions` · REPORTER

### [`[ID] の版 [VERSION] の定義をJSONで取得`](https://kubohiroya.github.io/turbowarp-structured-data-catalog/ja/#block-getDefinition)

制約や推奨表示を含む定義全体を返します。

`getDefinition` · REPORTER · `ID (STRING) = stack, VERSION (STRING) = 1.0.0`

### [`[ID] の版 [VERSION] の初期値をJSONで取得`](https://kubohiroya.github.io/turbowarp-structured-data-catalog/ja/#block-initialValue)

新しいインスタンス用に初期値を返します。

`initialValue` · REPORTER · `ID (STRING) = stack, VERSION (STRING) = 1.0.0`

### [`[ID] の版 [VERSION] の操作一覧`](https://kubohiroya.github.io/turbowarp-structured-data-catalog/ja/#block-operationIds)

操作IDを宣言順にカンマ区切りで返します。

`operationIds` · REPORTER · `ID (STRING) = stack, VERSION (STRING) = 1.0.0`

### [`カタログのYAMLかJSON [SOURCE] を検査`](https://kubohiroya.github.io/turbowarp-structured-data-catalog/ja/#block-validateDefinition)

正常ならOK、失敗時は診断を返します。同梱の参照一覧を使用し、登録は行いません。

`validateDefinition` · REPORTER · `SOURCE (STRING) = id: stack`

<!-- END GENERATED BLOCKS -->

## キューを追加する

1. [queue.yaml](examples/queue.yaml) を文書エディタで開き、IDと完全な版を設定します。初期値は空の整数配列で、先頭は添字0です。応用例と課題のIDを [references.json](examples/references.json) のようにホストの一覧に追加します。
2. 文書の原文を `parseDefinition(text, refs, 'yaml')` で確認し、`catalog.register(text, refs)` で登録します。同じIDと版の上書きは拒否されます。版を変えると併存できます。
3. 課題では `practice: true` のまま、末尾への追加と、先頭の値を読んで削除する処理をブロックで作ります。4、9の順に入れて同じ順に出ること、空なら取り出せないことを確認します。
4. 完成例は別の版を用意し、各操作の practice を `implementationRef: queue.enqueue` 等に置き換えます。実装した名前付き関数のIDを `refs.functions` に追加して、教材側で明示的に呼び出します。カタログ本体の変更は不要です。

## 定義と値

定義の外形と初期値を別々に検証します。対応する制約は type、properties、required、真偽値の additionalProperties、items、enum、const、minimum、maximum、minLength、maxLength、minItems、maxItems です。$refなどは検証されません。図の設定は推奨値です。実装例にある計算量は記載されたモデルの理論値です。

## 開発

Node 26（最小24）、pnpm 11.28.8を使います。`pnpm install --frozen-lockfile` と `pnpm run check` で確認します。例やブロックの変更後は `pnpm run builtins`、`pnpm run docs`、`pnpm run build`、`pnpm run samples:build` の順で再生成してください。

npm公開後は `pnpm add --save-exact @kubohiroya/turbowarp-structured-data-catalog@0.1.0` で版を固定できます。ライブラリのコード例は[英語版](README.md#try-it)にあります。

## ライセンス

[MPL-2.0](LICENSE) · [第三者のライセンス](THIRD_PARTY_NOTICES.md)
