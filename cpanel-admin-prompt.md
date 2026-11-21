# Prompt: Build a cPanel-backed admin panel (Michaux Metalworks pattern)

Paste everything below into the coding agent working in the target repo.

---

I want this site to use the same content-management setup as another client site of mine. It's a static React/Vite SPA hosted on **cPanel shared hosting** (Apache + PHP). There is **no database and no Node backend**. The admin panel is a React page that calls small **PHP scripts sitting in `public_html`**, and those scripts read and write **folders of images and JSON files on disk**. Copy this architecture for this repo, adapting the categories to this site's content.

## Architecture

```
Browser (React SPA)
  ├─ public pages ──GET──> /get-website-images.php ──> scans folders + JSON ──> one JSON payload
  └─ /admin page ───────> /list-images.php, /upload-images.php, /delete-image.php,
                          /reorder-gallery.php, /create|update|delete-project.php, /list-projects.php
                                     │
                                     ▼
public_html/
  index.html, assets/…              (Vite build output, i.e. the contents of dist/)
  *.php                             (endpoints, kept in the repo under "php stuff/" and uploaded by hand)
  projects.json                     (project metadata, written by PHP)
  {category}-order.json             (custom image order per category, written by PHP)
  assets/uploaded/{category}/       (uploaded images, one folder per category)
  assets/uploaded/project-{id}/     (images for each project)
```

