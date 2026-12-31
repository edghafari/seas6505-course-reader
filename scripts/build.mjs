import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { parseChapterTex, splitSingleFileTex, escapeHtml } from './latex-parser.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SRC_LATEX = path.join(ROOT, 'src', 'latex');
const DIST = path.join(ROOT, 'dist');

const LECTURES = [
  {
    num: 1,
    chapters: ['ch01', 'ch02'],
    label: 'Ch. 1–2',
    desc: 'Foundations of AI Engineering, Agent Principles, Data Challenges, Probability Distributions & LLM Evaluation.',
  },
  {
    num: 2,
    chapters: ['ch03'],
    label: 'Ch. 3',
    desc: 'Fitting Functions to Data, Conditioning, GPU Roofline, Double Descent, Matrix-Aware Optimizers & Calibration.',
  },
  {
    num: 3,
    chapters: ['ch04', 'ch05'],
    label: 'Ch. 4–5',
    desc: 'Neural Optimization, Backpropagation, Sparse MoE, Convolutions, Vision Transformers & State Space Models.',
  },
  {
    num: 4,
    chapters: ['ch06', 'ch07'],
    label: 'Ch. 6–7',
    desc: 'Singular Value Decomposition, Low-Rank Compression, Embeddings, Attention, RoPE & Time-Series Models.',
  },
  {
    num: 5,
    chapters: ['ch08', 'ch09'],
    label: 'Ch. 8–9',
    desc: 'Probabilistic Generative Models (VAEs, GANs, Flow Matching) & Graph/Causal AI.',
  },
  {
    num: 6,
    chapters: ['ch10'],
    label: 'Ch. 10',
    desc: 'Operations Research, GPU-Accelerated Linear/Quadratic Solvers, Duality, Game Theory & LLM Serving Queues.',
  },
  {
    num: 7,
    chapters: ['ch11', 'ch12'],
    label: 'Ch. 11–12',
    desc: 'Probability, Causal Inference, Random Matrix Theory, Reinforcement Learning, World Models & Formal Logic.',
  },
  {
    num: 8,
    chapters: ['ch13', 'ch14'],
    label: 'Ch. 13–14',
    desc: 'Scientific Machine Learning (PINNs, Neural Operators) & AI Ethics, Law, and Policy.',
  },
];

const CHAPTER_TOPICS = {
  ch01: { session: 'Lecture 1', topics: 'Agent capabilities, sets & functions, Jagged Frontier, 29.6 GW limits, AIID, EU AI Act, Waves 1–6, 5 Math Pillars' },
  ch02: { session: 'Lecture 1', topics: 'AI categories, MoE KV-cache, TabPFN-3.5, marginalization, likelihood, parametric laws, A/B & hypothesis tests' },
  ch03: { session: 'Lecture 2', topics: 'Normal Equation, collinearity/VIF, H100 Roofline, double descent, Logistic/Softmax, Muon/SOAP, SVMs, Trees, CRPS' },
  ch04: { session: 'Lecture 3', topics: 'Activations (SwiGLU), approximation norms, KL divergence, Glorot/He init, RMSNorm, Backprop, Muon, SAEs' },
  ch05: { session: 'Lecture 3', topics: 'Convolution vs. cross-correlation, Gabor filters, equivariance, Toeplitz matrices, ViTs, DiTs, Mamba-3' },
  ch06: { session: 'Lecture 4', topics: 'SVD geometry, condition number, power iteration, Eckart–Young compression, PCA, LSA, PiSSA/GoRA, MLA' },
  ch07: { session: 'Lecture 4', topics: "Zipf's law, TF-IDF, LDA vs. Discriminant Analysis, Matryoshka embeddings, Attention, RoPE, TimesFM-3" },
  ch08: { session: 'Lecture 5', topics: 'MLE/KL, Normalizing Flows, PixelCNN, VAE ELBO, GMMs/EM, Hopfield/RBMs, GANs, Rectified Flow, dLLMs' },
  ch09: { session: 'Lecture 5', topics: 'Adjacency/Laplacian, classical graph theory, random walks/node2vec, GCN/GAT, GraphRAG, AlphaFold 3, CausalDS' },
  ch10: { session: 'Lecture 6', topics: 'Big-O, Simplex vs. Interior-Point, Calculus of Variations, network flows, CPM, metaheuristics, cuOpt, queueing' },
  ch11: { session: 'Lecture 7', topics: "Bayes' Theorem, do-calculus, Monty Hall, Wigner/Marchenko–Pastur, stochastic processes, Itô, MDPs, V-JEPA 2" },
  ch12: { session: 'Lecture 7', topics: 'Propositional/FOL/probabilistic/fuzzy/temporal logic, quantifier duality, DeepSeek-Prover-V2, IMO Gold, VITAMIN' },
  ch13: { session: 'Lecture 8', topics: 'Heat/Navier–Stokes, FTCS, FEM, Laplace/Fourier, Feynman–Kac Monte Carlo, FNO, Poseidon, Transolver-3, HJB' },
  ch14: { session: 'Lecture 8', topics: 'Trustworthy AI, global/EU/US policy, TEEs vs. FHE, FairSteer, counterfactuals, UK AISI, Constitutional AI, PQC' },
  appendices: { session: 'Reference', topics: 'Revision notes, supplementary sections with exercises, frontier-model reference, worked examples, bibliography' },
};

