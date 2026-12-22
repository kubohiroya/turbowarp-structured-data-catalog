# Discover stack operations

Allow the sandboxed HTTPS extension and click the green flag. The stage variable displays
`push, pop, peek, isEmpty`. Replace `stack` with `queue` to see `enqueue, dequeue`.

緑の旗を押すとステージにスタックの操作一覧が表示されます。IDを queue に変えて先入れ先出しの操作と比較します。

Edit `stack-operations/project.json` and `backdrop.svg`. Run `pnpm build`, `pnpm samples:build`, then
`pnpm samples:check`. The project loads the compiled extension from the Pages URL in manifest.json.
