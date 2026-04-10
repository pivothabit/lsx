# The Locksmith Express — Hugo Site

Migrated from WordPress. Ready to deploy on **Cloudflare Pages**.

## Project Structure

```
locksmithexpress/
├── content/
│   ├── _index.md              # Homepage content (layout is in themes/)
│   ├── pages/                 # Service pages (8 pages)
│   │   ├── about.md
│   │   ├── locks.md
│   │   ├── safes.md
│   │   ├── access-control.md
│   │   ├── contact-us.md
│   │   ├── automotive-security.md
│   │   ├── commercial-security.md
│   │   └── residential-security.md
│   └── posts/                 # Blog posts (3 posts)
├── static/
│   ├── images/                # Put media images here (see download-media.sh)
│   └── _redirects             # Cloudflare redirects from old WP URLs
├── themes/locksmith/
│   ├── layouts/               # All HTML templates
│   └── static/
│       ├── css/style.css      # Full stylesheet
│       └── js/main.js         # Mobile nav + contact form
├── hugo.toml                  # Hugo configuration
├── wrangler.toml              # Cloudflare Pages config
└── download-media.sh          # Script to fetch images from your WP server
```

## Step 1 — Download Media Images

Before deploying, get your images:

```bash
chmod +x download-media.sh
./download-media.sh
```

If downloads fail (server blocking), log into AccuWebHosting cPanel:
- File Manager → `public_html/wp-content/uploads/`
- Select all → Compress → Download zip
- Unzip into `static/images/` preserving `YYYY/MM/` folders

## Step 2 — Set Up Contact Form

The contact page uses [Formspree](https://formspree.io) (free tier = 50 submissions/month).

1. Sign up at formspree.io
2. Create a new form → copy the form ID (looks like `xabcdefg`)
3. In `themes/locksmith/layouts/pages/single.html`, replace:
   ```
   https://formspree.io/f/YOUR_FORM_ID
   ```
   with your actual Formspree URL.

**Alternatives:** Cloudflare Pages native forms, Netlify Forms, or any other form service.

## Step 3 — Fix Google Maps Embed

In `themes/locksmith/layouts/pages/single.html`, find the `<iframe>` for the map and replace the `src` with a real Google Maps Embed API URL for `450 Central Avenue, Dubuque, IA 52001`. Get one at:
https://developers.google.com/maps/documentation/embed/get-started

## Step 4 — Test Locally

Install Hugo (v0.124+):
```bash
# macOS
brew install hugo

# Windows
winget install Hugo.Hugo
```

Run dev server:
```bash
cd locksmithexpress
hugo server -D
# Open http://localhost:1313
```

## Step 5 — Deploy to Cloudflare Pages

### Option A — Git + GitHub Actions (recommended)

1. Push this repo to GitHub
2. In [Cloudflare Dashboard](https://dash.cloudflare.com) → Pages → Create project → Connect to Git
3. Set build settings:
   - **Framework:** Hugo
   - **Build command:** `hugo --minify`
   - **Output directory:** `public`
4. Add these environment variables in Cloudflare Pages settings:
   - `HUGO_VERSION` = `0.124.0`
5. Connect your domain: Pages → Custom domains → `locksmithexpress.com`

### Option B — Direct Upload (no Git needed)

```bash
hugo --minify
npx wrangler pages deploy public --project-name=locksmithexpress
```

## Step 6 — Point DNS to Cloudflare

In your domain registrar, set nameservers to Cloudflare's (provided when you add your domain in Cloudflare Dashboard). Cloudflare will then handle DNS, SSL, and CDN automatically.

AccuWebHosting WordPress site can stay running during transition — just flip DNS when ready.

## Redirects

`static/_redirects` handles all legacy WordPress URL patterns so existing inbound links and bookmarks continue to work.

## Updating Content

Edit any `.md` file in `content/` — no WordPress, no PHP, no database. Push to Git and Cloudflare Pages rebuilds automatically in ~30 seconds.
