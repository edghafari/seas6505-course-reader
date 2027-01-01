/* ==========================================================================
   SEAS 6505 Course Reader — Interactive Client Enhancements (Zero Dependencies)
   ========================================================================== */

(function () {
  const rootPrefix = document.documentElement.dataset.root || './';
  const currentSlug = document.body.dataset.chapter || '';
  const currentTitle = document.body.dataset.chapterTitle || '';

  const STORAGE = {
    theme: 'seas6505_theme',
    peMode: 'seas6505_pe_mode',
    fontSize: 'seas6505_font_size',
    fontFamily: 'seas6505_font_family',
    navMode: 'seas6505_nav_mode',
    completed: 'seas6505_completed',
    bookmarks: 'seas6505_bookmarks',
  };

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }

  /* ---------- Theme, Plain-English Mode & Typography ---------- */
  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem(STORAGE.theme, theme); } catch {}
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
      const lbl = btn.querySelector('.theme-icon');
      if (lbl) lbl.textContent = theme === 'dark' ? '☀' : '☾';
    });
  }

  function setPeMode(mode) {
    document.documentElement.setAttribute('data-pe-mode', mode);
    try { localStorage.setItem(STORAGE.peMode, mode); } catch {}
    document.querySelectorAll('[data-pe-btn]').forEach((btn) => {
      const active = btn.dataset.peBtn === mode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function setFontSize(sz) {
    document.documentElement.setAttribute('data-font-size', sz);
    try { localStorage.setItem(STORAGE.fontSize, sz); } catch {}
    document.querySelectorAll('[data-font-size-btn]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.fontSizeBtn === sz);
    });
  }

  function setFontFamily(fam) {
    document.documentElement.setAttribute('data-font-family', fam);
    try { localStorage.setItem(STORAGE.fontFamily, fam); } catch {}
    document.querySelectorAll('[data-font-family-btn]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.fontFamilyBtn === fam);
    });
  }

  // Initialize states from saved preferences
  setTheme(document.documentElement.getAttribute('data-theme') || 'light');
  setPeMode(document.documentElement.getAttribute('data-pe-mode') || 'standard');
  setFontSize(document.documentElement.getAttribute('data-font-size') || 'md');
  setFontFamily(document.documentElement.getAttribute('data-font-family') || 'serif');

  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cur = document.documentElement.getAttribute('data-theme');
      setTheme(cur === 'dark' ? 'light' : 'dark');
    });
  });

  document.querySelectorAll('[data-pe-btn]').forEach((btn) => {
    btn.addEventListener('click', () => setPeMode(btn.dataset.peBtn));
  });

  document.querySelectorAll('[data-font-size-btn]').forEach((btn) => {
    btn.addEventListener('click', () => setFontSize(btn.dataset.fontSizeBtn));
  });

  document.querySelectorAll('[data-font-family-btn]').forEach((btn) => {
    btn.addEventListener('click', () => setFontFamily(btn.dataset.fontFamilyBtn));
  });

  // In Plain-English Focus mode, clicking any dimmed paragraph toggles full visibility
  const readerBody = document.querySelector('.reader-body');
  if (readerBody) {
    readerBody.addEventListener('click', (e) => {
      if (document.documentElement.getAttribute('data-pe-mode') !== 'focus') return;
      const target = e.target.closest('p, li, .equation-block');
      if (target && !e.target.closest('a, button')) {
        target.classList.toggle('pe-revealed');
      }
    });
  }

  /* ---------- Sidebar Navigation Mode & Mobile Drawer ---------- */
  const navPanels = {
    chapters: document.getElementById('nav-panel-chapters'),
    lectures: document.getElementById('nav-panel-lectures'),
  };

  function setNavMode(mode) {
    const safeMode = mode === 'lectures' ? 'lectures' : 'chapters';
    try { localStorage.setItem(STORAGE.navMode, safeMode); } catch {}
    document.querySelectorAll('[data-nav-tab]').forEach((tab) => {
      const active = tab.dataset.navTab === safeMode;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    if (navPanels.chapters) navPanels.chapters.classList.toggle('hidden-panel', safeMode !== 'chapters');
    if (navPanels.lectures) navPanels.lectures.classList.toggle('hidden-panel', safeMode !== 'lectures');
  }

  const savedNavMode = (() => {
    try { return localStorage.getItem(STORAGE.navMode) || 'chapters'; } catch { return 'chapters'; }
  })();
  setNavMode(savedNavMode);

  document.querySelectorAll('[data-nav-tab]').forEach((tab) => {
    tab.addEventListener('click', () => setNavMode(tab.dataset.navTab));
  });

  const sidebar = document.getElementById('site-sidebar');
  const scrim = document.getElementById('sidebar-scrim');
  const menuBtn = document.getElementById('mobile-menu-btn');

  function toggleSidebar(force) {
    if (!sidebar) return;
    const open = typeof force === 'boolean' ? force : !sidebar.classList.contains('is-open');
    sidebar.classList.toggle('is-open', open);
    if (scrim) scrim.classList.toggle('is-open', open);
    if (menuBtn) menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  if (menuBtn) menuBtn.addEventListener('click', () => toggleSidebar());
  if (scrim) scrim.addEventListener('click', () => toggleSidebar(false));

  /* ---------- Chapter Reading Completion Progress ---------- */
  function syncCompletionUI() {
    const completed = new Set(readJson(STORAGE.completed, []));
    const totalChapters = 15; // 14 chapters + Appendices
    document.querySelectorAll('[data-nav-slug]').forEach((el) => {
      const done = completed.has(el.dataset.navSlug);
      el.classList.toggle('is-done', done);
    });
    const pct = Math.round((completed.size / totalChapters) * 100);
    const fill = document.getElementById('sidebar-progress-fill');
    const label = document.getElementById('sidebar-progress-text');
    if (fill) fill.style.width = `${pct}%`;
    if (label) label.textContent = `${completed.size} / ${totalChapters} read`;

    document.querySelectorAll('[data-complete-toggle]').forEach((btn) => {
      const isDone = completed.has(currentSlug);
      btn.classList.toggle('is-active', isDone);
      btn.textContent = isDone ? '✓ Completed' : 'Mark chapter complete';
    });
  }

  document.querySelectorAll('[data-complete-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!currentSlug) return;
      const completed = new Set(readJson(STORAGE.completed, []));
      if (completed.has(currentSlug)) completed.delete(currentSlug);
      else completed.add(currentSlug);
      writeJson(STORAGE.completed, [...completed]);
      syncCompletionUI();
    });
  });
  syncCompletionUI();

  /* ---------- Reading Progress Bar & Right-Rail Scroll-Spy ---------- */
  const progressBar = document.getElementById('read-progress-bar');
  if (progressBar) {
    const updateProgress = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
      progressBar.style.width = `${pct}%`;
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
  }

  const tocLinks = [...document.querySelectorAll('.toc-link')];
  if (tocLinks.length > 0 && 'IntersectionObserver' in window) {
    const headingMap = new Map();
    tocLinks.forEach((link) => {
      const id = link.getAttribute('href')?.slice(1);
      const heading = id && document.getElementById(id);
      if (heading) headingMap.set(heading, link);
    });

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            tocLinks.forEach((l) => l.classList.remove('is-active'));
            const activeLink = headingMap.get(entry.target);
            if (activeLink) activeLink.classList.add('is-active');
          }
        }
      },
      { rootMargin: '-70px 0px -72% 0px', threshold: 0 }
    );
    headingMap.forEach((_, heading) => observer.observe(heading));
  }

  /* ---------- Collapsible December 2026 Update Boxes ---------- */
  document.querySelectorAll('.callout-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const box = btn.closest('.callout');
      if (!box) return;
      const collapsed = box.classList.toggle('is-collapsed');
      btn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
      btn.textContent = collapsed ? 'Show' : 'Hide';
    });
  });

  /* ---------- Chapter Video Overview Embed & Collapse ---------- */
  document.querySelectorAll('.chapter-video-card').forEach((card) => {
    const stage = card.querySelector('[data-video-embed]');
    const posterBtn = stage?.querySelector('[data-video-play]');
    const toggleBtn = card.querySelector('[data-video-toggle]');

    if (posterBtn && stage) {
      posterBtn.addEventListener('click', () => {
        const videoId = stage.dataset.videoId;
        const videoTitle = stage.dataset.videoTitle || 'SEAS 6505 Chapter Video';
        if (!videoId || stage.querySelector('iframe')) return;
        const params = new URLSearchParams({ autoplay: '1', rel: '0', modestbranding: '1' });
        const iframe = document.createElement('iframe');
        iframe.className = 'chapter-video-iframe';
        iframe.src = `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?${params.toString()}`;
        iframe.title = videoTitle;
        iframe.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share');
        iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
        iframe.allowFullscreen = true;
        posterBtn.hidden = true;
        stage.appendChild(iframe);
      });
    }

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        const collapsed = card.classList.toggle('is-collapsed');
        toggleBtn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
        toggleBtn.textContent = collapsed ? 'Show' : 'Hide';
        if (collapsed && stage) {
          const activeIframe = stage.querySelector('iframe');
          if (activeIframe) activeIframe.remove();
          if (posterBtn) posterBtn.hidden = false;
        }
      });
    }
  });

  /* ---------- Copy LaTeX Button on Display Equations ---------- */
  document.querySelectorAll('.copy-latex-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const block = btn.closest('.equation-block');
      const latex = block?.dataset.latex || '';
      if (!latex) return;
      try {
        await navigator.clipboard.writeText(latex);
      } catch {
        const ta = document.createElement('textarea');
        ta.value = latex;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      btn.classList.add('is-copied');
      const prev = btn.textContent;
      btn.textContent = 'Copied ✓';
      setTimeout(() => {
        btn.classList.remove('is-copied');
        btn.textContent = prev;
      }, 1500);
    });
  });

  /* ---------- Interactive Figure Zoom Lightbox ---------- */
  const figures = [...document.querySelectorAll('.reader-figure')];
  const lightbox = document.getElementById('figure-lightbox');
  const lbImg = document.getElementById('lightbox-img');
  const lbStage = document.getElementById('lightbox-stage');
  const lbTitle = document.getElementById('lightbox-title');
  const lbCaption = document.getElementById('lightbox-caption');
  const lbPrev = document.getElementById('lightbox-prev');
  const lbNext = document.getElementById('lightbox-next');
  const lbClose = document.getElementById('lightbox-close');
  let activeFigIdx = -1;

  function openLightbox(idx) {
    if (!lightbox || idx < 0 || idx >= figures.length) return;
    activeFigIdx = idx;
    const fig = figures[idx];
    lbImg.src = fig.dataset.figSrc;
    lbImg.alt = fig.dataset.figCaption || fig.dataset.figNum;
    lbTitle.textContent = `${fig.dataset.figNum} (${idx + 1} of ${figures.length})`;
    lbCaption.textContent = fig.dataset.figCaption || '';
    lbStage.classList.remove('is-zoomed');
    lightbox.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    document.body.style.overflow = '';
    activeFigIdx = -1;
  }

  figures.forEach((fig, idx) => {
    const trigger = fig.querySelector('.figure-zoom-trigger');
    if (trigger) trigger.addEventListener('click', () => openLightbox(idx));
  });

  if (lbStage) {
    lbStage.addEventListener('click', () => lbStage.classList.toggle('is-zoomed'));
  }
  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lbPrev) lbPrev.addEventListener('click', () => openLightbox((activeFigIdx - 1 + figures.length) % figures.length));
  if (lbNext) lbNext.addEventListener('click', () => openLightbox((activeFigIdx + 1) % figures.length));
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  /* ---------- Modals Helper (Search, Bookmarks & Settings) ---------- */
  const searchModal = document.getElementById('search-modal');
  const searchInput = document.getElementById('search-input');
  const searchResults = document.getElementById('search-results');
  const bookmarksModal = document.getElementById('bookmarks-modal');
  const settingsModal = document.getElementById('settings-modal');

  function closeAllModals() {
    [searchModal, bookmarksModal, settingsModal].forEach((m) => m && m.classList.remove('is-open'));
    closeLightbox();
  }

  [searchModal, bookmarksModal, settingsModal].forEach((m) => {
    if (!m) return;
    m.addEventListener('click', (e) => {
      if (e.target === m) m.classList.remove('is-open');
    });
    m.querySelectorAll('[data-close-modal]').forEach((b) => {
      b.addEventListener('click', () => m.classList.remove('is-open'));
    });
  });

  /* ---------- Full-Text Cross-Chapter Search ---------- */
  let searchIndex = null;
  let searchPromise = null;
  let selectedIdx = 0;

  async function loadSearchIndex() {
    if (searchIndex) return searchIndex;
    if (Array.isArray(window.SEAS6505_SEARCH_INDEX)) {
      searchIndex = window.SEAS6505_SEARCH_INDEX;
      return searchIndex;
    }
    if (!searchPromise) {
      searchPromise = fetch(`${rootPrefix}assets/search-index.json`)
        .then((r) => {
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          return r.json();
        })
        .then((data) => {
          searchIndex = data;
          return data;
        })
        .catch(() => []);
    }
    return searchPromise;
  }

  function escapeRe(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function buildSnippet(text, terms) {
    const lower = text.toLowerCase();
    let bestPos = -1;
    for (const t of terms) {
      const p = lower.indexOf(t);
      if (p !== -1 && (bestPos === -1 || p < bestPos)) bestPos = p;
    }
    const start = Math.max(0, bestPos - 55);
    const slice = (start > 0 ? '…' : '') + text.slice(start, start + 190) + (start + 190 < text.length ? '…' : '');
    let html = escapeHtml(slice);
    for (const t of terms) {
      if (t.length < 2) continue;
      html = html.replace(new RegExp(`(${escapeRe(t)})`, 'gi'), '<mark>$1</mark>');
    }
    return html;
  }

  async function runSearch(query) {
    if (!searchResults) return;
    const q = query.trim().toLowerCase();
    if (!q) {
      searchResults.innerHTML =
        '<div class="search-empty">Type to search across all 14 chapters, Appendices A–E, 182 sections, 48 figures, and 44 December 2026 updates.</div>';
      return;
    }
    const index = await loadSearchIndex();
    const terms = q.split(/\s+/).filter(Boolean);
    const scored = [];
    for (const item of index) {
      const titleLower = `${item.chLabel} ${item.sectionNum} ${item.title}`.toLowerCase();
      const bodyLower = item.text.toLowerCase();
      let score = 0;
      let matchedAll = true;
      for (const t of terms) {
        const inTitle = titleLower.includes(t);
        const inBody = bodyLower.includes(t);
        if (!inTitle && !inBody) {
          matchedAll = false;
          break;
        }
        if (inTitle) score += 12;
        if (inBody) score += 3;
      }
      if (matchedAll) scored.push({ item, score });
    }
    scored.sort((a, b) => b.score - a.score);
    const top = scored.slice(0, 18);
    selectedIdx = 0;

    if (top.length === 0) {
      searchResults.innerHTML = `<div class="search-empty">No matches for “${escapeHtml(query)}”. Try another mathematical term, model name, or chapter topic.</div>`;
      return;
    }

    searchResults.innerHTML = top
      .map(({ item }, idx) => {
        const href = `${rootPrefix}chapters/${item.slug}.html#${item.id}`;
        const snippet = buildSnippet(item.text, terms);
        return `<a class="search-result-item${idx === 0 ? ' is-selected' : ''}" href="${href}">
          <div class="search-result-head">
            <span class="search-result-ch">${escapeHtml(item.chLabel)}</span>
            <span>${item.sectionNum ? `${escapeHtml(item.sectionNum)} ` : ''}${escapeHtml(item.title)}</span>
          </div>
          <div class="search-result-snippet">${snippet}</div>
        </a>`;
      })
      .join('');
  }

  function openSearch() {
    if (!searchModal) return;
    closeAllModals();
    searchModal.classList.add('is-open');
    loadSearchIndex();
    setTimeout(() => {
      searchInput?.focus();
      searchInput?.select();
    }, 30);
    runSearch(searchInput?.value || '');
  }

  document.querySelectorAll('[data-open-search]').forEach((btn) => {
    btn.addEventListener('click', openSearch);
  });

  if (searchInput) {
    searchInput.addEventListener('input', () => runSearch(searchInput.value));
    searchInput.addEventListener('keydown', (e) => {
      const items = [...searchResults.querySelectorAll('.search-result-item')];
      if (!items.length) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        selectedIdx = (selectedIdx + 1) % items.length;
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        selectedIdx = (selectedIdx - 1 + items.length) % items.length;
      } else if (e.key === 'Enter') {
        e.preventDefault();
        items[selectedIdx]?.click();
        return;
      } else {
        return;
      }
      items.forEach((el, i) => el.classList.toggle('is-selected', i === selectedIdx));
      items[selectedIdx]?.scrollIntoView({ block: 'nearest' });
    });
  }

  /* ---------- Bookmarks Drawer ---------- */
  const bookmarksList = document.getElementById('bookmarks-list');

  function renderBookmarks() {
    const list = readJson(STORAGE.bookmarks, []);
    const isCurrentBookmarked = currentSlug && list.some((b) => b.slug === currentSlug && !b.hash);
    document.querySelectorAll('[data-bookmark-current]').forEach((btn) => {
      btn.classList.toggle('is-active', Boolean(isCurrentBookmarked));
      btn.textContent = isCurrentBookmarked ? '★ Bookmarked' : '☆ Bookmark chapter';
    });

    if (!bookmarksList) return;
    if (!list.length) {
      bookmarksList.innerHTML =
        '<div class="search-empty">No bookmarks saved yet. Use “Bookmark chapter” on any chapter to build your personal study list.</div>';
      return;
    }
    bookmarksList.innerHTML = list
      .map(
        (b, idx) => `<div class="bookmark-item">
        <a class="bookmark-link" href="${rootPrefix}chapters/${b.slug}.html${b.hash ? '#' + b.hash : ''}">
          ${escapeHtml(b.title)}
          <span class="bookmark-sub">${escapeHtml(b.label)}</span>
        </a>
        <button type="button" class="icon-btn" data-remove-bm="${idx}" aria-label="Remove bookmark">✕</button>
      </div>`
      )
      .join('');

    bookmarksList.querySelectorAll('[data-remove-bm]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cur = readJson(STORAGE.bookmarks, []);
        cur.splice(Number(btn.dataset.removeBm), 1);
        writeJson(STORAGE.bookmarks, cur);
        renderBookmarks();
      });
    });
  }

  document.querySelectorAll('[data-bookmark-current]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!currentSlug) return;
      const list = readJson(STORAGE.bookmarks, []);
      const idx = list.findIndex((b) => b.slug === currentSlug && !b.hash);
      if (idx >= 0) {
        list.splice(idx, 1);
      } else {
        list.unshift({
          slug: currentSlug,
          hash: '',
          title: currentTitle || currentSlug,
          label: document.body.dataset.chapterLabel || 'Chapter',
        });
      }
      writeJson(STORAGE.bookmarks, list);
      renderBookmarks();
    });
  });

  document.querySelectorAll('[data-open-bookmarks]').forEach((btn) => {
    btn.addEventListener('click', () => {
      closeAllModals();
      renderBookmarks();
      bookmarksModal?.classList.add('is-open');
    });
  });

  document.querySelectorAll('[data-open-settings]').forEach((btn) => {
    btn.addEventListener('click', () => {
      closeAllModals();
      settingsModal?.classList.add('is-open');
    });
  });

  renderBookmarks();

  /* ---------- Keyboard Shortcuts ---------- */
  document.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    const typing = tag === 'INPUT' || tag === 'TEXTAREA' || document.activeElement?.isContentEditable;

    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openSearch();
      return;
    }
    if (e.key === 'Escape') {
      closeAllModals();
      toggleSidebar(false);
      return;
    }
    if (lightbox?.classList.contains('is-open')) {
      if (e.key === 'ArrowLeft') openLightbox((activeFigIdx - 1 + figures.length) % figures.length);
      if (e.key === 'ArrowRight') openLightbox((activeFigIdx + 1) % figures.length);
      return;
    }
    if (typing) return;

    if (e.key === '/') {
      e.preventDefault();
      openSearch();
    } else if (e.key === '[') {
      const prev = document.querySelector('a.pager-card.is-prev');
      if (prev) window.location.href = prev.href;
    } else if (e.key === ']') {
      const next = document.querySelector('a.pager-card.is-next');
      if (next) window.location.href = next.href;
    }
  });

  /* ---------- Interactive Chapter Self-Check Quiz ---------- */
  const quizSection = document.getElementById('chapter-quiz');
  if (quizSection && currentSlug) {
    const QUIZ_KEY = 'seas6505_quiz_scores';
    const cards = Array.from(quizSection.querySelectorAll('.quiz-q-card'));
    const scorePill = document.getElementById('quiz-score-pill');
    const resetBtn = quizSection.querySelector('[data-quiz-reset]');

    function loadScores() {
      return readJson(QUIZ_KEY, {});
    }
    function updateScoreDisplay(correctCount, answeredCount) {
      if (!scorePill) return;
      if (answeredCount > 0) {
        scorePill.textContent = `Score: ${correctCount} / ${cards.length}`;
        const saved = loadScores();
        const prevBest = Number(saved[currentSlug] || 0);
        if (correctCount > prevBest) {
          saved[currentSlug] = correctCount;
          writeJson(QUIZ_KEY, saved);
        }
      } else {
        const best = loadScores()[currentSlug];
        scorePill.textContent = typeof best === 'number' ? `Best: ${best} / ${cards.length}` : `${cards.length} Questions`;
      }
    }

    function tally() {
      let correct = 0;
      let answered = 0;
      cards.forEach((card) => {
        if (card.dataset.answered === 'true') {
          answered += 1;
          if (card.dataset.isCorrect === 'true') correct += 1;
        }
      });
      updateScoreDisplay(correct, answered);
    }

    cards.forEach((card) => {
      const answerIdx = Number(card.dataset.answer);
      const explain = card.dataset.explain || '';
      const feedback = card.querySelector('.quiz-feedback');
      const labels = Array.from(card.querySelectorAll('.quiz-option'));

      labels.forEach((lbl) => {
        const input = lbl.querySelector('input[type="radio"]');
        if (!input) return;
        input.addEventListener('change', () => {
          const picked = Number(input.value);
          const ok = picked === answerIdx;
          card.dataset.answered = 'true';
          card.dataset.isCorrect = ok ? 'true' : 'false';

          labels.forEach((l) => {
            l.classList.remove('is-correct', 'is-wrong');
            const v = Number(l.querySelector('input')?.value);
            if (v === answerIdx) l.classList.add('is-correct');
            else if (v === picked && !ok) l.classList.add('is-wrong');
          });

          if (feedback) {
            feedback.hidden = false;
            feedback.className = `quiz-feedback ${ok ? 'is-correct' : 'is-wrong'}`;
            feedback.innerHTML = `<strong>${ok ? '✓ Correct.' : '✕ Not quite.'}</strong> ${escapeHtml(explain)}`;
          }
          tally();
        });
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        cards.forEach((card) => {
          delete card.dataset.answered;
          delete card.dataset.isCorrect;
          card.querySelectorAll('input[type="radio"]').forEach((inp) => { inp.checked = false; });
          card.querySelectorAll('.quiz-option').forEach((l) => l.classList.remove('is-correct', 'is-wrong'));
          const fb = card.querySelector('.quiz-feedback');
          if (fb) {
            fb.hidden = true;
            fb.textContent = '';
          }
        });
        tally();
      });
    }

    tally();
  }
})();