const PDF_FILENAME = 'SEAS6505_Course_Reader_Dec_2026_Rev14_EXPANDED.pdf';
const BOOK_COVER_FILENAME = 'GWU_SEAS_6505_cover.jpg';
const VIDEO_COVER_FILENAME = 'seas6505-video-cover.jpg';
const YOUTUBE_PLAYLIST_ID = 'PLZO4a0v1d2vE';
const YOUTUBE_PLAYLIST_URL = `https://www.youtube.com/playlist?list=${YOUTUBE_PLAYLIST_ID}`;

const CHAPTER_VIDEOS = {
  ch01: { id: 'Re4fr98ylK8', index: 1, duration: '5:17', title: 'The Jagged Frontier: Unmasking the Math of AI' },
  ch02: { id: 'ia6Z0BGwKpk', index: 2, duration: '8:55', title: 'The Mathematical Shape of Data: Statistics for 2026 AI Engine' },
  ch03: { id: '_rVT_lZihHA', index: 3, duration: '6:14', title: 'The Engine of Learning: Fitting Functions to Data' },
  ch04: { id: 'Jf6qPu8IjD0', index: 4, duration: '8:21', title: 'Navigating the Loss Valley: The Geometry of Neural Training' },
  ch05: { id: '1EcXqZEgXw0', index: 5, duration: '6:40', title: 'The Matrix Mechanics of CNNs: From Inductive Bias to Edge AI' },
  ch06: { id: 'x2hrYToZZiE', index: 6, duration: '6:54', title: 'The Geometry of Compression' },
  ch07: { id: 'PT90nhMBTfQ', index: 7, duration: '6:06', title: 'The Geometry of Meaning: How AI Learned to Read' },
  ch08: { id: '3rBlnnjHwwE', index: 8, duration: '5:37', title: 'The Three Paths to Forging Reality' },
  ch09: { id: '_VSyBCl3s9A', index: 9, duration: '5:17', title: 'The Architecture of Context' },
  ch10: { id: 'D--TaZnYIjI', index: 10, duration: '9:49', title: 'From Prediction to Prescription' },
  ch11: { id: '4cBc16U2sdE', index: 11, duration: '4:20', title: 'The Ladder of Agency' },
  ch12: { id: 'jCkofX2QnQM', index: 12, duration: '6:01', title: 'The Architecture of Certainty: Scaling Formal Logic in AI' },
  ch13: { id: 'EBMTd_-Dby4', index: 13, duration: '6:34', title: 'The PDE Symbiosis: Escaping the Grid' },
  ch14: { id: '2s3_RWCerkA', index: 14, duration: '5:50', title: 'The Anatomy of a Decision' },
};

function copyDirSync(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDirSync(s, d);
    else fs.copyFileSync(s, d);
  }
}

function buildSidebar(chapters, activeSlug, rootPrefix) {
  const chMap = new Map(chapters.map((c) => [c.slug, c]));

  const chapterItems = chapters
    .map((c) => {
      const numLabel = c.isAppendix ? 'App' : String(c.chapNum).padStart(2, '0');
      const isCur = activeSlug === c.slug;
      return `<li>
        <a class="nav-item-link${isCur ? ' is-current' : ''}" data-nav-slug="${c.slug}" href="${rootPrefix}chapters/${c.slug}.html">
          <span class="nav-item-num">${numLabel}</span>
          <span class="nav-item-title">${escapeHtml(c.title)}</span>
          <span class="nav-check" aria-hidden="true">✓</span>
        </a>
      </li>`;
    })
    .join('\n');

  const lectureItems = LECTURES.map((lec) => {
    const items = lec.chapters
      .map((slug) => {
        const c = chMap.get(slug);
        if (!c) return '';
        const isCur = activeSlug === c.slug;
        return `<li>
          <a class="nav-item-link${isCur ? ' is-current' : ''}" data-nav-slug="${c.slug}" href="${rootPrefix}chapters/${c.slug}.html">
            <span class="nav-item-num">${String(c.chapNum).padStart(2, '0')}</span>
            <span class="nav-item-title">${escapeHtml(c.title)}</span>
            <span class="nav-check" aria-hidden="true">✓</span>
          </a>
        </li>`;
      })
      .join('\n');
    return `<div class="nav-group-label">Lecture ${lec.num} · ${lec.label}</div>
    <ul class="nav-list">${items}</ul>`;
  }).join('\n');

  const appCh = chMap.get('appendices');
  const lectureAppendix = appCh
    ? `<div class="nav-group-label">Reference Material</div>
      <ul class="nav-list">
        <li>
          <a class="nav-item-link${activeSlug === 'appendices' ? ' is-current' : ''}" data-nav-slug="appendices" href="${rootPrefix}chapters/appendices.html">
            <span class="nav-item-num">App</span>
            <span class="nav-item-title">${escapeHtml(appCh.title)}</span>
            <span class="nav-check" aria-hidden="true">✓</span>
          </a>
        </li>
      </ul>`
    : '';

  return `<aside class="sidebar" id="site-sidebar" aria-label="Course reader navigation">
  <a class="nav-item-link${activeSlug === 'home' ? ' is-current' : ''}" href="${rootPrefix}index.html">
    <span class="nav-item-num">⌂</span>
    <span class="nav-item-title">Course Overview &amp; Syllabus</span>
  </a>

  <div class="sidebar-progress">
    <div class="sidebar-progress-top">
      <span>Reading Progress</span>
      <span id="sidebar-progress-text">0 / 15 read</span>
    </div>
    <div class="sidebar-progress-bar">
      <div class="sidebar-progress-fill" id="sidebar-progress-fill"></div>
    </div>
  </div>

  <div class="nav-mode-tabs" role="tablist" aria-label="Navigation grouping">
    <button type="button" class="nav-mode-tab is-active" role="tab" aria-selected="true" data-nav-tab="chapters">Chapters</button>
    <button type="button" class="nav-mode-tab" role="tab" aria-selected="false" data-nav-tab="lectures">8 Lectures</button>
  </div>

  <nav id="nav-panel-chapters" aria-label="Chapters list">
    <ul class="nav-list">
      ${chapterItems}
    </ul>
  </nav>

  <nav id="nav-panel-lectures" class="hidden-panel" aria-label="Lectures list">
    ${lectureItems}
    ${lectureAppendix}
  </nav>
</aside>
<div class="sidebar-scrim" id="sidebar-scrim"></div>`;
}

