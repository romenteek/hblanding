# hblanding
HB ROMAN

## Form setup

The site is fully static. The form sends direct POST requests to a deployed
Google Apps Script Web App URL.

Set the URL in [script.js](C:/Users/romen/Documents/Codex/2026-05-13/create-a-modern-stylish-responsive-landing/script.js):

```js
// Replace with your deployed Google Apps Script Web App URL
const GOOGLE_SCRIPT_URL = "PASTE_GOOGLE_SCRIPT_URL_HERE";
```

The request uses `Content-Type: text/plain;charset=utf-8` so it stays a simple
CORS-safe request for Google Apps Script and works on regular FTP hosting
without Node.js or server-side APIs.
