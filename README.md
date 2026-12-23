# SEAS 6505: Quantitative Methods in AI — Course Reader Website

Static web edition of **SEAS 6505: Quantitative Methods in AI — Complete Course Reader (December 2026 Expanded Edition, Revision 14)** by Edward Ghafari (School of Engineering & Applied Science, The George Washington University).

Compiled directly from the Revision 14 LaTeX source (`src/latex/`), producing a self-contained static website with:

- **14 Chapters + Appendices A–E** (16 HTML pages, 182 numbered sections)
- **1,251 pre-rendered KaTeX math expressions** (85 numbered display equations with one-click LaTeX copy, bundled KaTeX CSS & fonts for offline support)
- **342 Plain-English (`\pe{...}`) explanations** with an interactive header mode switcher (**Standard** / **Highlight** / **Plain-English Focus**)
- **48 zoomable figures** with interactive lightbox viewer & keyboard navigation (`←` / `→` / `Esc`)
- **44 collapsible December 2026 Update** callout boxes & **10 Exercise** boxes
- **Instant full-text search** (`⌘K` or `/`) across all chapters, sections, updates, and figures
- **Dual navigation** by **Chapter (1–14 + App.)** or **8 Lectures**, plus local reading progress, bookmarks, light/dark themes, typography controls, and downloadable Rev. 14 PDF

---

## Hosting Options

### Option 1: GitHub Pages (Automated)
This repository includes `.github/workflows/deploy.yml`:
1. Push this repository to GitHub (default branch `main`).
2. In GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Every push to `main` automatically compiles `src/latex/*.tex` into `dist/` and deploys to `https://<username>.github.io/<repo>/`.

### Option 2: Standalone Static Hosting (Netlify, Vercel, S3, Cloudflare Pages, GW Webspace, Nginx/Apache)
The compiled `dist/` directory uses relative paths everywhere (`./` and `../`) and requires **no server-side runtime**:
```bash
npm install
npm run build
```
Upload the contents of `dist/` (or extract `seas6505-course-reader-static.zip`) to any static host or web directory.

---

## Updating Content from LaTeX
1. Edit or replace any chapter file in `src/latex/` (`ch01.tex`–`ch14.tex`, `app.tex`) or figures in `src/latex/fig/`.
2. Run `npm run build` (takes ~0.6s and validates all KaTeX math, figure paths, and cross-references).
3. Preview locally with `npm run serve` (serves `dist/` on `http://localhost:4173`).