function buildHeader(rootPrefix, crumbLabel) {
  return `<div class="read-progress-track"><div class="read-progress-bar" id="read-progress-bar"></div></div>
<header class="site-header">
  <div class="header-left">
    <button type="button" class="icon-btn mobile-menu-btn" id="mobile-menu-btn" aria-label="Toggle chapter menu" aria-expanded="false">☰</button>
    <a class="brand-link" href="${rootPrefix}index.html">
      <span class="brand-monogram" aria-hidden="true">GW</span>
      <span class="brand-text">
        <span class="brand-course">SEAS 6505</span>
        <span class="brand-school">GW Engineering</span>
      </span>
    </a>
    ${crumbLabel ? `<div class="header-crumb"><span class="header-crumb-sep">/</span><span class="header-crumb-current">${escapeHtml(crumbLabel)}</span></div>` : ''}
  </div>

  <div class="header-actions">
    <button type="button" class="icon-btn search-trigger" data-open-search aria-label="Search course reader">
      <span class="search-trigger-label">
        <span aria-hidden="true">⌕</span>
        <span class="search-trigger-text">Search reader…</span>
      </span>
      <span class="kbd-hint">⌘K</span>
    </button>

    <div class="pe-segmented" role="group" aria-label="Plain-English explanation display mode" title="Control how teal Plain-English explanations appear">
      <button type="button" class="pe-seg-btn is-active" data-pe-btn="standard" title="Standard teal Plain-English sentences">Standard</button>
      <button type="button" class="pe-seg-btn" data-pe-btn="highlight" title="Highlight every Plain-English explanation">Highlight</button>
      <button type="button" class="pe-seg-btn" data-pe-btn="focus" title="Focus on Plain-English intuition; click any dimmed paragraph to reveal">Plain-English</button>
    </div>

    <button type="button" class="icon-btn" data-open-bookmarks title="Bookmarks" aria-label="Open bookmarks">★</button>
    <button type="button" class="icon-btn" data-open-settings title="Reading preferences" aria-label="Open reading settings">Aa</button>
    <button type="button" class="icon-btn" data-theme-toggle title="Toggle light/dark theme" aria-label="Toggle light or dark theme"><span class="theme-icon">☾</span></button>
    <a class="icon-btn pdf-btn" href="${rootPrefix}assets/${PDF_FILENAME}" download title="Download Complete Revision 14 PDF">
      <span aria-hidden="true">↓</span><span class="pdf-label">PDF</span>
    </a>
  </div>
</header>`;
}

