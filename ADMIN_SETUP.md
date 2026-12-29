# Administrator panel deployment setup

The administrator panel is designed for this static Vercel site. The public site stays static; Vercel Routing Middleware protects the private admin routes, Vercel Functions handle authentication and publishing, and a **private Vercel Blob store** holds the news database. Drafts are not written to this public GitHub repository.

## 1. Create private storage

1. Open the Kpakayema project in Vercel.
2. Open **Storage** → **Create Storage** → **Blob**.
3. Choose **Private** access (not Public).
4. Connect the store to this Vercel project and the Production environment.
5. The connected project receives the Vercel Blob OIDC environment values automatically.

The code uses the private Blob object `site-data/news.json`. Do not change the store to public.

## 2. Add administrator environment variables

In **Vercel → Project → Settings → Environment Variables**, add these for **Production**:

| Variable | Value |
|---|---|
| `ADMIN_USERNAME` | A unique administrator username |
| `ADMIN_PASSWORD` | A long, unique password (at least 16 characters) |
| `SESSION_SECRET` | A random secret with at least 32 characters |

To generate a strong session secret in Windows PowerShell:

```powershell
[Convert]::ToBase64String([Security.Cryptography.RandomNumberGenerator]::GetBytes(48))
```

Do not put these values in GitHub, HTML, JavaScript, or a public file. Do not send the password or session secret in chat.

## 3. Deploy

After the private Blob store is connected and the three environment variables are saved, redeploy the Production deployment from the `main` branch. Environment-variable changes require a new deployment.

## 4. Open the administrator panel

Visit:

- Login: `https://kpakayemaventuresltd.org/admin/login`
- Dashboard: `https://kpakayemaventuresltd.org/admin/dashboard`

There is deliberately no admin link in the public navigation. Requests to protected admin routes without a valid signed session return 404. Sessions are HttpOnly, Secure, SameSite=Strict and expire after eight hours.

## 5. Enable login rate limiting

In Vercel Firewall, add a rate-limit rule for `/api/admin/login` to slow repeated password guessing. Keep the rule active for Production.

## Current panel features

- Create, edit, publish and delete company updates.
- Save unpublished drafts privately.
- Categorise Company News, Projects, Events, Partnerships and Announcements.
- Add a short summary, article text and an optional HTTPS image URL.
- Published articles appear on the public News & Updates page.
- Event entries use the Event category.

The current editor accepts a public HTTPS image URL; direct image-file uploads are not included in this first release.
