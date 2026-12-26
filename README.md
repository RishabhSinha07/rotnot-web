# RotNot Public Web Frontend

100% static, **zero-credential, zero-backend** frontend for RotNot.
Streams synced 9:16 Manim research-paper Shorts directly from YouTube and stores each visitor's mastery progress locally in browser `localStorage`.

## Deploy to Vercel (via GitHub)
1. Push this folder (or the whole RotNot repo) to GitHub.
2. In **Vercel → Add New Project**, import your GitHub repo.
3. Set **Root Directory** to `site` (if using the monorepo) and **Framework Preset** to `Other` (no build command needed).
4. Click **Deploy** — zero environment variables or API keys required.

## Updating Content from Your Laptop
Whenever you generate & upload new Shorts to playlist `PLDIwsiFZv4ro`:
```bash
uv run rotnot sync-youtube
uv run rotnot build-site
git add data/ site/ && git commit -m "Add new paper reels" && git push
```
Vercel automatically redeploys the updated `site/data/catalog.json` in seconds.