function buildModals() {
  return `<!-- Search Modal -->
<div class="modal-backdrop" id="search-modal" role="dialog" aria-modal="true" aria-label="Search course reader">
  <div class="modal-panel">
    <div class="search-input-wrap">
      <span aria-hidden="true">⌕</span>
      <input type="search" id="search-input" class="search-input" placeholder="Search chapters, theorems, models, equations, figures…" autocomplete="off" spellcheck="false">
      <button type="button" class="icon-btn" data-close-modal aria-label="Close search">Esc</button>
    </div>
    <div class="search-results" id="search-results"></div>
    <div class="modal-footer">
      <span>↑↓ navigate · Enter open · Esc close</span>
      <span>14 Chapters + Appendices A–E</span>
    </div>
  </div>
</div>

<!-- Bookmarks Modal -->
<div class="modal-backdrop" id="bookmarks-modal" role="dialog" aria-modal="true" aria-label="Bookmarks">
  <div class="modal-panel drawer-panel">
    <div class="drawer-header">
      <h3>Saved Bookmarks</h3>
      <button type="button" class="icon-btn" data-close-modal aria-label="Close bookmarks">✕</button>
    </div>
    <div class="drawer-body" id="bookmarks-list"></div>
  </div>
</div>

<!-- Reading Preferences Modal -->
<div class="modal-backdrop" id="settings-modal" role="dialog" aria-modal="true" aria-label="Reading preferences">
  <div class="modal-panel drawer-panel">
    <div class="drawer-header">
      <h3>Reading Preferences</h3>
      <button type="button" class="icon-btn" data-close-modal aria-label="Close preferences">✕</button>
    </div>
    <div class="drawer-body">
      <div class="pref-row">
        <div>
          <span class="pref-label">Plain-English Layer</span>
          <span class="pref-sub">Style the 342 teal plain-English explanations</span>
        </div>
        <div class="pe-segmented" style="display:inline-flex">
          <button type="button" class="pe-seg-btn" data-pe-btn="standard">Std</button>
          <button type="button" class="pe-seg-btn" data-pe-btn="highlight">Hi</button>
          <button type="button" class="pe-seg-btn" data-pe-btn="focus">Focus</button>
        </div>
      </div>

      <div class="pref-row">
        <div>
          <span class="pref-label">Text Size</span>
          <span class="pref-sub">Adjust prose &amp; formula comfort</span>
        </div>
        <div style="display:flex;gap:4px">
          <button type="button" class="icon-btn" data-font-size-btn="sm">A-</button>
          <button type="button" class="icon-btn" data-font-size-btn="md">A</button>
          <button type="button" class="icon-btn" data-font-size-btn="lg">A+</button>
        </div>
      </div>

      <div class="pref-row">
        <div>
          <span class="pref-label">Reading Typeface</span>
          <span class="pref-sub">Editorial serif or clean sans-serif</span>
        </div>
        <div style="display:flex;gap:4px">
          <button type="button" class="icon-btn" data-font-family-btn="serif">Serif</button>
          <button type="button" class="icon-btn" data-font-family-btn="sans">Sans</button>
        </div>
      </div>

      <div class="pref-row">
        <div>
          <span class="pref-label">Keyboard Shortcuts</span>
          <span class="pref-sub"><kbd class="kbd-hint">⌘K</kbd> or <kbd class="kbd-hint">/</kbd> search · <kbd class="kbd-hint">[</kbd> <kbd class="kbd-hint">]</kbd> prev/next chapter</span>
        </div>
      </div>
    </div>
  </div>
</div>

<!-- Figure Zoom Lightbox -->
<div class="lightbox-backdrop" id="figure-lightbox" role="dialog" aria-modal="true" aria-label="Figure viewer">
  <div class="lightbox-bar">
    <strong id="lightbox-title">Figure</strong>
    <div style="display:flex;gap:8px;align-items:center">
      <button type="button" class="lightbox-nav-btn" id="lightbox-prev">← Prev</button>
      <button type="button" class="lightbox-nav-btn" id="lightbox-next">Next →</button>
      <button type="button" class="lightbox-nav-btn" id="lightbox-close">✕ Close</button>
    </div>
  </div>
  <div class="lightbox-stage" id="lightbox-stage" title="Click image to toggle 100% zoom">
    <img id="lightbox-img" src="" alt="">
  </div>
  <div class="lightbox-caption" id="lightbox-caption"></div>
</div>`;
}

function buildHtmlShell({
  title,
  description,
  rootPrefix,
  bodyAttrs = '',
  shellClass = '',
  crumbLabel = '',
  sidebarHtml,
  mainHtml,
  tocHtml = '',
  assetHashes = {},
}) {
  const cssVer = assetHashes.css ? `?v=${assetHashes.css}` : '';
  const jsVer = assetHashes.js ? `?v=${assetHashes.js}` : '';
  const faviconSvg = encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#033C5A"/><rect x="3" y="3" width="58" height="58" rx="10" fill="none" stroke="#AA9868" stroke-width="3"/><text x="32" y="42" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="26" fill="#FFFFFF">GW</text></svg>'
  );
  return `<!DOCTYPE html>
<html lang="en" data-root="${rootPrefix}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,${faviconSvg}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,600;0,6..72,700;1,6..72,400&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="${rootPrefix}assets/katex/katex.min.css">
  <link rel="stylesheet" href="${rootPrefix}assets/reader.css${cssVer}">
  <script>
    (function(){
      try {
        var t = localStorage.getItem('seas6505_theme');
        if (!t && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) t = 'dark';
        document.documentElement.setAttribute('data-theme', t || 'light');
        document.documentElement.setAttribute('data-pe-mode', localStorage.getItem('seas6505_pe_mode') || 'standard');
        document.documentElement.setAttribute('data-font-size', localStorage.getItem('seas6505_font_size') || 'md');
        document.documentElement.setAttribute('data-font-family', localStorage.getItem('seas6505_font_family') || 'serif');
      } catch(e){}
    })();
  </script>
</head>
<body ${bodyAttrs}>
  ${buildHeader(rootPrefix, crumbLabel)}
  <div class="app-shell${shellClass ? ' ' + shellClass : ''}">
    ${sidebarHtml}
    <main class="main-content" id="main-content">
      ${mainHtml}
      <footer class="site-footer">
        <span>SEAS 6505: Quantitative Methods in AI · Complete Course Reader (December 2026 Edition, Revision 14)</span>
        <span>Edward Ghafari · School of Engineering &amp; Applied Science, The George Washington University</span>
      </footer>
    </main>
    ${tocHtml}
  </div>
  ${buildModals()}
  <script src="${rootPrefix}assets/search-index.js" defer></script>
  <script src="${rootPrefix}assets/reader.js${jsVer}" defer></script>
</body>
</html>`;
}

