# 说明

词汇内容来源于手打，为了方便手工输入做成了特殊格式 `vocabulary.txt`。页面使用的 `vocabulary.ts` 由 `scripts/generate-data.mjs` 自动生成（`pnpm dev` / `pnpm build` / `pnpm typecheck` 前会自动执行，也可手动 `pnpm data`）。修改、编辑词汇的流程如下：

1. 编辑 `vocabulary.txt`
2. 执行 `pnpm data`（或重启 `pnpm dev`），自动生成 `vocabulary.ts`。不要手工编辑 `vocabulary.ts`

## vocabulary.txt 格式

- 章节之间用单独一行 `===` 分隔
- 章节内：第一行是章节名，其后用单独一行 `+++` 分隔正文
- 词组之间用单独一行 `---` 分隔
- 每个词一行：`单词|词性|词义|例句|拓展`，变体拼写用 `/` 分隔（如 `colour/color`），缺失字段写 `-`
