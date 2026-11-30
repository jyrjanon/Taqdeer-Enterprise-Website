# Taqdeer Enterprise — website

Plain HTML, CSS and JavaScript (no build step). Products and contact details are managed from the admin panel (Firebase login + database).

## Files
- `index.html` — public website · `admin.html` — admin panel (`yoursite.com/admin.html`, not linked from the public site)
- `css/styles.css`, `css/admin.css` — styling
- `js/firebase-config.js` — **your Firebase project settings (paste once)**
- `js/config.js` — default contact details (used until you save them in the admin panel)
- `js/data.js` (Firebase + validation) · `js/site.js` (public page) · `js/admin.js` (admin) · `js/img-fallback.js` (broken-image handling)
- `firestore.rules` — database security rules (paste into Firebase console)
- `_headers` — security headers (Cloudflare Pages / Netlify) · `robots.txt`, `sitemap.xml` — search engines
- `assets/` — logo, favicons, `og-image.jpg` (link preview). Put real photos in `assets/img/`:
  `hero-main.jpg`, `hero-inset.jpg`, `about.jpg`, `cat-chicken.jpg`, `cat-mutton.jpg`, `cat-fish.jpg`, `cat-eggs.jpg`

## Firebase setup (one time, free Spark plan)
1. https://console.firebase.google.com → **Create a project** (Analytics off).
2. **Authentication** → Get started → **Email/Password** → enable → Save.
3. Authentication → **Users** → **Add user** (your admin email + a strong, unique password).
4. **Firestore Database** → Create database → **asia-south1 (Mumbai)** → **production mode**.
5. Firestore → **Rules** tab → paste everything from `firestore.rules`, change `YOUR_ADMIN_EMAIL@example.com` to your admin email → **Publish**.
6. Project settings (gear) → **Your apps** → **</>** Web → register → copy the config into `js/firebase-config.js`.
7. Open `admin.html`, log in, click **Add the 6 starter products** (or add your own).

## Security checklist (do these once)
**In Firebase / Google Cloud**
- [ ] Authentication → Settings → **User actions** → turn **OFF** "Enable create (sign-up)". Nobody else can then create accounts.
- [ ] Authentication → Settings → turn **ON** "Email enumeration protection".
- [ ] Authentication → Settings → **Authorized domains**: keep only `taqdeershipsupply.com`, `www.taqdeershipsupply.com` (and `localhost` while testing).
- [ ] Google Cloud Console → **APIs & Services → Credentials** → open the "Browser key" → Application restrictions → **Websites (HTTP referrers)** → add `https://www.taqdeershipsupply.com/*`, `https://taqdeershipsupply.com/*` (and `http://localhost:*/*` for testing) → Save.
- [ ] Use a long unique password for the admin login, and turn on 2-step verification on the Google account that owns the Firebase project.

**On GitHub / hosting**
- [ ] Deploy through GitHub → Cloudflare Pages (or Netlify), not by uploading the whole folder. Never upload the `.git` folder to a web host: it can be downloaded by anyone and contains your git settings and history.
- [ ] Commits show your author email. To hide your personal email in future commits use GitHub's no-reply address: GitHub → Settings → Emails → "Keep my email addresses private", then run
  `git config user.email "ID+username@users.noreply.github.com"` (shown on that page). Old commits keep the old email.
- [ ] Never put passwords, private keys or service-account files in this folder. The Firebase config values are public by design; the rules + login protect the data.
- [ ] After deploying, test at https://securityheaders.com and confirm admin login still works.

## What is protected (and how)
- Only the admin email can add, change or delete data (Firestore rules). The rules also reject wrong field types and oversized data.
- Everything shown on pages is HTML-escaped; images must be `https://`, `assets/…` or an embedded photo (no `javascript:` links).
- A Content-Security-Policy limits which scripts, fonts, images and frames can load; no inline scripts or inline event handlers are used.
- Admin: login required, logs out when the tab closes and after 30 minutes idle, blocks being shown inside another site (clickjacking), is `noindex`, and the password-reset message never reveals whether an email exists.
- The Google Map iframe is sandboxed and sends only the site name (not full URLs) to Google.
- The admin email is not stored anywhere in the website code — it exists only inside your private Firestore rules.

## Notes
- Photos chosen in the admin panel are resized in the browser and stored inside the product record (no paid Firebase Storage needed).
- If Firebase is not configured or unreachable, the public site shows the 6 starter products so it never looks empty.
- Not possible to fully hide: products, contact details and the Firebase config are public on purpose (visitors must see them).
- The Firebase scripts are loaded from Google's CDN at a fixed version (10.12.2) over HTTPS. Adding integrity hashes (SRI) needs internet access to compute them, so it is not included.
- Delete the old `products-template.csv` if it is still in your folder.