function buildHomePage(chapters, totals, assetHashes) {
  const chMap = new Map(chapters.map((c) => [c.slug, c]));

  const lectureCards = LECTURES.map((lec) => {
    const pills = lec.chapters
      .map((slug) => {
        const c = chMap.get(slug);
        return `<a class="lecture-ch-pill" href="./chapters/${slug}.html">Ch. ${c.chapNum}: ${escapeHtml(c.title)}</a>`;
      })
      .join('');
    return `<article class="lecture-card">
      <div class="lecture-card-top">
        <span class="lecture-num">Lecture ${lec.num}</span>
        <span class="lecture-chapters-badge">${lec.label}</span>
      </div>
      <p class="lecture-desc">${escapeHtml(lec.desc)}</p>
      <div class="lecture-links">${pills}</div>
    </article>`;
  }).join('\n');

  const tocRows = chapters
    .map((c) => {
      const meta = CHAPTER_TOPICS[c.slug] || { session: '—', topics: '' };
      const video = CHAPTER_VIDEOS[c.slug];
      const chBadge = c.isAppendix ? 'App.' : `Ch. ${c.chapNum}`;
      const videoLinkHtml = video
        ? `<br><a class="toc-video-link" href="./chapters/${c.slug}.html#chapter-video" title="Watch Chapter ${c.chapNum} video: ${escapeHtml(video.title)}">▶ ${escapeHtml(video.duration)} video</a>`
        : '';
      return `<tr>
        <td><strong>${chBadge}</strong></td>
        <td>
          <a class="toc-chapter-link" href="./chapters/${c.slug}.html">${escapeHtml(c.title)}</a>
          <span class="toc-topics">${escapeHtml(meta.topics)}</span>
        </td>
        <td style="white-space:nowrap">${escapeHtml(meta.session)}</td>
        <td style="white-space:nowrap;font-family:var(--font-mono);font-size:0.8rem">${c.stats.readingMinutes} min · ${c.stats.figures} fig${videoLinkHtml}</td>
      </tr>`;
    })
    .join('\n');

  const mainHtml = `<div class="home-container">
  <section class="hero-cover" aria-label="SEAS 6505 Course Reader Cover">
    <h1 class="hero-cover-plate">
      <img class="hero-cover-img" src="./assets/${BOOK_COVER_FILENAME}" alt="The George Washington University — SEAS 6505: Quantitative Methods in Artificial Intelligence, Spring 2027, Edward Ghafari, GW School of Engineering &amp; Applied Science" width="1344" height="756" style="display:block;width:100%;max-width:100%;height:auto;">
    </h1>
    <div class="hero-cover-body">
      <div class="hero-edition-kicker">Complete Course Reader · December 2026 Expanded Edition · Revision 14 (31 December 2026)</div>
      <p class="hero-subtitle">An original 14-chapter instructor course companion for SEAS 6505 (Dec 2026), aligned with the topical sequence of Hala Nelson's <em>Essential Math for AI</em>, featuring lossless LaTeX mathematics, plain-English guides, and 14 chapter video overviews.</p>

      <div class="hero-actions">
        <a class="btn-primary" href="./chapters/ch01.html">Start Reading Chapter 1 →</a>
        <a class="btn-ghost-light" href="${YOUTUBE_PLAYLIST_URL}" target="_blank" rel="noopener noreferrer">▶ Video Playlist (14)</a>
        <button type="button" class="btn-ghost-light" data-open-search>⌕ Search Reader (⌘K)</button>
        <a class="btn-ghost-light" href="./assets/${PDF_FILENAME}" download>↓ Revision 14 PDF</a>
      </div>
    </div>
  </section>

  <section class="home-stats-strip" aria-label="Course reader overview statistics">
    <div class="stat-tile"><div class="stat-tile-num">14 + App.</div><div class="stat-tile-label">Chapters &amp; Appendices A–E</div></div>
    <div class="stat-tile"><div class="stat-tile-num">14 Videos</div><div class="stat-tile-label">Chapter Video Overviews</div></div>
    <div class="stat-tile"><div class="stat-tile-num">${totals.sections}</div><div class="stat-tile-label">Numbered Sections</div></div>
    <div class="stat-tile"><div class="stat-tile-num">${totals.plainBoxes}</div><div class="stat-tile-label">In Plain English Boxes</div></div>
    <div class="stat-tile"><div class="stat-tile-num">${totals.pe}</div><div class="stat-tile-label">Inline Plain-English Guides</div></div>
    <div class="stat-tile"><div class="stat-tile-num">${totals.mathExprs.toLocaleString()}</div><div class="stat-tile-label">Typeset Math Expressions</div></div>
    <div class="stat-tile"><div class="stat-tile-num">${totals.figures}</div><div class="stat-tile-label">Zoomable Figures</div></div>
  </section>

  <section class="home-section">
    <div class="home-section-head">
      <h2 class="home-section-title">How to Use This Course Reader</h2>
    </div>
    <div class="how-to-grid">
      <div class="editorial-card">
        <h3>Expanded Edition (Revision 14)</h3>
        <p>This copy adds a shaded <strong>In Plain English</strong> box at the end of every section (and every supplementary section in Appendix B). Each box is written for readers without a mathematics background: it says what the section is about, walks through each formula, function, or method in everyday language (what it does and why practitioners need it), and ends with an example or analogy.</p>
        <p>The original text, chapter-numbered equations, <strong>December 2026 Update</strong> boxes, and Appendices A–E are preserved alongside the Plain-English guides.</p>
      </div>
      <div class="editorial-card">
        <h3>Interactive Plain-English Layer</h3>
        <p><span class="pe-text">Sentences printed in this teal color are plain-English explanations woven directly into the text. After each definition, equation, or method, they say what it does, when you would use it, and why it matters.</span></p>
        <p>Use the <strong>Standard / Highlight / Plain-English</strong> toggle in the header to scan both the <strong>${totals.plainBoxes} In Plain English boxes</strong> and <strong>${totals.pe} inline teal guides</strong> first—clicking any dimmed formal paragraph reveals it immediately.</p>
      </div>
    </div>
  </section>

  <section class="home-section" id="lectures">
    <div class="home-section-head">
      <h2 class="home-section-title">Course Structure Across 8 Lectures</h2>
    </div>
    <div class="lecture-grid">
      ${lectureCards}
    </div>
  </section>

  <section class="home-section" id="toc">
    <div class="home-section-head">
      <h2 class="home-section-title">Unified Table of Contents</h2>
    </div>
    <div class="table-scroll">
      <table class="reader-table">
        <thead>
          <tr>
            <th>Ch.</th>
            <th>Chapter Title &amp; Core Mathematical / 2026 Topics</th>
            <th>Session</th>
            <th>Scope</th>
          </tr>
        </thead>
        <tbody>
          ${tocRows}
        </tbody>
      </table>
    </div>
  </section>
</div>`;

  return buildHtmlShell({
    title: 'SEAS 6505: Quantitative Methods in AI — Complete Course Reader (Expanded Edition, Revision 14)',
    description: 'GW Engineering SEAS 6505 Complete Course Reader (December 2026 Expanded Edition, Revision 14) by Edward Ghafari — 14 chapters + Appendices A–E with 162 In Plain English companion boxes, inline teal guides, and typeset LaTeX math.',
    rootPrefix: './',
    bodyAttrs: 'data-chapter="home" data-chapter-title="Course Overview"',
    shellClass: 'is-home',
    crumbLabel: 'Course Overview',
    sidebarHtml: buildSidebar(chapters, 'home', './'),
    mainHtml,
    assetHashes,
  });
}

