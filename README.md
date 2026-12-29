# SEAS 6505: Quantitative Methods in AI — Course Reader Website (Expanded Edition)

Static web edition of **SEAS 6505: Quantitative Methods in AI — Complete Course Reader (December 2026 Expanded Edition, Revision 14)** by Edward Ghafari (School of Engineering & Applied Science, The George Washington University).

Compiled directly from the single-file Expanded Edition LaTeX source (`src/latex/SEAS6505_Reader_Rev14_EXPANDED.tex`), producing a self-contained static website with:

- **14 Chapters + Appendices A–E** (16 HTML pages, 183 numbered sections, ~73,600 words)
- **162 shaded "In Plain English" companion boxes** (`\begin{plainbox}...\end{plainbox}`) at the end of every section and Appendix B supplementary section, with structured `\pbhead` subheadings and collapse toggles
- **342 inline Plain-English explanations** (`\pe{...}`) paired with an interactive header mode switcher (**Standard** / **Highlight** / **Plain-English**)
- **1,485 pre-rendered KaTeX math expressions** (85 numbered display equations with one-click LaTeX copy, bundled KaTeX CSS & fonts for offline support)
- **48 zoomable figures** with interactive lightbox viewer & keyboard navigation (`←` / `→` / `Esc`)
- **Collapsible December 2026 Update** callout boxes & **10 Exercise** boxes
- **Instant full-text search** (`⌘K` or `/`) across all chapters, sections, Plain-English boxes, updates, and figures
- **Dual navigation** by **Chapter (1–14 + App.)** or **8 Lectures**, plus local reading progress, bookmarks, Warm Paper Light / Midnight Dark themes, typography controls, and downloadable Revision 14 PDF

---

## Hosting Options

### Option 1: GitHub Pages (Automated)
This repository includes `.github/workflows/deploy.yml`:
- Live site: https://edghafari.github.io/seas6505-course-reader/
- Every push to `main` automatically compiles `src/latex/SEAS6505_Reader_Rev14_EXPANDED.tex` into `dist/` and deploys to GitHub Pages.

### Option 2: Standalone Static Hosting
The compiled `dist/` directory uses relative paths everywhere (`./` and `../`) and requires **no server-side runtime**:
```bash
npm install
npm run build
```
Upload the contents of `dist/` (or extract `seas6505-course-reader-static.zip`) to any static host or web directory.

---

## Updating Content from LaTeX
1. Edit or replace `src/latex/SEAS6505_Reader_Rev14_EXPANDED.tex` or figures in `src/latex/fig/`.
2. Run `npm run build` (takes ~0.8s and validates all KaTeX math, figure paths, and cross-references).
3. Preview locally with `npm run serve` (serves `dist/` on `http://localhost:4173`).