Key ideas:
- **The filesystem is the database.** A category is a folder name. To add an image, put a file in the folder. To delete one, unlink the file. To list images, `scandir` the folder and keep only files where `getimagesize()` succeeds.
- **Ordering is a sidecar JSON file.** `{category}-order.json` = `{ "order": ["uploaded_<filename>", ...], "category": "...", "lastUpdated": "..." }`. When reading, put ordered IDs first, then append any files not in the list. With no order file, default to newest first by `filemtime`.
- **Structured data is a JSON file.** `projects.json` is an array of `{ id, title, instagramLink, createdAt, updatedAt }`. Each project's images live in `assets/uploaded/project-{id}/`. Creating a project calls `uniqid('project_', true)` and runs `mkdir`. Deleting it removes the entry and runs `rmdir` on the folder recursively.
- **Image IDs** are `"uploaded_" + filename` (or `"static_" + filename` for bundled images that can't be deleted).
- **Every endpoint uses the same shape:** set the JSON + CORS headers, exit early on `OPTIONS`, return 405 on the wrong method, wrap the body in `try/catch`, and respond with `{ success: true, ... }` or `{ success: false, error }` plus HTTP 500.
- **The PHP builds URLs** from `$_SERVER['HTTPS']` + `HTTP_HOST` + the web path, and returns both `url` (absolute) and `path` (`/assets/uploaded/...`). The frontend sends `path` back for deletes.

## Endpoints to implement

| Endpoint | Method | Input | Output |
|---|---|---|---|
| `list-images.php` | GET | `?category=` | `{ success, images: ServerImage[], hasCustomOrder }` with ordering applied |
| `upload-images.php` | POST multipart | `category` + files `image0..N` | Saves to `assets/uploaded/{category}/` as `time()_uniqid()_sanitizedname.ext` and returns `{ success, images, count, errors? }` |
| `delete-image.php` | POST JSON | `{ path }` | The path must start with `/assets/uploaded/`. The file is unlinked |
| `reorder-gallery.php` | POST JSON | `{ imageOrder: string[], category }` | Writes `{category}-order.json` |
| `list-projects.php` | GET | none | Projects with their image arrays, newest first |
| `create-project.php` / `update-project.php` / `delete-project.php` | POST JSON | `{ title, instagramLink }` / `{ id, title, instagramLink }` / `{ id }` | Edits `projects.json` and the project folder |
| `get-website-images.php` | GET | `?t=<timestamp>` (cache-bust) | **One aggregated payload for the public site**, keyed by section. Single-image slots return the first image or a **static fallback path**, and lists return ordered URL arrays |

`ServerImage` = `{ id, name, url, path, size, type, width, height, category, source: 'uploaded'|'static', canDelete, lastModified }`.

## Frontend pieces

1. **`useWebsiteImages()` hook**: fetches `/get-website-images.php?t=${Date.now()}` once and exposes `{ images, loading, error }`. If the fetch fails, it falls back to a **hard-coded object of bundled `/assets/...` paths** so the site never renders blank (for example on the local Vite dev server, where PHP doesn't run).
2. **`/admin` route** (`AdminPage.tsx`) with tabs:
   - **Image Manager**: a category `<select>` (values are folder names), a drag-and-drop upload zone (`FormData`, files appended as `image${i}`, plus `category`), and a grid of images with copy-URL and delete buttons.
   - **Gallery Manager**: a masonry grid. Click one image, click another, and they swap. The new order saves right away through `reorder-gallery.php`. Static images are shown greyed out and can't be moved.
   - **Projects**: create, edit and delete projects, with a separate upload drop zone on each project card (category `project-{id}`).
   - After every change, reload the list from the server. Don't patch state optimistically, except for reorder.
3. Public pages read only from `useWebsiteImages()`. They never call the admin endpoints.

## Deployment model

- Run `npm run build`, then upload the **contents of `dist/`** to `public_html`. The PHP files live in the repo under `php stuff/` and are uploaded to the `public_html` root next to `index.html`. They could also go in `public/` so Vite copies them, but **don't** do that if it would overwrite server-side data.
- **Don't delete `assets/uploaded/`, `projects.json` or `*-order.json` when redeploying.** That is live client data, and it exists only on the server. Use an upload or zip-extract that overwrites files without wiping the folder.
- You need an `.htaccess` SPA rewrite that sends everything to `index.html` **except real files**, so the `.php` files and uploaded images are still served directly.
- Folders are created with `mkdir(..., 0755, true)`, so `public_html/assets` must be writable by the PHP user. cPanel's default setup allows this.
- The admin panel can't work under `vite dev`, because nothing serves the PHP. Test it on the live or staging domain, or add a Vite `server.proxy` that sends `*.php` to the live site.

## Fix these while porting (the original has them, don't copy them)

1. **Auth is client-side only.** The original compares the password to a constant in the React bundle, so anyone can read it in the JS, and the PHP endpoints don't check anything. Put a real check on the server: a shared `auth.php` that every write endpoint `require`s. It should check a session (set by a `login.php` that compares against a hash stored **outside `public_html`** or in an env/config file) or check a bearer token. Read-only endpoints for the public site can stay open.
2. **Path traversal through `category`.** `upload-images.php`, `list-images.php` and `reorder-gallery.php` put `category` straight into filesystem paths. Use an allow-list of category names, plus `^project-[A-Za-z0-9_.]+$` for projects.
3. **`delete-image.php`** only checks the path prefix, so `/assets/uploaded/../../index.html` would get through. Run `realpath()` on it and confirm the result is still inside `realpath(__DIR__.'/assets/uploaded')`.
4. **Upload validation** trusts the browser-supplied MIME type. Check the real type with `getimagesize()` or `finfo`, and allow only an approved list of extensions. **Never** let a `.php` file through.
5. Set `Access-Control-Allow-Origin` to the site's own origin, not `*`.
6. Drop the `debug` blocks from responses, since they leak absolute server paths.
7. Writing `projects.json` is a read-modify-write, so use `flock` or write to a temp file and rename it, which keeps two quick saves from corrupting the file.

## What I need from you in this repo

1. Find every image and content slot on this site that the client should be able to change, and propose a category list (folder names plus labels, and whether each is single-image, an ordered list, or a project-style collection).
2. Write the PHP endpoints in a `php stuff/` folder, following the pattern above with the fixes applied.
3. Add the `useWebsiteImages` hook with static fallbacks, and wire it into the pages.
4. Build the `/admin` route.
5. Add or update `.htaccess` and write short deploy notes in the README, including the warning about not wiping server data.
