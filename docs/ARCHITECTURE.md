# Architecture
The browser runs the crawl queue and calls one serverless function per page.

| Folder | Role |
|---|---|
| api | `page` fetches and parses one page; `robots` reads robots.txt and sitemaps |
| server | Guarded fetch and HTML parser |
| shared | Types used by both sides |
| src/engine | Rules, link graph, scoring |
| src/features | Screens and crawl state |
| src/storage, src/export | IndexedDB, preferences, PDF, CSV |

## Security
- HTTP and HTTPS on default ports only, no credentials in URLs
- Private and reserved addresses rejected, including at DNS connection time and after each redirect
- 10 s timeout, 2 MB response limit, 5 redirects, at most 3 parallel requests per crawl
- Page scripts are never executed; CSV formulas are neutralised

## Known risks
- The API can be called directly by scripts. The built-in limit is per server instance only.
- A redirect target is not rechecked against robots.txt.
- Check `npm audit` regularly; HTML parsing handles untrusted input.
