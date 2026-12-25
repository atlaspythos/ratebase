# Deploying RateBase for $0 & Setting Up Passive Monetization

Everything in this folder is a zero-dependency static site (`index.html`, `styles.css`, `app.js`, `config.js`). No server, database, or build step is required.

## 1. Host It Free Forever ($0/mo)

### Option A: Cloudflare Pages (fastest, drag-and-drop)
1. Create a free account at [pages.cloudflare.com](https://pages.cloudflare.com/).
2. Choose **Upload assets** (Direct Upload) and drop this entire `ratebase/` folder.
3. You immediately get a live `https://your-site.pages.dev` URL with free SSL and global CDN.

### Option B: GitHub Pages
1. Create a public GitHub repository named `ratebase`.
2. Push or upload the files inside this `ratebase/` folder to the root of `main`.
3. Go to **Settings → Pages → Build and deployment → Deploy from a branch (`main` / `/ (root)`)**.
4. Your site goes live at `https://YOUR-USERNAME.github.io/ratebase/`.

## 2. Update Your Live URL for SEO
Replace `https://your-username.github.io/ratebase` in:
- `config.js` (`siteUrl`)
- `robots.txt` (`Sitemap:` line)
- `sitemap.xml` (`<loc>` line)

Then submit your `sitemap.xml` once inside **Google Search Console** and **Bing Webmaster Tools** (both free).

## 3. Turn On Monetization (All $0 Upfront)
Open `config.js` — no need to touch `app.js` or `index.html`:

- **Affiliate Links (best early revenue):** Sign up for free partner programs for invoicing/accounting/tax tools you genuinely recommend (e.g., FreshBooks, HoneyBook, Bonsai, Wave partners, business banking referrals). Replace the `url` entries inside `resources` and set `affiliate: true` (the app automatically adds `rel="sponsored"` and an `(affiliate)` disclosure label).
- **Digital Product Upsell:** Create a free-to-list **Freelance Proposal & Invoice Kit** (Notion/Docs/Sheets bundle) on Gumroad, Payhip, or Ko-fi ($0 upfront, fee only when sold). Set `digitalProduct.enabled = true` and paste your checkout URL in `config.js`.
- **Display Ads (later, once traffic grows):** Once you reach steady organic visitors, paste an approved ad network snippet (e.g., Google AdSense) into `index.html`.

## 4. Seed Initial Free Organic Traffic (Do Once, Then Let It Sit)
- Share the calculator once in helpful threads where freelancers ask *"how much should I charge?"*
- Post a short walkthrough graphic or PDF checklist on Pinterest/LinkedIn/Indie Hackers linking to the calculator.
- Optionally duplicate `index.html` into niche role pages later (e.g., `/video-editor-rate-calculator.html`, `/web-developer-rate-calculator.html`) with pre-filled defaults and dedicated `<title>` tags to capture long-tail search queries.
