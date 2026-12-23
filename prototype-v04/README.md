# Hi-SYS V04 local preview / ローカル試作版

From repository root / リポジトリ直下:

```sh
python3 -m http.server 8093 --bind 127.0.0.1 --directory prototype-v04
```

Open http://127.0.0.1:8093 locally. / ローカルブラウザで開く。

Commands: `help`, `ls`, `open satglobe`, `open akatsuki`, `open datanet`, `status`, `archive`, `lang ja`, `lang en`, `lang dual`, `visual sphere`, `visual emblem`, `clear`. Up/down history; F1–F4 shortcuts. / 上下キーで履歴、F1〜F4 で機能選択。

Only local preview assets and localization are fetched. No real authentication, database, monitoring or application launch. / ローカル試作版と翻訳ファイルのみ取得。実認証、DB、監視、アプリ起動は未実装。

Parser test / 構文テスト: `node tests/v04/terminal.test.mjs` (Node.js 18+).
