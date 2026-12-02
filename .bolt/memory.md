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
- Custom color palette named `ink` (token-based, used throughout components).
- **Dual theme system** (dark default + light) via CSS variables toggled by `.light` class on root element; avoids restyling hundreds of classes.
- Theme toggle button in header (sun/moon Lucide icons) alongside search and compare buttons; instant full-site switch.
- Theme preference persisted across sessions (localStorage); dark is default on first visit.
- Colored badges (price categories, "Десктоп/Мобильная" labels) use `dark:` variants to stay readable in both themes.

## Decisions, constraints & rationale

- **CSP implemented via meta tag** in `index.html` (survives rebuilds, no server config needed):
  - `script-src 'self' https://bolt.new` — self + Bolt badge script
  - `style-src 'self' fonts.googleapis.com` — allows Google Fonts CSS
  - `font-src 'self' fonts.gstatic.com` — allows Google Fonts files
  - `img-src 'self' https:` — allows any HTTPS images
  - `connect-src 'self'` — no external API calls
  - `object-src 'none'` — no plugins
  - `base-uri 'self'` — prevents base URL hijacking
- `frame-ancestors` removed from CSP — ignored via meta tag, causes console warning.
- `https://bolt.new` in `script-src` for required Bolt badge script.
- If external API calls or analytics are added later, CSP `connect-src` must be updated.
- Import path alias `@/` maps to `src/` (per `.bolt/prompt`).
- Theme switching implemented through CSS variables + root class rather than Tailwind `dark:` everywhere — minimizes changes across existing components.

## Open questions & assumptions

- No backend API URL defined yet; `connect-src` may need adjustment when API endpoints are introduced.
- If inline scripts/styles are required by a future dependency, CSP will need `'unsafe-inline'` or nonces/hashes added.
- No analytics or third-party services currently planned; CSP restricts them.
- `frame-ancestors` protection (clickjacking) not enforced via meta-tag CSP; needs HTTP response header on hosting server.