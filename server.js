// Entry point for cPanel's "Setup Node.js App" (Phusion Passenger).
//
// Passenger starts this file and supplies the port to listen on. It is only
// used in production on the hosting account — local development still uses
// `npm run dev`, and `npm start` still works anywhere.
//
// Run `npm run build` on the server before (re)starting the application.

const http = require("http");
const next = require("next");

const port = Number(process.env.PORT) || 3000;
const hostname = process.env.HOSTNAME || "0.0.0.0";

const app = next({ dev: false, dir: __dirname });
const handle = app.getRequestHandler();

// Keep one canonical hostname, so the bare domain never serves a duplicate of
// the www site. Only the exact bare domain is redirected; any other host
// (localhost, a staging address) is served normally.
const canonicalHost = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_SITE_URL || "").host;
  } catch {
    return "";
  }
})();
const bareHost = canonicalHost.replace(/^www\./, "");

function redirectToCanonical(req, res) {
  if (!canonicalHost || bareHost === canonicalHost) return false;
  const host = (req.headers["x-forwarded-host"] || req.headers.host || "").split(":")[0];
  if (host.toLowerCase() !== bareHost.toLowerCase()) return false;
  res.writeHead(301, { Location: `https://${canonicalHost}${req.url}` });
  res.end();
  return true;
}

app
  .prepare()
  .then(() => {
    http
      .createServer((req, res) => {
        if (redirectToCanonical(req, res)) return;
        handle(req, res).catch((err) => {
          console.error("[server] request failed", err);
          res.statusCode = 500;
          res.end("Internal Server Error");
        });
      })
      .listen(port, hostname, () => {
        console.log(`[server] ready on ${hostname}:${port}`);
      });
  })
  .catch((err) => {
    console.error("[server] failed to start", err);
    process.exit(1);
  });