function buildChapterVideoCard(ch, video) {
  if (!video) return '';
  const watchUrl = `https://www.youtube.com/watch?v=${video.id}&list=${YOUTUBE_PLAYLIST_ID}&index=${video.index}`;
  const fullTitle = `Chapter ${ch.chapNum}: ${video.title}`;
  return `<section class="chapter-video-card" id="chapter-video" aria-label="${escapeHtml(fullTitle)} video overview">
  <div class="chapter-video-header">
    <div class="chapter-video-header-main">
      <span class="chapter-video-badge">Chapter Video</span>
      <span class="chapter-video-title">${escapeHtml(video.title)}</span>
      <span class="chapter-video-duration">${escapeHtml(video.duration)}</span>
    </div>
    <div class="chapter-video-header-actions">
      <a class="chapter-video-ext" href="${escapeHtml(watchUrl)}" target="_blank" rel="noopener noreferrer" title="Open in YouTube">YouTube ↗</a>
      <button type="button" class="chapter-video-toggle" data-video-toggle aria-expanded="true" aria-controls="chapter-video-body-${ch.slug}">Hide</button>
    </div>
  </div>
  <div class="chapter-video-body" id="chapter-video-body-${ch.slug}">
    <div class="chapter-video-stage" data-video-embed data-video-id="${video.id}" data-video-list="${YOUTUBE_PLAYLIST_ID}" data-video-title="${escapeHtml(fullTitle)}">
      <button type="button" class="chapter-video-poster" data-video-play aria-label="Play ${escapeHtml(fullTitle)} (${escapeHtml(video.duration)})">
        <img class="chapter-video-cover" src="../assets/${VIDEO_COVER_FILENAME}" alt="SEAS 6505 Chapter ${ch.chapNum} video overview cover">
        <span class="chapter-video-scrim" aria-hidden="true"></span>
        <span class="chapter-video-play-btn" aria-hidden="true">
          <span class="chapter-video-play-circle">▶</span>
          <span class="chapter-video-play-meta">
            <span class="chapter-video-play-label">Play Chapter ${ch.chapNum} Video</span>
            <span class="chapter-video-play-sub">${escapeHtml(video.duration)} · Embedded Player</span>
          </span>
        </span>
      </button>
    </div>
  </div>
</section>`;
}

