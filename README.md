# Manav Patel · Developer portfolio

Responsive portfolio with four scroll-driven scenes, a 3D playground, interactive project demos and a theme editor.

## Preview

Open web/index.html or run `python3 -m http.server 8080 --directory web` and visit http://localhost:8080 for WebGL transitions. The static form opens an email draft. Press Ctrl or Cmd + K for navigation.

## Customize

Edit web/profile.js and web/content.js. Read web/README.txt for asset and motion settings. The downloadable web/Portfolio.zip is a separate static template and does not update automatically.

## Build and test

Use Node.js 24 and Bash. Run `npm run build` followed by `npm test`. No dependency installation is required. The build embeds web assets into dist/server/index.js. The hosted form requires a Cloudflare D1 binding named DB. The test uses an in-memory SQLite database.

## Privacy

The email field is blank in this public copy. Set email in web/profile.js to enable Contact. Any address entered there is visible to visitors. Set resume to a PDF filename or URL to show a download button. No production database records or deployment credentials are included.

## Vercel

Import the repository root on Vercel and use the settings in vercel.json. The build checks assets and renders public/ with HTML for the homepage and project notes, canonical links, JSON-LD, robots.txt and sitemap.xml. Run `node scripts/render.mjs` to regenerate. Update the origin in scripts/render.mjs if you change domains. No server credentials are required. The public copy hides the contact form when email is blank. The Cloudflare D1 worker is separate and does not run on this static deployment.
