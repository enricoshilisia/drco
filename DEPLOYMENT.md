# Going live on Truehost cPanel

Target: **https://www.drcokenyaririadvocatesllp.africa**

The site is a Next.js application, so it runs as a Node.js app on your hosting (cPanel → **Setup Node.js App**). It is not uploaded into `public_html` as plain files — Passenger, the server built into cPanel, runs the app and serves it on your domain.

Work through the steps in order. Where a value depends on your account, it is written like `USER` (your cPanel username).

---

## 1. Point the domain at the hosting

- **Domain registered with Truehost:** nothing to do; it should already resolve to the hosting account.
- **Registered elsewhere:** at that registrar, set the nameservers to the ones in your Truehost welcome email (usually `ns1.truehost.cloud` / `ns2.truehost.cloud`).

Allow up to a few hours for the change to take effect. Check progress by searching your domain on dnschecker.org.

In cPanel → **Domains**, confirm both `drcokenyaririadvocatesllp.africa` and `www.drcokenyaririadvocatesllp.africa` are listed.

---

## 2. Put the code on the server

The application lives **outside** `public_html`, in its own folder, for example `/home/USER/drco`.

**Option A — Git (recommended; makes future updates one command)**

cPanel → **Terminal** (or SSH):

```bash
cd ~
git clone https://github.com/enricoshilisia/drco.git drco
```

**Option B — Upload a zip**

Download the repository as a zip from GitHub, then in cPanel → **File Manager**, upload it to `/home/USER/`, and extract it into a folder named `drco`. Do not include `node_modules` or `.next` if you zip it yourself.

---

## 3. Create the Node.js application

cPanel → **Software** → **Setup Node.js App** → **Create Application**:

| Field | Value |
|---|---|
| Node.js version | **20.x or 22.x** — must be 20.9 or newer |
| Application mode | Production |
| Application root | `drco` |
| Application URL | `www.drcokenyaririadvocatesllp.africa` |
| Application startup file | `server.js` |

Click **Create**. The app will not work yet — it still needs its settings and a build.

---

## 4. Add the environment variables

Still in the Node.js app screen, add each of these under **Environment variables**:

| Variable | Value |
|---|---|
| `NODE_ENV` | `production` |
| `NEXT_PUBLIC_SITE_URL` | `https://www.drcokenyaririadvocatesllp.africa` |
| `MS_TENANT_ID` | from the Azure app registration |
| `MS_CLIENT_ID` | from the Azure app registration |
| `MS_CLIENT_SECRET` | from the Azure app registration |
| `MS_SENDER_MAILBOX` | `info@drcokenyaririadvocatesllp.africa` |
| `INQUIRY_INBOX` | `kenyariri@drcokenyaririadvocatesllp.africa` |

Optional: `INQUIRY_ROUTES` (per-practice routing) and `NEWSLETTER_INBOX`. See `README.md` for the Microsoft 365 setup that produces the `MS_*` values.

Until the `MS_*` values are present the website still works, but enquiry emails are only written to the log instead of being sent.

---

## 5. Install and build

In the Node.js app screen, copy the command shown under **"Enter to the virtual environment"**. It looks like:

```bash
source /home/USER/nodevenv/drco/20/bin/activate && cd /home/USER/drco
```

Run it in cPanel → **Terminal**, then:

```bash
npm install
npm run build
```

The build takes a few minutes. Then press **Restart** in the Node.js app screen.

> If the build stops with an out-of-memory error, your plan's memory limit is too low. Run `npm run build` on your own computer, then upload the resulting `.next` folder to `/home/USER/drco/.next`, and restart the app.

---

## 6. Turn on HTTPS

1. cPanel → **SSL/TLS Status** → tick the domain and `www` → **Run AutoSSL**. Wait for the padlock to show as issued.
2. cPanel → **Domains** → switch **Force HTTPS Redirect** on.

The application itself also redirects `drcokenyaririadvocatesllp.africa` to `www.drcokenyaririadvocatesllp.africa`, so there is one canonical address for search engines.

---

## 7. Point email at Microsoft 365, not cPanel

**Do this, or email to the firm will be swallowed by the hosting server instead of reaching Microsoft 365.**

1. cPanel → **Email Routing** → select the domain → **Remote Mail Exchanger**.
2. cPanel → **Zone Editor** → add the records exactly as given in your Microsoft 365 admin centre (Settings → Domains → your domain). They are typically:

| Type | Name | Value | Priority |
|---|---|---|---|
| MX | `@` | `drcokenyaririadvocatesllp-africa.mail.protection.outlook.com` | 0 |
| TXT | `@` | `v=spf1 include:spf.protection.outlook.com -all` | — |
| CNAME | `autodiscover` | `autodiscover.outlook.com` | — |
| CNAME | `selector1._domainkey` | given by Microsoft | — |
| CNAME | `selector2._domainkey` | given by Microsoft | — |
| TXT | `_dmarc` | `v=DMARC1; p=none; rua=mailto:legal@drcokenyaririadvocatesllp.africa` | — |

3. Delete any MX record pointing at the Truehost mail server.

Use the exact values Microsoft shows you — the MX hostname is unique to your tenant.

---

## 8. Check it works

- Open https://www.drcokenyaririadvocatesllp.africa — the padlock should be present.
- Visit http://drcokenyaririadvocatesllp.africa — it should jump to the www address.
- Send a test enquiry from the contact form. Confirm the firm's notification arrives and the sender gets the acknowledgment with a reference number.
- Check https://www.drcokenyaririadvocatesllp.africa/sitemap.xml loads.

---

## 9. After launch, for search engines

1. **Google Search Console** → add the property → verify (either the DNS record method, or paste the verification code into the `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` environment variable and restart) → submit `https://www.drcokenyaririadvocatesllp.africa/sitemap.xml`.
2. **Google Business Profile** → create or claim the listing with the exact firm name, the Sandalwood Garden address and the office phone number. This matters more than anything else for "lawyer near me" searches in Nairobi.
3. **Bing Webmaster Tools** → import from Google Search Console.

---

## Updating the site later

```bash
source /home/USER/nodevenv/drco/20/bin/activate && cd /home/USER/drco
git pull
npm install
npm run build
```

Then press **Restart** in the Node.js app screen.

---

## If something goes wrong

| Symptom | Cause and fix |
|---|---|
| "We're sorry, but something went wrong" | The app failed to start. Open the Node.js app screen and read the log, or run `npm run build` again in the terminal. |
| Pages load but have no styling | The build is missing or stale. Run `npm run build`, then Restart. |
| Enquiry form reports an error | The `MS_*` variables are missing or wrong, or admin consent was not granted on the Azure app registration. |
| Enquiry emails never arrive | Check the mailbox exists, then confirm `Mail.Send` has admin consent, and that step 7 was completed. |
| Images do not appear | `sharp` failed to install. In the terminal run `npm install sharp`, then Restart. |
| The site is slow on first visit | Normal after a restart; the first request wakes the application. |