function buildChapterPage(ch, idx, chapters, assetHashes) {
  const prev = idx > 0 ? chapters[idx - 1] : null;
  const next = idx < chapters.length - 1 ? chapters[idx + 1] : null;
  const meta = CHAPTER_TOPICS[ch.slug] || { session: 'Course Reader' };
  const video = CHAPTER_VIDEOS[ch.slug] || null;
  const chLabel = ch.isAppendix ? 'Appendices A–E' : `Chapter ${ch.chapNum}`;

  const tocVideoItem = video
    ? `<li class="toc-item"><a class="toc-link toc-link-video" href="#chapter-video">▶ Chapter Video (${escapeHtml(video.duration)})</a></li>\n`
    : '';

  const tocItems =
    tocVideoItem +
    ch.sections
      .map(
        (s) => `<li class="${s.level === 3 ? 'toc-item-sub' : 'toc-item'}">
        <a class="toc-link" href="#${s.id}">${s.num ? `${escapeHtml(s.num)} ` : ''}${escapeHtml(s.title)}</a>
      </li>`
      )
      .join('\n');

  const tocHtml = `<aside class="toc-rail" aria-label="On this page">
  <h2 class="toc-heading">On This Page</h2>
  <ul class="toc-list">
    ${tocItems}
  </ul>
  <div class="toc-actions">
    <button type="button" class="icon-btn toc-action-btn" data-complete-toggle>Mark chapter complete</button>
    <button type="button" class="icon-btn toc-action-btn" data-bookmark-current>☆ Bookmark chapter</button>
  </div>
  <div class="toc-meta-stats">
    <div><span class="toc-stat-val">${ch.stats.readingMinutes}m</span> read</div>
    <div><span class="toc-stat-val">${ch.stats.plainBoxes}</span> PE boxes</div>
    <div><span class="toc-stat-val">${ch.stats.figures}</span> figures</div>
    <div><span class="toc-stat-val">${ch.stats.mathExprs}</span> math</div>
  </div>
</aside>`;

  const pagerHtml = `<nav class="chapter-pager" aria-label="Chapter navigation">
  ${
    prev
      ? `<a class="pager-card is-prev" href="./${prev.slug}.html">
          <span class="pager-dir">← Previous</span>
          <span class="pager-title">${prev.isAppendix ? '' : `Ch. ${prev.chapNum}: `}${escapeHtml(prev.title)}</span>
        </a>`
      : `<a class="pager-card is-prev" href="../index.html">
          <span class="pager-dir">← Overview</span>
          <span class="pager-title">Course Syllabus &amp; Table of Contents</span>
        </a>`
  }
  ${
    next
      ? `<a class="pager-card is-next" href="./${next.slug}.html">
          <span class="pager-dir">Next →</span>
          <span class="pager-title">${next.isAppendix ? '' : `Ch. ${next.chapNum}: `}${escapeHtml(next.title)}</span>
        </a>`
      : `<a class="pager-card is-next" href="../index.html">
          <span class="pager-dir">Finish →</span>
          <span class="pager-title">Back to Course Overview</span>
        </a>`
  }
</nav>`;

  const videoCardHtml = buildChapterVideoCard(ch, video);
  const printVideoHtml = video
    ? `<div class="print-only-video-link"><strong>▶ Chapter ${ch.chapNum} Video (${escapeHtml(video.duration)}):</strong> ${escapeHtml(video.title)} — <a href="${escapeHtml(`https://www.youtube.com/watch?v=${video.id}&list=${YOUTUBE_PLAYLIST_ID}&index=${video.index}`)}">https://youtu.be/${escapeHtml(video.id)}</a></div>`
    : '';

  const mainHtml = `<article class="reader-article">
  <header class="chapter-header">
    <div class="chapter-eyebrow">
      <span>${chLabel}</span>
      <span class="chapter-lecture-tag">${escapeHtml(meta.session)}</span>
      <span class="chapter-readtime">~${ch.stats.readingMinutes} min read · ${ch.stats.wordCount.toLocaleString()} words · ${ch.stats.plainBoxes} Plain-English boxes</span>
    </div>
    <h1 class="chapter-title">${ch.titleHtml}</h1>
    ${
      ch.epigraph
        ? `<blockquote class="chapter-epigraph">${ch.epigraph}${ch.attribution ? `<span class="chapter-epigraph-attr">— ${ch.attribution}</span>` : ''}</blockquote>`
        : ''
    }
    <div class="chapter-header-bar">
      <button type="button" class="icon-btn" data-complete-toggle>Mark chapter complete</button>
      <button type="button" class="icon-btn" data-bookmark-current>☆ Bookmark chapter</button>
    </div>
  </header>

  ${videoCardHtml}
  ${printVideoHtml}

  <div class="reader-body">
    ${ch.html}
  </div>

  ${pagerHtml}
</article>`;

  const pageHeadingLabel = ch.isAppendix ? ch.title : `${chLabel}: ${ch.title}`;

  return buildHtmlShell({
    title: `${pageHeadingLabel} — SEAS 6505 Course Reader`,
    description: `${pageHeadingLabel} from SEAS 6505: Quantitative Methods in AI (December 2026 Expanded Edition, Revision 14).`,
    rootPrefix: '../',
    bodyAttrs: `data-chapter="${ch.slug}" data-chapter-title="${escapeHtml(ch.title)}" data-chapter-label="${escapeHtml(chLabel)}"`,
    crumbLabel: pageHeadingLabel,
    sidebarHtml: buildSidebar(chapters, ch.slug, '../'),
    mainHtml,
    tocHtml,
    assetHashes,
  });
}

