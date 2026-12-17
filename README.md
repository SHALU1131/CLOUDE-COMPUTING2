# MBU Cloud Computing Learning Portal

## Files
Replace your `index.html`, `app.js` and `style.css`, and add `portal.js` beside them. `book.js` is no longer loaded. Keep your logo at `assets/logo.png`.

## Run locally
`python -m http.server 5500`, then open http://localhost:5500

## Deploy on GitHub Pages
Push the files and `assets/` to a repository, then Settings > Pages > Deploy from a branch > main > /(root).

## Storage
- PDFs, class notes, hackathons, projects and their images: IndexedDB.
- Theme, profile photo, experiments, module details, career text: LocalStorage.
- This is **this browser on this device only**, not cloud storage. Clearing site data deletes it, and visitors to the deployed site do not see your uploads. Keep your original files.
- Data is tied to the site address, so uploads made on localhost do not appear on GitHub Pages.

## Cloud backend (not included)
For permanent or shared storage, use Supabase Storage plus tables, with sign-in and Row Level Security. Replace `openDB`, `put` and `del` in `portal.js`. Only the public anon key belongs in frontend code, never the service-role key.
