# CodeEvals website (v1)

Marketing site for **CodeEvals**. *Human expertise. Better AI.*

Version 1 is a static, single-page site in plain HTML, CSS and JavaScript. It has no build step and no dependencies, so it's quick to change while the design and copy are still being refined.

## Structure

```
index.html                       home: three divisions, CEF, case studies, experts, academy
research.html                    CodeEvals Research: evaluation, training data, benchmarks, assurance
experts.html                     CodeEvals Experts: managed teams / subcontracting for AI labs
expert-network.html              domains, example profile, screening, expert application form
academy.html                     CodeEvals Academy: corporate training programmes
framework.html                   CodeEvals Evidence Framework (CEF) v2.0
case-studies.html                case study library (01 published, 02-06 in preparation)
case-study-trading-engine.html   Case study 01 (public version, no ground truth)
security.html                    Security & Quality for supplier onboarding
about.html                       company and engineering leadership
contact.html                     enquiry form
privacy.html                     privacy notice (DRAFT)
404.html                         not-found page (own simple layout)

partials/header.html, footer.html  shared nav and footer, the source of truth
tools/sync_layout.py               stamps the partials into every page
assets/css/styles.css              all styles
assets/js/boot.js                  marks JS as available (loaded in <head>)
assets/js/main.js                  nav, reveals, counters, agent simulation
assets/js/framework.js             tabs + complexity calculator
assets/js/case-study.js            case study score bars
assets/js/forms.js                 enquiry and application forms
docs/CodeEvals_Framework_v2.md     full written methodology
```

## Editing the nav or footer

Edit `partials/header.html` or `partials/footer.html`, then run:

```bash
python tools/sync_layout.py
```

Each page sets its active nav section with `<body data-nav="solutions|experts|academy|research|company">`.

## Forms

`contact.html` and `expert-network.html` use `assets/js/forms.js`. Until a backend exists, submitting opens the visitor's email app with the details filled in (to `contact@` / `experts@`). To send submissions to a backend (for example an AWS Lambda function URL or a form service), set `data-endpoint="https://..."` on the `<form>`, and add that domain to `connect-src` in `nginx/security-headers.conf`. Both forms include a hidden honeypot field to catch spam bots.

## Before launch: placeholders to fill

Search the HTML for `TODO`:
- company number and registered office (footer partial, `security.html`, `privacy.html`)
- confirm every row of the Security & Quality table reflects controls actually in place
- review the draft privacy notice with an adviser
- set up the email inboxes used by the forms and links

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

## Notes

- The sample reports, agent runs and case study scores are **illustrative**, and labelled that way on the pages. Replace them with measured results once real benchmarks have run.
- The Evidence Framework is described as a **proposed** methodology everywhere. Keep it that way until pilots validate it.
- The email addresses (`contact@`, `partnerships@`, `experts@`, `training@codeevals.ai`) need live inboxes before launch.
- **Benchmark secrecy:** the case study page deliberately omits the root cause, reference fix and hidden tests. Keep reviewer-only material out of this public repo.
