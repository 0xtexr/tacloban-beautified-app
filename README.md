# Tacloban Beautified Clinic Management System

A mobile-friendly staff application for Tacloban Beautified Aesthetic Clinic, backed by Supabase Auth, Postgres Row Level Security, Realtime, and private Storage.

## Live application

The clinic interface is hosted as a static website through GitHub Pages. The old Supabase `clinic-app` URL now redirects browsers to this site:

`https://0xtexr.github.io/tacloban-beautified-app/`

Supabase Edge Functions rewrite HTML responses to plain text, so the old `clinic-app` function now redirects to GitHub Pages instead of serving the interface.

## Clinic defaults

- Timezone: `Asia/Manila`
- Clinic hours: 10:00 AM–6:00 PM
- Appointment start interval: 30 minutes
- Default simultaneous clinic capacity: 3 clients
- Appointment duration and buffer: configured per service
- Staff scheduling: weekly shift per weekday, with break windows
- Time-off and clinic/staff/room schedule blocks
- Private before/after/healed clinical photo records

The database enforces appointment duration, clinic opening hours, the 30-minute start grid, artist qualifications, staff shifts and breaks, time off, treatment room conflicts, and maximum simultaneous clinic capacity inside a serialized database trigger. The UI availability preview is advisory; the database is authoritative when saving.

## Deployment

The `.github/workflows/deploy-pages.yml` workflow publishes the root `index.html` to GitHub Pages whenever `main` changes.

One-time repository setup: open **Settings → Pages** and choose **GitHub Actions** under Build and deployment. Then the workflow deploys the site. It uses the Supabase publishable key in browser code only; all private operations remain protected by Auth and database RLS.

The `invite-staff` Edge Function performs privileged Auth invitations and is authorized by verifying the caller's session and owner/manager role before using the server secret. Staff invitation emails redirect to the GitHub Pages website.

Never add a Supabase secret/service-role key to browser code or commit secrets to GitHub.

## One-time Supabase Auth URL configuration

In Supabase Dashboard → Authentication → URL Configuration:

- Set **Site URL** to `https://0xtexr.github.io/tacloban-beautified-app/`
- Add `https://0xtexr.github.io/tacloban-beautified-app/` under **Additional Redirect URLs**

This is required for staff invitation acceptance and password recovery to return to the website. The owner sign-in code can be verified directly in the app.

## First owner login

Use the clinic mailbox `taclobanbeautified@gmail.com` with **First-time owner? Send setup code** on the sign-in screen. Enter the emailed one-time code. The database signup trigger assigns the owner role only to this allow-listed mailbox when no active owner exists.

## Staff setup

1. Sign in as owner.
2. Invite staff from Staff Management. They receive an email invitation.
3. The staff member accepts the invitation email and returns to the app.
4. Add their weekly working hours for each day they work.
5. Add service qualifications for each artist.
6. Add clinic services and durations/prices.
7. Optionally add treatment rooms and adjust booking capacity.
8. Only then start creating real appointments.

## Privacy and security

The public website serves the static application shell only. Client details, bookings, notes, consent records, photo metadata, and image files are not public. All public-schema tables have RLS enabled. Treatment images use a non-public Storage bucket. Staff roles are stored in `public.profiles`, not user-editable Auth metadata. Use individual staff logins and do not share passwords.

This starter is not a substitute for a privacy impact assessment, approved clinic privacy notice, written consent forms, retention schedule, and operational security review under applicable Philippine privacy requirements. Do not enter real health information until the clinic has approved those documents and access roles.
