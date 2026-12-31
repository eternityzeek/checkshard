# CheckShard

A rule-based SEO audit and website intelligence app. No paid services, AI APIs or accounts.

## Features
- Crawls up to 50 same-site pages, following robots.txt and crawl delay, with progress and cancel
- On-page, metadata, technical and structure checks with fixes
- Transparent health score (not a Google ranking measure)
- Internal link graph, PDF and CSV export, history in the browser, dark and light themes

## Run
Requires a current Node.js LTS.

    npm install
    npm run dev
    npm test
    npm run build

## Deploy
Import the repository into Vercel with the Vite preset. Then add a Firewall rate limit rule for paths starting `/api/`.

## Limitations
- JavaScript is not executed, so script-rendered content is not seen
- Link counts cover crawled pages only
- JSON-LD is detected, not validated
- PDF fonts do not support Bengali and other non-Latin scripts
- History stays in one browser

See [architecture and security](docs/ARCHITECTURE.md).

## Author
Made by [Ahom Jawadur Rahman](https://eternityzeek.github.io/). All rights reserved; see [LICENSE](LICENSE).
