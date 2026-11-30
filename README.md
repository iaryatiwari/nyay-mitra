<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/4b793e7d-d32c-43d7-b064-29b8a14782a2

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Build and deploy

Install dependencies with `npm install`, then run `npm run build`. This builds the browser app in `dist/` and bundles the Express API server as `server.js`. Start the production server with `npm start`; set `NODE_ENV=production` and provide a `PORT` value if your host requires one.

Set `GEMINI_API_KEY` (or `NYAY_MITRA_GEMINI_KEY`), `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `ADMIN_SESSION_SECRET` in your hosting provider's secret settings. Production requires an admin password of at least 16 characters and a session secret. Do not commit real secrets to the repository. Firebase client configuration is separate and must be set up for the web app as well.
