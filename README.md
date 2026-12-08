# Michaux Metalworks

Vite + React + Tailwind site with the Content Studio admin at `/admin` (PHP API in `public/api/`).

## Deploy

1. `npm run build`
2. Upload the **contents** of `dist/` to the site folder on the server, overwriting existing files.
   **Never delete `uploads/` or `site-data/`** on the server: they hold everything edited in the admin.
3. First time only: create the password file **outside** the web root, at
   `<parent of site folder>/cms-config/<site folder name>.php`
   (e.g. site in `/home/user/michauxmetalworks.com` → `/home/user/cms-config/michauxmetalworks.com.php`):
   ```
   node tools/make-password-hash.mjs "your password (10+ characters)" michauxmetalworks.com.php
   ```
   (Give the file name as an argument; don't use `>` in PowerShell, which saves UTF-16 that PHP can't read.)
   Upload that file there. Never delete `cms-config/`.
4. Visit `/admin` and sign in.

Videos: MP4 (H.264), 1080p, under 150MB — compress long drone clips first. `.user.ini` raises PHP's upload limit to 150MB; if the host ignores it, raise `upload_max_filesize` / `post_max_size` in cPanel's PHP settings.

## What the admin edits

- **Text**: contact info (phone, email, Instagram), hero, services, mobile welding, projects, shop products, about page, gallery texts (`src/content/defaults.ts` holds the defaults; only changes are saved, in `site-data/content.json`).
- **Photos / videos** (`public/api/_slots.php`, kept in sync with `src/content/media.ts`):
  `about-profile` (one photo), `mobile-welding` (photos, reorderable), `custom-fabrication` and `gallery` (photos and videos, reorderable). Bundled photos can be hidden and reordered alongside uploads.
- SEO meta tags stay in code (`index.html`).

## Moving from the old admin (one time)

The old admin stored photos in `assets/uploaded/<category>/`, orders in `<category>-order.json` and projects in `projects.json`.
On the first visit after deploying, `api/get-site-data.php` **copies** that data into the new system
(`uploads/…`, `site-data/…`) so the site looks the same, then writes `site-data/.migrated-legacy` so it never runs again.
Nothing old is changed or deleted. To re-run it, delete that marker file (copies are not duplicated).

After checking the site and `/admin`, remove the old admin's PHP files from the server (the ones in `php stuff/`:
`get-website-images.php`, `get-gallery-images.php`, `create-project.php`, `update-project.php`, `delete-project.php`,
`list-projects.php`, upload/delete/order scripts, etc.). They allow any origin and do not require a login.
Keep `assets/uploaded/` until you are sure the migration is complete; it is only a backup after that.

## Development

```
npm install
npm run dev
```
The API needs PHP; `npm run dev` shows the defaults when it cannot reach it.