function main() {
  const startTime = Date.now();
  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(path.join(DIST, 'chapters'), { recursive: true });
  fs.mkdirSync(path.join(DIST, 'assets', 'katex'), { recursive: true });

  // 1. Parse all 14 chapters + Appendices A–E from the single-file EXPANDED LaTeX source
  const singleFile = path.join(SRC_LATEX, 'SEAS6505_Reader_Rev14_EXPANDED.tex');
  const fullTex = fs.readFileSync(singleFile, 'utf8');
  const parts = splitSingleFileTex(fullTex);

  const allLabels = {};
  const chapters = parts.map((part) => {
    const parsed = parseChapterTex(part.tex, part);
    Object.assign(allLabels, parsed.labels);
    return parsed;
  });

  // 2. Pass 2: resolve all [[REF:label]] cross-references
  let unresolvedRefs = 0;
  for (const ch of chapters) {
    ch.html = ch.html.replace(/\[\[REF:([^\]]+)\]\]/g, (_, lbl) => {
      const target = allLabels[lbl];
      if (!target) {
        console.error(`Unresolved reference \\ref{${lbl}} in ${ch.slug}`);
        unresolvedRefs++;
        return lbl;
      }
      const href = target.chapterSlug === ch.slug ? `#${target.id}` : `./${target.chapterSlug}.html#${target.id}`;
      return `<a class="xref" href="${href}">${target.num}</a>`;
    });
  }
  if (unresolvedRefs > 0) {
    throw new Error(`Build aborted: ${unresolvedRefs} unresolved cross-references.`);
  }

  // 3. Validate zero stray LaTeX commands
  for (const ch of chapters) {
    const stripped = ch.html
      .replace(/data-latex="[^"]*"/g, '')
      .replace(/<annotation[^>]*>[\s\S]*?<\/annotation>/g, '');
    const stray = stripped.match(/\\[a-zA-Z]{2,}/);
    if (stray) {
      throw new Error(`Stray LaTeX command ${stray[0]} found in ${ch.slug}`);
    }
  }

  // 4. Compute totals & build search index
  const totals = chapters.reduce(
    (a, c) => ({
      words: a.words + c.stats.wordCount,
      sections: a.sections + c.stats.sections,
      equations: a.equations + c.stats.equations,
      mathExprs: a.mathExprs + c.stats.mathExprs,
      figures: a.figures + c.stats.figures,
      tables: a.tables + c.stats.tables,
      updates: a.updates + c.stats.updates,
      plainBoxes: a.plainBoxes + c.stats.plainBoxes,
      exercises: a.exercises + c.stats.exercises,
      pe: a.pe + c.stats.plainEnglish,
    }),
    { words: 0, sections: 0, equations: 0, mathExprs: 0, figures: 0, tables: 0, updates: 0, plainBoxes: 0, exercises: 0, pe: 0 }
  );

  const searchIndex = [];
  for (const ch of chapters) {
    const chLabel = ch.isAppendix ? 'App.' : `Ch. ${ch.chapNum}`;
    for (const s of ch.sections) {
      const cleanText = s.text.replace(/\[\[REF:([^\]]+)\]\]/g, (_, lbl) => allLabels[lbl]?.num || lbl);
      searchIndex.push({
        slug: ch.slug,
        chLabel,
        sectionNum: s.num,
        title: s.title,
        id: s.id,
        text: cleanText.slice(0, 3200),
      });
    }
  }

  // 5. Copy static assets (CSS, JS, KaTeX CSS & fonts, figures, PDF)
  const cssPath = path.join(ROOT, 'src', 'styles', 'reader.css');
  const jsPath = path.join(ROOT, 'src', 'client', 'reader.js');
  const cssBuf = fs.readFileSync(cssPath);
  const jsBuf = fs.readFileSync(jsPath);
  const assetHashes = {
    css: crypto.createHash('sha256').update(cssBuf).digest('hex').slice(0, 8),
    js: crypto.createHash('sha256').update(jsBuf).digest('hex').slice(0, 8),
  };
  fs.writeFileSync(path.join(DIST, 'assets', 'reader.css'), cssBuf);
  fs.writeFileSync(path.join(DIST, 'assets', 'reader.js'), jsBuf);
  const katexDist = path.join(ROOT, 'node_modules', 'katex', 'dist');
  fs.copyFileSync(path.join(katexDist, 'katex.min.css'), path.join(DIST, 'assets', 'katex', 'katex.min.css'));
  copyDirSync(path.join(katexDist, 'fonts'), path.join(DIST, 'assets', 'katex', 'fonts'));
  copyDirSync(path.join(SRC_LATEX, 'fig'), path.join(DIST, 'fig'));
  const pdfSrc = path.join(ROOT, 'src', 'assets', PDF_FILENAME);
  if (fs.existsSync(pdfSrc)) {
    fs.copyFileSync(pdfSrc, path.join(DIST, 'assets', PDF_FILENAME));
  }
  const bookCoverSrc = path.join(ROOT, 'src', 'assets', BOOK_COVER_FILENAME);
  if (fs.existsSync(bookCoverSrc)) {
    fs.copyFileSync(bookCoverSrc, path.join(DIST, 'assets', BOOK_COVER_FILENAME));
  }
  const coverSrc = path.join(ROOT, 'src', 'assets', VIDEO_COVER_FILENAME);
  if (fs.existsSync(coverSrc)) {
    fs.copyFileSync(coverSrc, path.join(DIST, 'assets', VIDEO_COVER_FILENAME));
  }
  const searchJson = JSON.stringify(searchIndex);
  fs.writeFileSync(path.join(DIST, 'assets', 'search-index.json'), searchJson);
  fs.writeFileSync(path.join(DIST, 'assets', 'search-index.js'), `window.SEAS6505_SEARCH_INDEX=${searchJson};`);
  fs.writeFileSync(path.join(DIST, '.nojekyll'), '');

  // 6. Emit HTML pages
  fs.writeFileSync(path.join(DIST, 'index.html'), buildHomePage(chapters, totals, assetHashes), 'utf8');
  chapters.forEach((ch, idx) => {
    const html = buildChapterPage(ch, idx, chapters, assetHashes);
    fs.writeFileSync(path.join(DIST, 'chapters', `${ch.slug}.html`), html, 'utf8');
  });

  const elapsed = Date.now() - startTime;
  console.log(`Built SEAS 6505 Course Reader (EXPANDED) in ${elapsed}ms -> dist/`);
  console.log(
    `Pages: ${chapters.length + 1} | Words: ${totals.words.toLocaleString()} | Sections: ${totals.sections} | Math: ${totals.mathExprs} (${totals.equations} numbered) | Figures: ${totals.figures} | Updates: ${totals.updates} | Plain-English Boxes: ${totals.plainBoxes} | Inline PE: ${totals.pe}`
  );
}

main();
