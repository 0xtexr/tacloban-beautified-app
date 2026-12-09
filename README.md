# Tacloban Beautified PWA

Responsive, installable Progressive Web App starter for Tacloban Beautified Aesthetic Clinic.

## Current prototype
- Mobile-first clinic landing page with pink/white branding
- Service overview and appointment request UI
- Clinic hours: 10:00 AM–6:00 PM
- 30-minute time slots; prototype capacity of 3 requests per slot
- Browser-local demo booking storage and staff preview
- PWA manifest, app icon, and offline shell service worker

## Important limitations
This is a **front-end prototype**, not a production booking system. Demo bookings are stored only in the visitor's browser and are not shared with the clinic or other clients. The staff preview has no authentication. Do not collect real client records or health information using this version.

Before accepting real bookings, connect a secure hosted database and authentication (for example Supabase), enforce capacity and booking conflicts in the database, implement role-based staff access, privacy notice and consent, backups, and test the system. Never expose a database service-role key in browser code.

## Deploy with GitHub Pages
1. Open repository **Settings → Pages**.
2. Under Build and deployment, choose **Deploy from a branch**.
3. Select branch **main** and folder **/(root)**, then Save.
4. Wait for GitHub Pages to publish. The site URL will be shown in Settings → Pages.

## Install
Visit the published HTTPS URL on Android Chrome or iPhone Safari. Use the browser's **Install app** or **Add to Home Screen** option. PWA installation support and prompts vary by browser and device.

## Local preview
Run `python -m http.server 8000` in this folder and open `http://localhost:8000`.
