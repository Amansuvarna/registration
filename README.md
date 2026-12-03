# Esports Arena – Tournament Registration

Online esports registration form built with HTML, CSS, JavaScript, jQuery and PHP.
BGMI is the featured event; Free Fire, Valorant and COD Mobile are also available.

## Features
- Event picker with BGMI highlighted
- BGMI squad entry: 4 players + optional substitute (in-game name and 9–11 digit Character ID)
- Client-side validation (jQuery) and server-side validation (PHP), including duplicate ID checks
- Clear feedback on submit: error summary and toast on problems, "You're Registered!" pop-up on success
- Formatted registration pass with a reference number, printable from the browser

## Files
| File | Purpose |
|------|---------|
| `index.html` | Page markup |
| `style.css` | Ivory and orange light theme |
| `script.js` | jQuery validation, AJAX submit, result rendering |
| `process.php` | Server-side validation and JSON response |
| `Dockerfile` | PHP 8.2 + Apache image for cloud hosting |

## Run locally
You can also just double-click `index.html`. Without a PHP server the form still works in an offline mode that shows the pass in the browser but does not send anything anywhere. Use one of the options below for the real PHP checks.

Requires PHP 8+.

```bash
php -S localhost:8000
```

Open http://localhost:8000

## Deploy on Render (free tier)
1. Push this repo to GitHub.
2. On https://render.com choose **New → Web Service** and connect the repo.
3. Set **Runtime** to **Docker** and deploy.
4. Render gives you a public `https://<name>.onrender.com` URL.

The same Dockerfile works on Railway and Fly.io.

## Customise
- Prize pool and entry fee: edit the BGMI card in `index.html`.
- Your own logo: save it as `assets/logo.png` and it appears in the header automatically.
- Colours and fonts: edit the variables at the top of `style.css`.

## Notes
Submissions are validated and displayed but not stored. Add a database or email step in `process.php` if you need to keep registrations.
