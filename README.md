# SEAS 6505: Quantitative Methods in AI — Course Reader Website (Expanded Edition)

Static web edition of **SEAS 6505: Quantitative Methods in AI — Complete Course Reader (December 2026 Expanded Edition, Revision 14)** by Edward Ghafari (School of Engineering & Applied Science, The George Washington University).

Compiled directly from the single-file Expanded Edition LaTeX source (`src/latex/SEAS6505_Reader_Rev14_EXPANDED.tex`), producing a self-contained static website with:

- **14 Chapters + Appendices A–E** (16 HTML pages, 202 numbered sections, ~83,400 words)
- **14 Embedded Chapter Video Overviews** (YouTube playlist `PLZO4a0v1d2vE`) with collapsible players and TOC links
- **31 Interactive Python Google Colab Notebooks** (`notebooks/guided/` — 17 step-by-step Guided Walkthroughs; `notebooks/labs/` — 14 Practice Labs with `# TODO` exercises, `assert` checks, and review questions), with 1-click **Open in Colab**, individual `.ipynb` download, GitHub preview, a full homepage Labs Directory, and an auto-built **`SEAS6505_Student_Notebooks.zip`** bundle
- **56 End-of-Chapter Self-Check Exercises** (4 per chapter) + **42 Interactive Web Self-Check Quiz Questions** (3 per chapter with instant feedback, explanations, and saved local scores)
- **167 Shaded "In Plain English" Companion Boxes** (`\begin{plainbox}...\end{plainbox}`) and **360 Inline Plain-English Guides** (`\pe{...}`) paired with an interactive header mode switcher (**Standard** / **Highlight** / **Plain-English**)
- **1,927 Pre-Rendered KaTeX Math Expressions** (90 numbered display equations with one-click LaTeX copy, bundled KaTeX CSS & fonts for offline support)
- **48 Zoomable Figures** with interactive lightbox viewer & keyboard navigation (`←` / `→` / `Esc`)
- **Master Notation & Overloaded Symbols Guide** (on the homepage and Page 5 of the PDF) + downloadable **2-Page Exam Formula & Notation Cheat Sheet PDF** (`src/assets/SEAS6505_Formula_and_Notation_Sheet.pdf`)
- **191-Page Revision 14 PDF** (`src/assets/SEAS6505_Course_Reader_Dec_2026_Rev14_EXPANDED.pdf`) with 112 clickable Google Colab annotations and zero margin overflows
- **Instant Full-Text Search** (`⌘K` or `/`), dual navigation by **Chapter** or **8 Lectures**, local reading progress, bookmarks, Warm Paper Light / Midnight Dark themes, and typography controls

---

## Hosting Options

### Option 1: GitHub Pages (Automated)
This repository includes `.github/workflows/deploy.yml`:
- Live site: https://edghafari.github.io/seas6505-course-reader/
- Every push to `main` automatically builds `dist/` (including `SEAS6505_Student_Notebooks.zip`) and deploys to GitHub Pages.

### Option 2: Standalone Static Hosting
The compiled `dist/` directory uses relative paths everywhere (`./` and `../`) and requires **no server-side runtime**:
```bash
npm install
npm run build
```
Upload the contents of `dist/` to any static host or web directory.

---

## Updating Content from LaTeX
1. Edit `src/latex/SEAS6505_Reader_Rev14_EXPANDED.tex`, figures in `src/latex/fig/`, or student notebooks in `notebooks/`.
2. Run `npm run build` (takes ~1.5s, validates all KaTeX math, figure paths, notebook files, and cross-references, and regenerates `dist/assets/SEAS6505_Student_Notebooks.zip`).
3. Preview locally with `npm run serve` (serves `dist/` on `http://localhost:4173`).
