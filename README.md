# blunderellaman.com

The link page for **blunderellaman**: chess on Twitch, YouTube, TikTok and Instagram, plus a live
chess.com rating tracker for [blunderellaman](https://www.chess.com/member/blunderellaman).

Hand-written static HTML. There is no build step and no server.

| Path | What it is |
|------|------------|
| `site/index.html` | The link page and the rating tracker (reads the public chess.com API in the browser) |
| `site/beacon.js` | Sends a view and each link tap as a request for `/t.gif` |
| `site/privacy/` | The privacy policy. A change to the logs, the stats job, or the bot needs a change here |
| `site/admin/` | Only redirects. The stats, the clips and the bot are in Megaphone now |
| `site/404.html`, `site/robots.txt`, `site/sitemap.xml` | The usual |

## Run it

```bash
npm test          # node --test, no dependencies
npm run serve     # http://localhost:8000
```

## Deploy

A push to `main` runs `.github/workflows/deploy.yml`: the tests, then `aws s3 sync` and a
CloudFront invalidation. It signs in to AWS with GitHub OIDC (the repo variable
`AWS_DEPLOY_ROLE_ARN`), so this repo holds no AWS keys.

The AWS side (S3, CloudFront, the certificate, DNS, the deploy role, and the stats job) is a CDK
stack in the private stardust-labs monorepo, at `services/website_blunderellaman_dot_com`.

## Analytics, with no analytics server

1. The page requests `/t.gif?e=view&ref=<origin>&utm_source=<tag>` on load and
   `/t.gif?e=tap&l=<link>` on each tap of an `a[data-link]`.
2. CloudFront writes every request to its access logs.
3. Each hour a Lambda reads the logs and counts them. Megaphone shows the result on its Visits page.

The query keys in step 1 are a contract with the Lambda. `test/beacon.test.js` pins them.

To tag a link you post, add `?utm_source=<name>`, for example
`https://blunderellaman.com/?utm_source=tiktok_bio`. The name shows on the Visits page,
which also has a tagged link to copy for each platform.
