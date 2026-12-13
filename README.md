# CodeEvals website (v1)

Marketing site for **CodeEvals**, a trading name of Seyhan Ltd. *Human expertise. Better AI.*

Version 1 is a static, single-page site in plain HTML, CSS and JavaScript. It has no build step and no dependencies, so it's quick to change while the design and copy are still being refined.

## Structure

```
index.html            home page
framework.html        CodeEvals Evidence Framework v2.0 page
case-study-trading-engine.html  Case study 01: trading engine latency benchmark (public version, no ground truth)
assets/css/styles.css dark theme, layout, animations
assets/js/main.js     scroll reveals, counters, dual agent simulation, card spotlight, mobile menu
assets/js/framework.js phase tabs + complexity calculator (also drives the case study turn tabs)
assets/js/case-study.js per-criterion score bars on the case study page
docs/CodeEvals_Framework_v2.md  full written methodology (source of truth for framework.html)
assets/img/favicon.svg logo mark
amplify.yml           AWS Amplify hosting config (serves the folder as-is)
Dockerfile            nginx container image (see Run with Docker)
docker-compose.yml    local run with compose
nginx/                nginx server config + security headers
404.html              not-found page
```

## Run locally

Any static server works:

```bash
python3 -m http.server 8080
# then open http://localhost:8080
```

## Run with Docker

```bash
docker build -t codeevals-web .
docker run --rm -p 8080:8080 codeevals-web
# or: docker compose up --build
# then open http://localhost:8080
```

- Based on `nginxinc/nginx-unprivileged:stable-alpine`, so nginx runs as a non-root user on port 8080. Pin the image by digest for production.
- Only the site files go into the image (`*.html` and `assets/`). `.dockerignore` keeps out docs, the README and build files.
- `nginx/default.conf` sets gzip, short-lived caching for assets, `no-cache` for pages, extensionless URLs (`/framework`), a custom `404.html` and a `/healthz` endpoint used by the container `HEALTHCHECK`.
- `nginx/security-headers.conf` adds the CSP, `nosniff`, frame and referrer headers. Turn on the HSTS line once the site is HTTPS-only.
- If you add inline `<script>` tags or load scripts from another domain, update the CSP or the browser will block them.

## Deploy (AWS Amplify)

1. Push this folder to GitHub.
2. In AWS Amplify, choose **Host web app**, connect the repository and pick the branch.
3. Amplify picks up `amplify.yml`, which has no build step and serves the repo root.
4. Add the custom domain `codeevals.ai` (Route 53) under **Domain management**. Amplify issues the HTTPS certificate.

## Sections

Hero (with an animated evaluation terminal) · tech marquee · manifesto · Services · Methodology (7-stage pipeline, 13 criteria and an illustrative report) · Technical expertise · Evaluation experience · Deliverables · Who we work with · Expert network · About · Contact / CTA · Footer.

## Notes

- The sample report and terminal run are **illustrative**, as labelled on the page.
- The email addresses (`contact@`, `partnerships@`, `experts@`, `training@codeevals.ai`) are placeholders until the domain mail is live.
- Planned for later versions: separate pages (Services, Case Studies, Join Our Experts, and so on), working enquiry forms, and a possible move to Next.js.

- **Benchmark secrecy:** the case study page deliberately omits the root cause, reference fix and hidden tests. Keep reviewer-only material out of this public repo.
