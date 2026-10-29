# Project memory

## Product intent & audience

- Vite + React project; user communicates in Russian. Production-grade web app expected.
- User is security-conscious; requested CSP hardening.

## Brand personality & voice

- Responses delivered in Russian, matching user's language.

## Visual design & UX direction

- JSX + Tailwind CSS for styling; Lucide React for icons (per `.bolt/prompt`).
- No external UI/icon packages to be added unless explicitly requested.
- Google Fonts are referenced in the CSP, indicating fonts may be loaded from Google Fonts.

## Decisions, constraints & rationale

- **CSP implemented via meta tag** in `index.html` (survives rebuilds, no server config needed):
  - `script-src 'self' https://bolt.new` — self + Bolt badge script
  - `style-src 'self' fonts.googleapis.com` — allows Google Fonts CSS
  - `font-src 'self' fonts.gstatic.com` — allows Google Fonts files
  - `img-src 'self' https:` — allows any HTTPS images
  - `connect-src 'self'` — no external API calls
  - `object-src 'none'` — no plugins
  - `base-uri 'self'` — prevents base URL hijacking
- `frame-ancestors` removed from CSP — this directive is ignored when delivered via meta tag and causes a console warning. Other directives remain effective.
- `https://bolt.new` added to `script-src` because the Bolt badge script (`https://bolt.new/badge.js`) is a platform service script required for site operation; blocking it caused a CSP violation.
- If external API calls or analytics are added later, CSP `connect-src` must be updated.
- Import path alias `@/` maps to `src/` (per `.bolt/prompt`).

## Open questions & assumptions

- No backend API URL defined yet; `connect-src` may need adjustment when API endpoints are introduced.
- If inline scripts/styles are required by a future dependency, CSP will need `'unsafe-inline'` or nonces/hashes added.
- No analytics or third-party services currently planned; CSP restricts them.
- `frame-ancestors` protection (clickjacking) is not enforced via meta-tag CSP; if needed, must be set via HTTP response header on the hosting server.