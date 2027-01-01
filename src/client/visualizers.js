/* ==========================================================================
   SEAS 6505 Interactive Quantitative AI Visualizer Studio (14 Live SVG Labs)
   Mounts all 14 labs on visualizers.html AND embeds each chapter's lab inside
   chapters/ch01.html .. chapters/ch14.html via [data-chapter-viz].
   ========================================================================== */
(function () {
  const NAVY = '#033C5A';
  const TEAL = '#0B5D6B';
  const GOLD = '#AA9868';
  const AMBER = '#D97706';
  const RED = '#B91C1C';
  const GREEN = '#15803D';

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function sliderHtml(id, label, min, max, step, val, valText) {
    return `<div class="calc-field">
      <div class="calc-field-top"><span>${label}</span><span id="${id}-val">${valText}</span></div>
      <input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}">
    </div>`;
  }

  function selectHtml(id, label, options) {
    return `<div class="calc-field">
      <div class="calc-field-top"><span>${label}</span></div>
      <select id="${id}">${options.map((o) => `<option value="${o.v}"${o.sel ? ' selected' : ''}>${o.t}</option>`).join('')}</select>
    </div>`;
  }

  const LABS = [
    /* Ch. 1 — Quantitative Foundations: Lp Norm Balls & Vector Projection */
    {
      id: 'ch01',
      group: 'core',
      badge: 'Ch. 1',
      href: 'chapters/ch01.html',
      title: 'Lₚ Norm Geometry (L₁, L₂, L∞) & Vector Projection',
      subtitle: 'Deform the unit ball from sparse L₁ diamond through Euclidean L₂ circle to L∞ square and rotate vector angle θ.',
      mount(el, pfx) {
        el.innerHTML =
          sliderHtml(`${pfx}p`, 'Norm Order (p)', 1, 10, 0.5, 2, 'L₂ (Euclidean)') +
          sliderHtml(`${pfx}ang`, 'Vector Angle θ', 0, 180, 5, 35, '35°') +
          `<svg id="${pfx}svg" viewBox="0 0 320 130" class="viz-svg" aria-label="Lp norm unit ball and projection"></svg>` +
          `<div class="calc-result-banner" id="${pfx}out"></div>`;
        const pEl = document.getElementById(`${pfx}p`), aEl = document.getElementById(`${pfx}ang`);
        const update = () => {
          const p = Number(pEl.value), deg = Number(aEl.value), rad = (deg * Math.PI) / 180;
          const pDisp = p >= 10 ? 'L∞ (Chebyshev)' : p === 1 ? 'L₁ (Lasso / Sparse)' : p === 2 ? 'L₂ (Euclidean)' : `L_${p.toFixed(1)}`;
          document.getElementById(`${pfx}p-val`).textContent = pDisp;
          document.getElementById(`${pfx}ang-val`).textContent = `${deg}° (cos θ = ${Math.cos(rad).toFixed(2)})`;
          const cx = 86, cy = 66, R = 46;
          const pts = Array.from({ length: 121 }, (_, i) => {
            const t = (2 * Math.PI * i) / 120;
            const ct = Math.cos(t), st = Math.sin(t);
            const r = p >= 10
              ? 1 / Math.max(Math.abs(ct), Math.abs(st))
              : 1 / Math.pow(Math.pow(Math.abs(ct), p) + Math.pow(Math.abs(st), p), 1 / p);
            return `${(cx + R * r * ct).toFixed(1)},${(cy - R * r * st).toFixed(1)}`;
          }).join(' ');
          // Projection visual on right half
          const ox = 224, oy = 84, L = 66;
          const vx = ox + L * Math.cos(rad), vy = oy - L * Math.sin(rad);
          const projX = ox + L * Math.cos(rad);
          document.getElementById(`${pfx}svg`).innerHTML = `
            <line x1="${cx - 54}" y1="${cy}" x2="${cx + 54}" y2="${cy}" stroke="currentColor" stroke-opacity="0.2"/>
            <line x1="${cx}" y1="${cy - 54}" x2="${cx}" y2="${cy + 54}" stroke="currentColor" stroke-opacity="0.2"/>
            <polygon fill="${TEAL}" fill-opacity="0.14" stroke="${TEAL}" stroke-width="2.2" points="${pts}"/>
            <text x="${cx}" y="124" text-anchor="middle" font-size="8.5" fill="currentColor" opacity="0.75">Unit Ball ‖x‖ₚ = 1</text>
            <line x1="${ox - 54}" y1="${oy}" x2="${ox + 74}" y2="${oy}" stroke="currentColor" stroke-opacity="0.3"/>
            <line x1="${ox}" y1="${oy}" x2="${ox + L}" y2="${oy}" stroke="${NAVY}" stroke-width="2.4"/>
            <line x1="${ox}" y1="${oy}" x2="${vx.toFixed(1)}" y2="${vy.toFixed(1)}" stroke="${TEAL}" stroke-width="2.6"/>
            <line x1="${vx.toFixed(1)}" y1="${vy.toFixed(1)}" x2="${projX.toFixed(1)}" y2="${oy}" stroke="${GOLD}" stroke-width="1.6" stroke-dasharray="3,2"/>
            <line x1="${ox}" y1="${oy}" x2="${projX.toFixed(1)}" y2="${oy}" stroke="${GOLD}" stroke-width="4" stroke-linecap="round"/>
            <text x="${ox + 10}" y="124" text-anchor="middle" font-size="8.5" fill="currentColor" opacity="0.75">Projection = ‖v‖·cos θ</text>`;
          const v = [Math.cos(rad), Math.sin(rad)];
          const l1 = Math.abs(v[0]) + Math.abs(v[1]);
          const linf = Math.max(Math.abs(v[0]), Math.abs(v[1]));
          document.getElementById(`${pfx}out`).innerHTML =
            `<strong>Unit Vector v:</strong> L₁ = ${l1.toFixed(2)}, L₂ = 1.00, L∞ = ${linf.toFixed(2)} &nbsp;|&nbsp; <strong>Scalar Projection onto u:</strong> ${Math.cos(rad).toFixed(3)}`;
        };
        [pEl, aEl].forEach((x) => x.addEventListener('input', update));
        update();
      },
    },

    /* Ch. 2 — Distributions, CLT & Hypothesis Testing Power */
    {
      id: 'ch02',
      group: 'core',
      badge: 'Ch. 2',
      href: 'chapters/ch02.html',
      title: 'Central Limit Theorem, p-Value & Statistical Power',
      subtitle: 'Increase sample size n to shrink standard error σ/√n and watch statistical power (1 − β) surge.',
      mount(el, pfx) {
        el.innerHTML =
          sliderHtml(`${pfx}n`, 'Sample Size (n)', 10, 400, 10, 60, 'n = 60') +
          sliderHtml(`${pfx}d`, 'True Effect Size (δ / σ)', 0.1, 1.0, 0.05, 0.35, 'δ = 0.35σ') +
          `<svg id="${pfx}svg" viewBox="0 0 320 120" class="viz-svg" aria-label="Null vs Alternative sampling distributions"></svg>` +
          `<div class="calc-result-banner" id="${pfx}out"></div>`;
        const nEl = document.getElementById(`${pfx}n`), dEl = document.getElementById(`${pfx}d`);
        const erf = (x) => {
          const s = x < 0 ? -1 : 1, ax = Math.abs(x);
          const t = 1 / (1 + 0.3275911 * ax);
          const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-ax * ax);
          return s * y;
        };
        const phi = (z) => 0.5 * (1 + erf(z / Math.SQRT2));
        const update = () => {
          const n = Number(nEl.value), delta = Number(dEl.value);
          document.getElementById(`${pfx}n-val`).textContent = `n = ${n}`;
          document.getElementById(`${pfx}d-val`).textContent = `δ = ${delta.toFixed(2)}σ`;
          const se = 1 / Math.sqrt(n);
          const zCrit = 1.96;
          const zShift = delta / se;
          const power = (1 - phi(zCrit - zShift)) * 100;
          const W = 320, H = 120, padL = 16, padR = 14, padT = 16, padB = 22;
          const xs = Array.from({ length: 101 }, (_, i) => -3.2 + (i / 100) * 9.2);
          const g = (x, m) => Math.exp(-0.5 * (x - m) ** 2);
          const toX = (x) => padL + ((x + 3.2) / 9.2) * (W - padL - padR);
          const toPts = (m) => xs.map((x) => `${toX(x).toFixed(1)},${(H - padB - g(x, m) * (H - padT - padB)).toFixed(1)}`).join(' ');
          const xCrit = toX(zCrit);
          document.getElementById(`${pfx}svg`).innerHTML = `
            <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="currentColor" stroke-opacity="0.28"/>
            <line x1="${xCrit.toFixed(1)}" y1="${padT}" x2="${xCrit.toFixed(1)}" y2="${H - padB}" stroke="${RED}" stroke-width="1.8" stroke-dasharray="3,2"/>
            <polyline fill="none" stroke="${NAVY}" stroke-width="2.2" points="${toPts(0)}"/>
            <polyline fill="none" stroke="${TEAL}" stroke-width="2.5" points="${toPts(Math.min(5.2, zShift))}"/>
            <text x="${padL + 2}" y="12" font-size="8.5" fill="${NAVY}" font-weight="700">— H₀ Null</text>
            <text x="${W - 115}" y="12" font-size="8.5" fill="${TEAL}" font-weight="700">— H₁ (z = ${zShift.toFixed(2)})</text>
            <text x="${xCrit.toFixed(1)}" y="${H - 6}" text-anchor="middle" font-size="8.5" fill="${RED}" font-weight="700">z = 1.96 (α=0.05)</text>`;
          const banner = document.getElementById(`${pfx}out`);
          banner.className = 'calc-result-banner ' + (power >= 80 ? 'is-ok' : 'is-bad');
          banner.innerHTML = `<strong>CLT Std Error σ/√n:</strong> ${se.toFixed(3)}σ &nbsp;|&nbsp; <strong>Statistical Power (1−β):</strong> ${power.toFixed(1)}% (${power >= 80 ? '✓ Well-powered ≥80%' : '⚠ Underpowered — raise n'})`;
        };
        [nEl, dEl].forEach((x) => x.addEventListener('input', update));
        update();
      },
    },

    /* Ch. 3 — Supervised Learning: Bias–Variance Tradeoff & Ridge λ */
    {
      id: 'ch03',
      group: 'core',
      badge: 'Ch. 3',
      href: 'chapters/ch03.html',
      title: 'Bias–Variance Tradeoff & Ridge Regularization (λ)',
      subtitle: 'Slide model complexity and L₂ penalty λ to locate the minimum total test error (Bias² + Variance + Noise).',
      mount(el, pfx) {
        el.innerHTML =
          sliderHtml(`${pfx}c`, 'Model Complexity (Polynomial Degree)', 1, 14, 1, 5, 'Degree 5') +
          sliderHtml(`${pfx}lam`, 'Ridge Regularization (λ)', 0, 2.0, 0.1, 0.3, 'λ = 0.3') +
          `<svg id="${pfx}svg" viewBox="0 0 320 120" class="viz-svg" aria-label="Bias-Variance U-curve"></svg>` +
          `<div class="calc-result-banner" id="${pfx}out"></div>`;
        const cEl = document.getElementById(`${pfx}c`), lEl = document.getElementById(`${pfx}lam`);
        const update = () => {
          const deg = Number(cEl.value), lam = Number(lEl.value);
          document.getElementById(`${pfx}c-val`).textContent = `Degree ${deg}`;
          document.getElementById(`${pfx}lam-val`).textContent = `λ = ${lam.toFixed(1)}`;
          const noise = 0.14;
          const biasAt = (d) => 0.95 * Math.exp(-0.38 * (d - 1)) + 0.08 * lam;
          const varAt = (d) => (0.015 * Math.pow(d, 1.85)) / (1 + 1.2 * lam);
          const xs = Array.from({ length: 14 }, (_, i) => i + 1);
          const W = 320, H = 120, padL = 22, padR = 14, padT = 16, padB = 22;
          const toX = (d) => padL + ((d - 1) / 13) * (W - padL - padR);
          const toY = (v) => H - padB - Math.min(1, v / 1.5) * (H - padT - padB);
          const pts = (fn) => xs.map((d) => `${toX(d).toFixed(1)},${toY(fn(d)).toFixed(1)}`).join(' ');
          const b = biasAt(deg), v = varAt(deg), tot = b + v + noise;
          document.getElementById(`${pfx}svg`).innerHTML = `
            <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="currentColor" stroke-opacity="0.28"/>
            <polyline fill="none" stroke="${GOLD}" stroke-width="1.8" stroke-dasharray="4,3" points="${pts(biasAt)}"/>
            <polyline fill="none" stroke="${AMBER}" stroke-width="1.8" stroke-dasharray="3,2" points="${pts(varAt)}"/>
            <polyline fill="none" stroke="${NAVY}" stroke-width="2.6" points="${pts((d) => biasAt(d) + varAt(d) + noise)}"/>
            <line x1="${toX(deg).toFixed(1)}" y1="${padT}" x2="${toX(deg).toFixed(1)}" y2="${H - padB}" stroke="${TEAL}" stroke-width="1.6"/>
            <circle cx="${toX(deg).toFixed(1)}" cy="${toY(tot).toFixed(1)}" r="5" fill="${TEAL}" stroke="#fff" stroke-width="1.5"/>
            <text x="${padL}" y="12" font-size="8.5" fill="${NAVY}" font-weight="700">— Test MSE</text>
            <text x="98" y="12" font-size="8.5" fill="${GOLD}" font-weight="700">--- Bias²</text>
            <text x="164" y="12" font-size="8.5" fill="${AMBER}" font-weight="700">··· Variance</text>
            <text x="${padL}" y="${H - 6}" font-size="8.5" fill="currentColor" opacity="0.7">Underfit (1)</text>
            <text x="${W - 60}" y="${H - 6}" font-size="8.5" fill="currentColor" opacity="0.7">Overfit (14)</text>`;
          document.getElementById(`${pfx}out`).innerHTML =
            `<strong>Bias²:</strong> ${b.toFixed(2)} &nbsp;|&nbsp; <strong>Variance:</strong> ${v.toFixed(2)} &nbsp;|&nbsp; <strong>Total Test MSE:</strong> ${tot.toFixed(2)} (${b > v * 1.8 ? 'Underfitting' : v > b * 1.8 ? 'Overfitting — add λ' : 'Sweet spot'})`;
        };
        [cEl, lEl].forEach((x) => x.addEventListener('input', update));
        update();
      },
    },

    /* Ch. 4 — Deep Neural Networks & Optimization */
    {
      id: 'ch04',
      group: 'deep',
      badge: 'Ch. 4',
      href: 'chapters/ch04.html',
      title: 'Gradient Descent, Momentum (β) & Curvature Stability',
      subtitle: 'Compare vanilla SGD vs. Heavy-Ball Momentum on an ill-conditioned loss valley across learning rates η.',
      mount(el, pfx) {
        el.innerHTML =
          sliderHtml(`${pfx}eta`, 'Learning Rate (η)', 0.05, 1.15, 0.05, 0.35, 'η = 0.35') +
          sliderHtml(`${pfx}mom`, 'Momentum Coefficient (β)', 0.0, 0.92, 0.04, 0.72, 'β = 0.72') +
          `<svg id="${pfx}svg" viewBox="0 0 320 120" class="viz-svg" aria-label="SGD vs Momentum loss trajectory"></svg>` +
          `<div class="calc-result-banner" id="${pfx}out"></div>`;
        const etaEl = document.getElementById(`${pfx}eta`), momEl = document.getElementById(`${pfx}mom`);
        const update = () => {
          const eta = Number(etaEl.value), beta = Number(momEl.value);
          document.getElementById(`${pfx}eta-val`).textContent = `η = ${eta.toFixed(2)}`;
          document.getElementById(`${pfx}mom-val`).textContent = `β = ${beta.toFixed(2)}`;
          const steps = 20, lam = 2.0;
          let xS = 1.0, xM = 1.0, vM = 0.0;
          const lossS = [], lossM = [];
          for (let t = 0; t <= steps; t += 1) {
            lossS.push(Math.min(2.5, xS * xS));
            lossM.push(Math.min(2.5, xM * xM));
            xS = xS - eta * lam * xS;
            vM = beta * vM + lam * xM;
            xM = xM - eta * vM;
          }
          const W = 320, H = 120, padL = 22, padR = 14, padT = 16, padB = 22;
          const toPts = (arr) => arr.map((v, i) => `${(padL + (i / steps) * (W - padL - padR)).toFixed(1)},${(H - padB - (Math.min(2.0, v) / 2.0) * (H - padT - padB)).toFixed(1)}`).join(' ');
          const div = lossS[steps] > 1.2;
          document.getElementById(`${pfx}svg`).innerHTML = `
            <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="currentColor" stroke-opacity="0.28"/>
            <polyline fill="none" stroke="${div ? RED : NAVY}" stroke-width="2.2" points="${toPts(lossS)}"/>
            <polyline fill="none" stroke="${TEAL}" stroke-width="2.4" stroke-dasharray="5,3" points="${toPts(lossM)}"/>
            <text x="${padL + 2}" y="12" font-size="8.5" fill="${div ? RED : NAVY}" font-weight="700">— Vanilla GD</text>
            <text x="${W - 125}" y="12" font-size="8.5" fill="${TEAL}" font-weight="700">--- Momentum (β=${beta.toFixed(2)})</text>
            <text x="${padL}" y="${H - 6}" font-size="8.5" fill="currentColor" opacity="0.7">Epoch 0</text>
            <text x="${W - 48}" y="${H - 6}" font-size="8.5" fill="currentColor" opacity="0.7">Epoch ${steps}</text>`;
          const banner = document.getElementById(`${pfx}out`);
          banner.className = 'calc-result-banner ' + (div ? 'is-bad' : 'is-ok');
          banner.innerHTML = `<strong>Final Loss (Step ${steps}):</strong> GD = ${lossS[steps].toFixed(4)} &nbsp;|&nbsp; Momentum = ${lossM[steps].toFixed(4)} (${div ? 'Diverging — reduce η below 2/λ = 1.0!' : 'Converging smoothly'})`;
        };
        [etaEl, momEl].forEach((x) => x.addEventListener('input', update));
        update();
      },
    },

    /* Ch. 5 — Convolutional Architectures: Receptive Field & Stride */
    {
      id: 'ch05',
      group: 'deep',
      badge: 'Ch. 5',
      href: 'chapters/ch05.html',
      title: 'CNN Receptive Field, Kernel Size & Dilated Convolutions',
      subtitle: 'Stack convolutional layers with dilation d and kernel k to see how the effective receptive field grows.',
      mount(el, pfx) {
        el.innerHTML =
          sliderHtml(`${pfx}L`, 'Conv Layers (L)', 1, 6, 1, 3, '3 layers') +
          sliderHtml(`${pfx}k`, 'Kernel Size (k×k)', 3, 7, 2, 3, '3×3') +
          sliderHtml(`${pfx}dil`, 'Dilation Factor (d)', 1, 3, 1, 1, 'd = 1') +
          `<svg id="${pfx}svg" viewBox="0 0 320 120" class="viz-svg" aria-label="CNN receptive field grid"></svg>` +
          `<div class="calc-result-banner" id="${pfx}out"></div>`;
        const lEl = document.getElementById(`${pfx}L`), kEl = document.getElementById(`${pfx}k`), dEl = document.getElementById(`${pfx}dil`);
        const update = () => {
          const L = Number(lEl.value), k = Number(kEl.value), d = Number(dEl.value);
          document.getElementById(`${pfx}L-val`).textContent = `${L} layers`;
          document.getElementById(`${pfx}k-val`).textContent = `${k}×${k}`;
          document.getElementById(`${pfx}dil-val`).textContent = `d = ${d}`;
          const effK = d * (k - 1) + 1;
          const rf = 1 + L * (effK - 1);
          const paramsStack = L * k * k;
          const paramsSingle = rf * rf;
          const cells = 19, size = 5.2, ox = 20, oy = 11;
          const mid = Math.floor(cells / 2);
          const half = Math.floor(rf / 2);
          let rects = '';
          for (let r = 0; r < cells; r += 1) {
            for (let c = 0; c < cells; c += 1) {
              const inRf = Math.abs(r - mid) <= half && Math.abs(c - mid) <= half;
              const isCenter = r === mid && c === mid;
              const fill = isCenter ? GOLD : inRf ? TEAL : '#CBD5E1';
              rects += `<rect x="${(ox + c * size).toFixed(1)}" y="${(oy + r * size).toFixed(1)}" width="${(size - 0.8).toFixed(1)}" height="${(size - 0.8).toFixed(1)}" rx="0.8" fill="${fill}" fill-opacity="${inRf ? 0.88 : 0.35}"/>`;
            }
          }
          document.getElementById(`${pfx}svg`).innerHTML = rects + `
            <text x="142" y="34" font-size="10.5" fill="${NAVY}" font-weight="700">Effective RF: ${rf} × ${rf} px</text>
            <text x="142" y="54" font-size="9" fill="currentColor">Stacked ${L} × (${k}×${k}) params: ${paramsStack} per ch²</text>
            <text x="142" y="72" font-size="9" fill="currentColor">Single ${rf}×${rf} kernel: ${paramsSingle} per ch²</text>
            <text x="142" y="92" font-size="9.5" fill="${TEAL}" font-weight="700">Parameter Savings: ${(paramsSingle / paramsStack).toFixed(1)}× fewer</text>`;
          document.getElementById(`${pfx}out`).innerHTML =
            `<strong>Receptive Field:</strong> ${rf}×${rf} &nbsp;|&nbsp; <strong>Savings vs. flat ${rf}×${rf} conv:</strong> ${(paramsSingle / paramsStack).toFixed(1)}× fewer weights with ${L} nonlinearities.`;
        };
        [lEl, kEl, dEl].forEach((x) => x.addEventListener('input', update));
        update();
      },
    },

    /* Ch. 6 — SVD & Low-Rank Linear Algebra */
    {
      id: 'ch06',
      group: 'core',
      badge: 'Ch. 6',
      href: 'chapters/ch06.html',
      title: 'SVD Truncation, Compression Ratio & Frobenius Energy',
      subtitle: 'Truncate a matrix to rank k via Eckart–Young to balance memory compression against reconstruction fidelity.',
      mount(el, pfx) {
        el.innerHTML =
          sliderHtml(`${pfx}k`, 'Truncated Rank (k of 16)', 1, 16, 1, 4, 'k = 4') +
          sliderHtml(`${pfx}a`, 'Singular Decay Rate (α)', 0.5, 2.2, 0.1, 1.3, 'α = 1.3') +
          `<svg id="${pfx}svg" viewBox="0 0 320 120" class="viz-svg" aria-label="SVD scree plot"></svg>` +
          `<div class="calc-result-banner" id="${pfx}out"></div>`;
        const kEl = document.getElementById(`${pfx}k`), aEl = document.getElementById(`${pfx}a`);
        const update = () => {
          const k = Number(kEl.value), a = Number(aEl.value);
          document.getElementById(`${pfx}k-val`).textContent = `k = ${k} / 16`;
          document.getElementById(`${pfx}a-val`).textContent = `α = ${a.toFixed(1)}`;
          const sigs = Array.from({ length: 16 }, (_, i) => Math.pow(i + 1, -a));
          const sq = sigs.map((s) => s * s);
          const tot = sq.reduce((x, y) => x + y, 0);
          const kept = sq.slice(0, k).reduce((x, y) => x + y, 0);
          const W = 320, H = 120, padL = 16, padR = 12, padT = 16, padB = 22;
          const bw = (W - padL - padR) / 16 - 3;
          let cum = 0;
          const cumPts = sq.map((e, i) => {
            cum += e;
            return `${(padL + i * ((W - padL - padR) / 16) + bw / 2).toFixed(1)},${(H - padB - (cum / tot) * (H - padT - padB)).toFixed(1)}`;
          }).join(' ');
          const bars = sigs.map((s, i) => {
            const x = padL + i * ((W - padL - padR) / 16);
            const h = s * (H - padT - padB);
            return `<rect x="${x.toFixed(1)}" y="${(H - padB - h).toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="2" fill="${i < k ? TEAL : '#CBD5E1'}"/>`;
          }).join('');
          document.getElementById(`${pfx}svg`).innerHTML = bars +
            `<polyline fill="none" stroke="${GOLD}" stroke-width="2.2" points="${cumPts}"/>` +
            `<text x="${padL}" y="12" font-size="8.5" fill="${TEAL}" font-weight="700">■ Top-${k} Singular Values</text>` +
            `<text x="${W - 115}" y="12" font-size="8.5" fill="${GOLD}" font-weight="700">— Cumulative Energy</text>`;
          document.getElementById(`${pfx}out`).innerHTML =
            `<strong>Energy Captured:</strong> ${((kept / tot) * 100).toFixed(1)}% &nbsp;|&nbsp; <strong>Rel. Frobenius Error:</strong> ${(Math.sqrt(Math.max(0, 1 - kept / tot)) * 100).toFixed(1)}%`;
        };
        [kEl, aEl].forEach((x) => x.addEventListener('input', update));
        update();
      },
    },

    /* Ch. 7 — NLP, Transformers & Scaled Dot-Product Attention */
    {
      id: 'ch07',
      group: 'deep',
      badge: 'Ch. 7',
      href: 'chapters/ch07.html',
      title: 'Scaled Dot-Product Attention & √d_k Softmax Stability',
      subtitle: 'Toggle 1/√d_k scaling across head dimensions d_k to prevent softmax saturation and vanishing attention gradients.',
      mount(el, pfx) {
        const TOKS = ['The', 'model', 'attends', 'to', 'context'];
        const BASE = [0.4, 1.3, 2.2, 0.7, 1.7];
        el.innerHTML =
          sliderHtml(`${pfx}dk`, 'Head Dimension (d_k)', 4, 256, 4, 64, 'd_k = 64') +
          selectHtml(`${pfx}sc`, 'Attention Scaling', [
            { v: 'scaled', t: 'Scaled: softmax(QKᵀ / √d_k) — stable', sel: true },
            { v: 'raw', t: 'Unscaled: softmax(QKᵀ) — saturates as d_k grows!' },
          ]) +
          `<svg id="${pfx}svg" viewBox="0 0 320 116" class="viz-svg" aria-label="Attention weights bar chart"></svg>` +
          `<div class="calc-result-banner" id="${pfx}out"></div>`;
        const dEl = document.getElementById(`${pfx}dk`), sEl = document.getElementById(`${pfx}sc`);
        const update = () => {
          const dk = Number(dEl.value), scaled = sEl.value === 'scaled';
          document.getElementById(`${pfx}dk-val`).textContent = `d_k = ${dk} (√d_k = ${Math.sqrt(dk).toFixed(1)})`;
          const mult = scaled ? 1.0 : Math.sqrt(dk) / 2.5;
          const logits = BASE.map((z) => z * mult);
          const mx = Math.max(...logits);
          const exps = logits.map((z) => Math.exp(z - mx));
          const Z = exps.reduce((a, b) => a + b, 0);
          const probs = exps.map((e) => e / Z);
          const H = -probs.reduce((s, p) => (p > 1e-12 ? s + p * Math.log2(p) : s), 0);
          const rows = probs.map((p, i) => {
            const y = 10 + i * 21;
            const bw = Math.max(2, p * 185);
            return `<text x="6" y="${y + 11}" font-size="9" font-family="monospace" fill="currentColor">${TOKS[i]}</text>` +
              `<rect x="68" y="${y + 2}" width="190" height="12" rx="3" fill="currentColor" fill-opacity="0.09"/>` +
              `<rect x="68" y="${y + 2}" width="${bw.toFixed(1)}" height="12" rx="3" fill="${scaled ? TEAL : RED}"/>` +
              `<text x="264" y="${y + 11}" font-size="9" font-family="monospace" fill="currentColor">${(p * 100).toFixed(1)}%</text>`;
          }).join('');
          document.getElementById(`${pfx}svg`).innerHTML = rows;
          const banner = document.getElementById(`${pfx}out`);
          banner.className = 'calc-result-banner ' + (H > 1.0 ? 'is-ok' : 'is-bad');
          banner.innerHTML = `<strong>Attention Entropy H:</strong> ${H.toFixed(2)} bits &nbsp;|&nbsp; ${H < 0.5 ? 'Collapsed to one-hot argmax — gradients vanish!' : 'Smooth multi-token gradient distribution.'}`;
        };
        [dEl, sEl].forEach((x) => x.addEventListener('input', update));
        update();
      },
    },

    /* Ch. 8 — Probabilistic Generative Modeling: β-VAE ELBO */
    {
      id: 'ch08',
      group: 'deep',
      badge: 'Ch. 8',
      href: 'chapters/ch08.html',
      title: 'β-VAE ELBO Tradeoff: Reconstruction vs. KL Divergence',
      subtitle: 'Sweep β in L = E[log p(x|z)] − β·KL(q(z|x)‖p(z)) to see latent disentanglement vs. posterior collapse.',
      mount(el, pfx) {
        el.innerHTML =
          sliderHtml(`${pfx}beta`, 'KL Weight (β)', 0.1, 6.0, 0.1, 1.0, 'β = 1.0 (Standard VAE)') +
          `<svg id="${pfx}svg" viewBox="0 0 320 120" class="viz-svg" aria-label="VAE reconstruction vs KL rate-distortion curve"></svg>` +
          `<div class="calc-result-banner" id="${pfx}out"></div>`;
        const bEl = document.getElementById(`${pfx}beta`);
        const update = () => {
          const beta = Number(bEl.value);
          document.getElementById(`${pfx}beta-val`).textContent = `β = ${beta.toFixed(1)}`;
          const klAt = (b) => 5.5 / (1 + 1.4 * b);
          const reconAt = (b) => 0.4 + 0.55 * Math.log(1 + 1.2 * b);
          const bs = Array.from({ length: 60 }, (_, i) => 0.1 + (5.9 * i) / 59);
          const W = 320, H = 120, padL = 22, padR = 14, padT = 16, padB = 22;
          const toX = (b) => padL + ((b - 0.1) / 5.9) * (W - padL - padR);
          const toY = (v, maxV) => H - padB - (v / maxV) * (H - padT - padB);
          const klPts = bs.map((b) => `${toX(b).toFixed(1)},${toY(klAt(b), 5.0).toFixed(1)}`).join(' ');
          const recPts = bs.map((b) => `${toX(b).toFixed(1)},${toY(reconAt(b), 2.0).toFixed(1)}`).join(' ');
          const curKl = klAt(beta), curRec = reconAt(beta);
          document.getElementById(`${pfx}svg`).innerHTML = `
            <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="currentColor" stroke-opacity="0.28"/>
            <polyline fill="none" stroke="${TEAL}" stroke-width="2.4" points="${klPts}"/>
            <polyline fill="none" stroke="${AMBER}" stroke-width="2.4" stroke-dasharray="4,3" points="${recPts}"/>
            <line x1="${toX(beta).toFixed(1)}" y1="${padT}" x2="${toX(beta).toFixed(1)}" y2="${H - padB}" stroke="${NAVY}" stroke-width="1.6"/>
            <circle cx="${toX(beta).toFixed(1)}" cy="${toY(curKl, 5.0).toFixed(1)}" r="4.5" fill="${TEAL}"/>
            <circle cx="${toX(beta).toFixed(1)}" cy="${toY(curRec, 2.0).toFixed(1)}" r="4.5" fill="${AMBER}"/>
            <text x="${padL + 2}" y="12" font-size="8.5" fill="${TEAL}" font-weight="700">— Latent KL Rate (nats)</text>
            <text x="${W - 126}" y="12" font-size="8.5" fill="${AMBER}" font-weight="700">--- Recon Distortion</text>`;
          document.getElementById(`${pfx}out`).innerHTML =
            `<strong>KL Rate:</strong> ${curKl.toFixed(2)} nats &nbsp;|&nbsp; <strong>Recon Error:</strong> ${curRec.toFixed(2)} &nbsp;|&nbsp; ${beta > 3.5 ? 'Risk of posterior collapse (blurry outputs).' : beta < 0.4 ? 'Over-expressive latent space (poor sampling).' : 'Balanced ELBO regime.'}`;
        };
        bEl.addEventListener('input', update);
        update();
      },
    },

    /* Ch. 9 — Graph Neural Networks: Message Passing & Oversmoothing */
    {
      id: 'ch09',
      group: 'systems',
      badge: 'Ch. 9',
      href: 'chapters/ch09.html',
      title: 'GNN Message Passing Depth & Dirichlet Oversmoothing',
      subtitle: 'Stack k message-passing layers and watch node embeddings collapse toward a uniform average (Dirichlet energy → 0).',
      mount(el, pfx) {
        el.innerHTML =
          sliderHtml(`${pfx}hops`, 'Message-Passing Layers (K)', 1, 16, 1, 3, 'K = 3 hops') +
          sliderHtml(`${pfx}res`, 'Residual Skip Weight (α)', 0.0, 0.5, 0.05, 0.1, 'α = 0.10') +
          `<svg id="${pfx}svg" viewBox="0 0 320 120" class="viz-svg" aria-label="GNN Dirichlet energy decay"></svg>` +
          `<div class="calc-result-banner" id="${pfx}out"></div>`;
        const hEl = document.getElementById(`${pfx}hops`), rEl = document.getElementById(`${pfx}res`);
        const update = () => {
          const K = Number(hEl.value), alpha = Number(rEl.value);
          document.getElementById(`${pfx}hops-val`).textContent = `K = ${K} layers`;
          document.getElementById(`${pfx}res-val`).textContent = `α = ${alpha.toFixed(2)}`;
          const energy = (k) => alpha + (1 - alpha) * Math.pow(0.68, k);
          const W = 320, H = 120, padL = 22, padR = 14, padT = 16, padB = 22;
          const pts = Array.from({ length: 17 }, (_, i) => `${(padL + (i / 16) * (W - padL - padR)).toFixed(1)},${(H - padB - energy(i) * (H - padT - padB)).toFixed(1)}`).join(' ');
          const curE = energy(K);
          const cx = padL + (K / 16) * (W - padL - padR), cy = H - padB - curE * (H - padT - padB);
          document.getElementById(`${pfx}svg`).innerHTML = `
            <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="currentColor" stroke-opacity="0.28"/>
            <polyline fill="none" stroke="${TEAL}" stroke-width="2.6" points="${pts}"/>
            <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="5" fill="${curE < 0.18 ? RED : TEAL}" stroke="#fff" stroke-width="1.5"/>
            <text x="${padL + 2}" y="12" font-size="8.5" fill="${TEAL}" font-weight="700">— Node Feature Diversity (Dirichlet Energy)</text>
            <text x="${padL}" y="${H - 6}" font-size="8.5" fill="currentColor" opacity="0.7">K = 0</text>
            <text x="${W - 44}" y="${H - 6}" font-size="8.5" fill="currentColor" opacity="0.7">K = 16</text>`;
          const banner = document.getElementById(`${pfx}out`);
          banner.className = 'calc-result-banner ' + (curE < 0.18 ? 'is-bad' : 'is-ok');
          banner.innerHTML = `<strong>Retained Node Diversity:</strong> ${(curE * 100).toFixed(1)}% &nbsp;|&nbsp; ${curE < 0.18 ? 'Oversmoothed! Add APPNP residual skip α ≥ 0.15.' : 'Nodes remain distinguishable across clusters.'}`;
        };
        [hEl, rEl].forEach((x) => x.addEventListener('input', update));
        update();
      },
    },

    /* Ch. 10 — Operations Research & Linear Programming Polytope */
    {
      id: 'ch10',
      group: 'systems',
      badge: 'Ch. 10',
      href: 'chapters/ch10.html',
      title: 'Linear Programming Feasible Polytope & Optimal Vertex',
      subtitle: 'Rotate objective weights (c₁, c₂) to watch the Simplex optimum jump cleanly between extreme corner vertices.',
      mount(el, pfx) {
        el.innerHTML =
          sliderHtml(`${pfx}c1`, 'Objective Profit c₁ (Model A)', 1, 10, 1, 6, 'c₁ = 6') +
          sliderHtml(`${pfx}c2`, 'Objective Profit c₂ (Model B)', 1, 10, 1, 4, 'c₂ = 4') +
          `<svg id="${pfx}svg" viewBox="0 0 320 124" class="viz-svg" aria-label="2D Linear Programming feasible region"></svg>` +
          `<div class="calc-result-banner" id="${pfx}out"></div>`;
        const c1El = document.getElementById(`${pfx}c1`), c2El = document.getElementById(`${pfx}c2`);
        const update = () => {
          const c1 = Number(c1El.value), c2 = Number(c2El.value);
          document.getElementById(`${pfx}c1-val`).textContent = `c₁ = ${c1}`;
          document.getElementById(`${pfx}c2-val`).textContent = `c₂ = ${c2}`;
          // Constraints: x1 + x2 <= 8, 2x1 + x2 <= 12, x2 <= 6, x1,x2 >= 0
          // Vertices: (0,0), (6,0), (4,4), (2,6), (0,6)
          const verts = [
            { x: 0, y: 0, l: '(0,0)' }, { x: 6, y: 0, l: '(6,0)' },
            { x: 4, y: 4, l: '(4,4)' }, { x: 2, y: 6, l: '(2,6)' }, { x: 0, y: 6, l: '(0,6)' },
          ];
          let best = verts[0], bestVal = -1;
          verts.forEach((v) => { const val = c1 * v.x + c2 * v.y; if (val > bestVal) { bestVal = val; best = v; } });
          const ox = 36, oy = 104, sc = 14;
          const poly = verts.map((v) => `${(ox + v.x * sc).toFixed(1)},${(oy - v.y * sc).toFixed(1)}`).join(' ');
          const dots = verts.map((v) => {
            const isB = v === best;
            return `<circle cx="${(ox + v.x * sc).toFixed(1)}" cy="${(oy - v.y * sc).toFixed(1)}" r="${isB ? 5.5 : 3}" fill="${isB ? GOLD : NAVY}" stroke="#fff" stroke-width="1.2"/>`;
          }).join('');
          document.getElementById(`${pfx}svg`).innerHTML = `
            <line x1="${ox}" y1="14" x2="${ox}" y2="${oy}" stroke="currentColor" stroke-opacity="0.3"/>
            <line x1="${ox}" y1="${oy}" x2="156" y2="${oy}" stroke="currentColor" stroke-opacity="0.3"/>
            <polygon fill="${TEAL}" fill-opacity="0.18" stroke="${TEAL}" stroke-width="2" points="${poly}"/>
            ${dots}
            <text x="172" y="34" font-size="10" fill="${NAVY}" font-weight="700">Max Z = ${c1}x₁ + ${c2}x₂</text>
            <text x="172" y="54" font-size="9.5" fill="${TEAL}" font-weight="700">Optimal Vertex: ${best.l}</text>
            <text x="172" y="72" font-size="9.5" fill="currentColor">Objective Z* = ${bestVal}</text>
            <text x="172" y="92" font-size="8.5" fill="currentColor" opacity="0.72">s.t. x₁+x₂≤8, 2x₁+x₂≤12, x₂≤6</text>`;
          document.getElementById(`${pfx}out`).innerHTML =
            `<strong>Simplex Optimum:</strong> x* = ${best.l} &nbsp;|&nbsp; <strong>Max Profit Z*:</strong> ${bestVal} (always attained at a corner extreme point).`;
        };
        [c1El, c2El].forEach((x) => x.addEventListener('input', update));
        update();
      },
    },

    /* Ch. 11 — Stochastic Processes: Markov Chain Mixing */
    {
      id: 'ch11',
      group: 'systems',
      badge: 'Ch. 11',
      href: 'chapters/ch11.html',
      title: 'Two-State Markov Chain Mixing & Stationary Distribution',
      subtitle: 'Adjust switching rates (p, q) to watch state probability π(t) converge exponentially at rate |1 − p − q|ᵗ.',
      mount(el, pfx) {
        el.innerHTML =
          sliderHtml(`${pfx}p`, 'Transition P(0 → 1) = p', 0.05, 0.85, 0.05, 0.25, 'p = 0.25') +
          sliderHtml(`${pfx}q`, 'Transition P(1 → 0) = q', 0.05, 0.85, 0.05, 0.15, 'q = 0.15') +
          `<svg id="${pfx}svg" viewBox="0 0 320 120" class="viz-svg" aria-label="Markov chain convergence curve"></svg>` +
          `<div class="calc-result-banner" id="${pfx}out"></div>`;
        const pEl = document.getElementById(`${pfx}p`), qEl = document.getElementById(`${pfx}q`);
        const update = () => {
          const p = Number(pEl.value), q = Number(qEl.value);
          document.getElementById(`${pfx}p-val`).textContent = `p = ${p.toFixed(2)}`;
          document.getElementById(`${pfx}q-val`).textContent = `q = ${q.toFixed(2)}`;
          const pi1 = p / (p + q);
          const lam2 = 1 - p - q;
          const T = 18;
          let cur = 0.0; // start in state 0
          const vals = [cur];
          for (let t = 1; t <= T; t += 1) { cur = cur * (1 - q) + (1 - cur) * p; vals.push(cur); }
          const W = 320, H = 120, padL = 24, padR = 14, padT = 16, padB = 22;
          const yStat = H - padB - pi1 * (H - padT - padB);
          const pts = vals.map((v, i) => `${(padL + (i / T) * (W - padL - padR)).toFixed(1)},${(H - padB - v * (H - padT - padB)).toFixed(1)}`).join(' ');
          document.getElementById(`${pfx}svg`).innerHTML = `
            <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="currentColor" stroke-opacity="0.28"/>
            <line x1="${padL}" y1="${yStat.toFixed(1)}" x2="${W - padR}" y2="${yStat.toFixed(1)}" stroke="${GOLD}" stroke-width="1.8" stroke-dasharray="4,3"/>
            <polyline fill="none" stroke="${TEAL}" stroke-width="2.6" points="${pts}"/>
            <text x="${padL + 4}" y="12" font-size="8.5" fill="${TEAL}" font-weight="700">— P(State 1 at step t)</text>
            <text x="${W - 110}" y="12" font-size="8.5" fill="${GOLD}" font-weight="700">--- Steady π₁* = ${(pi1 * 100).toFixed(0)}%</text>
            <text x="${padL}" y="${H - 6}" font-size="8.5" fill="currentColor" opacity="0.7">t = 0</text>
            <text x="${W - 40}" y="${H - 6}" font-size="8.5" fill="currentColor" opacity="0.7">t = ${T}</text>`;
          document.getElementById(`${pfx}out`).innerHTML =
            `<strong>Stationary π*:</strong> [${((1 - pi1) * 100).toFixed(1)}%, ${(pi1 * 100).toFixed(1)}%] &nbsp;|&nbsp; <strong>2nd Eigenvalue |λ₂|:</strong> ${Math.abs(lam2).toFixed(2)} (spectral gap = ${(1 - Math.abs(lam2)).toFixed(2)})`;
        };
        [pEl, qEl].forEach((x) => x.addEventListener('input', update));
        update();
      },
    },

    /* Ch. 12 — Formal Mathematical Logic: 3-SAT Phase Transition */
    {
      id: 'ch12',
      group: 'systems',
      badge: 'Ch. 12',
      href: 'chapters/ch12.html',
      title: '3-SAT Phase Transition & Verified Reasoning Complexity',
      subtitle: 'Sweep clause-to-variable ratio m/n across the critical threshold 4.26 where SAT solvers hit peak hardness.',
      mount(el, pfx) {
        el.innerHTML =
          sliderHtml(`${pfx}r`, 'Clause-to-Variable Ratio (m / n)', 1.0, 7.0, 0.1, 4.2, 'm/n = 4.2') +
          `<svg id="${pfx}svg" viewBox="0 0 320 120" class="viz-svg" aria-label="3-SAT phase transition curve"></svg>` +
          `<div class="calc-result-banner" id="${pfx}out"></div>`;
        const rEl = document.getElementById(`${pfx}r`);
        const update = () => {
          const r = Number(rEl.value);
          document.getElementById(`${pfx}r-val`).textContent = `m / n = ${r.toFixed(1)}`;
          const pSat = (x) => 1 / (1 + Math.exp(3.4 * (x - 4.26)));
          const hard = (x) => Math.exp(-0.5 * ((x - 4.26) / 0.55) ** 2);
          const xs = Array.from({ length: 61 }, (_, i) => 1.0 + (6.0 * i) / 60);
          const W = 320, H = 120, padL = 22, padR = 14, padT = 16, padB = 22;
          const toX = (x) => padL + ((x - 1.0) / 6.0) * (W - padL - padR);
          const toY = (v) => H - padB - v * (H - padT - padB);
          const satPts = xs.map((x) => `${toX(x).toFixed(1)},${toY(pSat(x)).toFixed(1)}`).join(' ');
          const hardPts = xs.map((x) => `${toX(x).toFixed(1)},${toY(hard(x)).toFixed(1)}`).join(' ');
          const cx = toX(r);
          document.getElementById(`${pfx}svg`).innerHTML = `
            <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="currentColor" stroke-opacity="0.28"/>
            <polyline fill="none" stroke="${TEAL}" stroke-width="2.5" points="${satPts}"/>
            <polyline fill="none" stroke="${RED}" stroke-width="2.2" stroke-dasharray="4,3" points="${hardPts}"/>
            <line x1="${cx.toFixed(1)}" y1="${padT}" x2="${cx.toFixed(1)}" y2="${H - padB}" stroke="${NAVY}" stroke-width="1.6"/>
            <text x="${padL + 2}" y="12" font-size="8.5" fill="${TEAL}" font-weight="700">— P(Satisfiable)</text>
            <text x="${W - 124}" y="12" font-size="8.5" fill="${RED}" font-weight="700">--- Solver Hardness Peak</text>
            <text x="${toX(4.26).toFixed(1)}" y="${H - 6}" text-anchor="middle" font-size="8.5" fill="${RED}" font-weight="700">α_c ≈ 4.26</text>`;
          document.getElementById(`${pfx}out`).innerHTML =
            `<strong>P(SAT):</strong> ${(pSat(r) * 100).toFixed(1)}% &nbsp;|&nbsp; <strong>Regime:</strong> ${Math.abs(r - 4.26) < 0.65 ? 'Critical phase transition — hardest instances for DPLL/CDCL!' : r < 4.26 ? 'Under-constrained (easy SAT).' : 'Over-constrained (quick UNSAT contradiction).'}`;
        };
        rEl.addEventListener('input', update);
        update();
      },
    },

    /* Ch. 13 — PDEs & Scientific ML: 1D Heat Diffusion & CFL Stability */
    {
      id: 'ch13',
      group: 'systems',
      badge: 'Ch. 13',
      href: 'chapters/ch13.html',
      title: '1D Heat Equation Diffusion & CFL Numerical Stability',
      subtitle: 'Evolve u(x, t) under ∂u/∂t = α·∂²u/∂x² and verify the explicit finite-difference CFL bound αΔt/Δx² ≤ 0.5.',
      mount(el, pfx) {
        el.innerHTML =
          sliderHtml(`${pfx}t`, 'Diffusion Time (t)', 0.0, 1.5, 0.05, 0.25, 't = 0.25') +
          sliderHtml(`${pfx}cfl`, 'Mesh Ratio r = αΔt / Δx²', 0.1, 0.75, 0.05, 0.35, 'r = 0.35') +
          `<svg id="${pfx}svg" viewBox="0 0 320 120" class="viz-svg" aria-label="1D heat diffusion profile"></svg>` +
          `<div class="calc-result-banner" id="${pfx}out"></div>`;
        const tEl = document.getElementById(`${pfx}t`), cEl = document.getElementById(`${pfx}cfl`);
        const update = () => {
          const t = Number(tEl.value), r = Number(cEl.value);
          document.getElementById(`${pfx}t-val`).textContent = `t = ${t.toFixed(2)}`;
          document.getElementById(`${pfx}cfl-val`).textContent = `r = ${r.toFixed(2)} (limit 0.50)`;
          const unstable = r > 0.5;
          const xs = Array.from({ length: 61 }, (_, i) => i / 60);
          const u0 = (x) => Math.sin(Math.PI * x) + 0.45 * Math.sin(3 * Math.PI * x);
          const ut = (x) => {
            const base = Math.exp(-Math.PI * Math.PI * 0.15 * t) * Math.sin(Math.PI * x) +
              0.45 * Math.exp(-9 * Math.PI * Math.PI * 0.15 * t) * Math.sin(3 * Math.PI * x);
            return unstable ? base + 0.32 * Math.sin(42 * Math.PI * x) * (r - 0.5) * 4 : base;
          };
          const W = 320, H = 120, padL = 18, padR = 14, padT = 16, padB = 22;
          const toPts = (fn) => xs.map((x) => `${(padL + x * (W - padL - padR)).toFixed(1)},${(H - padB - Math.max(0, Math.min(1.4, fn(x))) / 1.4 * (H - padT - padB)).toFixed(1)}`).join(' ');
          document.getElementById(`${pfx}svg`).innerHTML = `
            <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="currentColor" stroke-opacity="0.28"/>
            <polyline fill="none" stroke="${GOLD}" stroke-width="1.7" stroke-dasharray="4,3" points="${toPts(u0)}"/>
            <polyline fill="none" stroke="${unstable ? RED : TEAL}" stroke-width="2.5" points="${toPts(ut)}"/>
            <text x="${padL + 2}" y="12" font-size="8.5" fill="${GOLD}" font-weight="700">--- Initial u(x,0)</text>
            <text x="${W - 118}" y="12" font-size="8.5" fill="${unstable ? RED : TEAL}" font-weight="700">— u(x, t=${t.toFixed(2)})</text>`;
          const banner = document.getElementById(`${pfx}out`);
          banner.className = 'calc-result-banner ' + (unstable ? 'is-bad' : 'is-ok');
          banner.innerHTML = unstable
            ? `<strong>CFL Violation (r = ${r.toFixed(2)} &gt; 0.50):</strong> High-frequency oscillations explode — shrink Δt or use implicit/PINN solver!`
            : `<strong>Stable Diffusion (r = ${r.toFixed(2)} ≤ 0.50):</strong> High-frequency mode 3π decays 9× faster than fundamental mode π.`;
        };
        [tEl, cEl].forEach((x) => x.addEventListener('input', update));
        update();
      },
    },

    /* Ch. 14 — Trustworthy AI: Differential Privacy (ε) & Utility */
    {
      id: 'ch14',
      group: 'systems',
      badge: 'Ch. 14',
      href: 'chapters/ch14.html',
      title: 'Differential Privacy (ε) Laplace Noise & Utility Tradeoff',
      subtitle: 'Tune privacy budget ε to see Laplace mechanism scale b = Δf/ε and privacy leakage factor eᵋ.',
      mount(el, pfx) {
        el.innerHTML =
          sliderHtml(`${pfx}eps`, 'Privacy Budget (ε)', 0.2, 6.0, 0.2, 1.0, 'ε = 1.0') +
          `<svg id="${pfx}svg" viewBox="0 0 320 120" class="viz-svg" aria-label="Laplace differential privacy distribution"></svg>` +
          `<div class="calc-result-banner" id="${pfx}out"></div>`;
        const eEl = document.getElementById(`${pfx}eps`);
        const update = () => {
          const eps = Number(eEl.value);
          document.getElementById(`${pfx}eps-val`).textContent = `ε = ${eps.toFixed(1)} (eᵋ = ${Math.exp(eps).toFixed(1)}×)`;
          const b = 1 / eps;
          const xs = Array.from({ length: 101 }, (_, i) => -5 + (10 * i) / 100);
          const lap = (x, mu) => Math.exp(-Math.abs(x - mu) / b) / (2 * b);
          const d0 = xs.map((x) => lap(x, 0));
          const d1 = xs.map((x) => lap(x, 1)); // neighboring dataset sensitivity Δf = 1
          const mx = Math.max(...d0);
          const W = 320, H = 120, padL = 16, padR = 14, padT = 16, padB = 22;
          const toPts = (arr) => arr.map((v, i) => `${(padL + (i / 100) * (W - padL - padR)).toFixed(1)},${(H - padB - (v / mx) * (H - padT - padB)).toFixed(1)}`).join(' ');
          document.getElementById(`${pfx}svg`).innerHTML = `
            <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="currentColor" stroke-opacity="0.28"/>
            <polyline fill="none" stroke="${NAVY}" stroke-width="2.4" points="${toPts(d0)}"/>
            <polyline fill="none" stroke="${TEAL}" stroke-width="2.4" stroke-dasharray="4,3" points="${toPts(d1)}"/>
            <text x="${padL + 2}" y="12" font-size="8.5" fill="${NAVY}" font-weight="700">— Dataset D</text>
            <text x="${W - 122}" y="12" font-size="8.5" fill="${TEAL}" font-weight="700">--- Neighbor D′ (Δf=1)</text>`;
          document.getElementById(`${pfx}out`).innerHTML =
            `<strong>Laplace Scale b = 1/ε:</strong> ${b.toFixed(2)} &nbsp;|&nbsp; <strong>Max Ratio eᵋ:</strong> ${Math.exp(eps).toFixed(2)}× (${eps <= 1.0 ? 'Strong privacy' : eps <= 3.0 ? 'Moderate privacy' : 'High utility / weaker privacy'})`;
        };
        eEl.addEventListener('input', update);
        update();
      },
    },
  ];

  // 1. Mount Full Visualizer Studio on visualizers.html
  const studio = document.getElementById('viz-studio');
  if (studio) {
    const grid = document.getElementById('viz-studio-grid');
    const renderStudio = (filter) => {
      grid.innerHTML = '';
      LABS.filter((lab) => filter === 'all' || lab.group === filter).forEach((lab) => {
        const card = document.createElement('section');
        card.className = 'calc-card';
        card.innerHTML = `
          <div class="viz-card-head">
            <span class="resource-pack-badge">${esc(lab.badge)}</span>
            <a class="viz-chapter-link" href="./${lab.href}#chapter-visualizer">Open ${esc(lab.badge)} →</a>
          </div>
          <h2>${esc(lab.title)}</h2>
          <p class="viz-card-sub">${esc(lab.subtitle)}</p>
          <div class="viz-body"></div>`;
        grid.appendChild(card);
        lab.mount(card.querySelector('.viz-body'), `st_${lab.id}_`);
      });
    };
    studio.querySelectorAll('[data-viz-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        studio.querySelectorAll('[data-viz-filter]').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        renderStudio(btn.getAttribute('data-viz-filter') || 'all');
      });
    });
    renderStudio('all');
  }

  // 2. Mount In-Chapter Embedded Visualizer on chapters/ch01.html .. ch14.html
  document.querySelectorAll('[data-chapter-viz]').forEach((host) => {
    const vizId = host.getAttribute('data-chapter-viz');
    const lab = LABS.find((l) => l.id === vizId);
    if (!lab) return;
    const body = host.querySelector('.chapter-viz-body');
    const titleEl = host.querySelector('.chapter-viz-title');
    const subEl = host.querySelector('.chapter-viz-sub');
    if (titleEl) titleEl.textContent = lab.title;
    if (subEl) subEl.textContent = lab.subtitle;
    if (body) lab.mount(body, `ch_${lab.id}_`);
    const toggleBtn = host.querySelector('[data-viz-toggle]');
    if (toggleBtn && body) {
      toggleBtn.addEventListener('click', () => {
        const collapsed = host.classList.toggle('is-collapsed');
        toggleBtn.textContent = collapsed ? 'Show' : 'Hide';
        toggleBtn.setAttribute('aria-expanded', String(!collapsed));
      });
    }
  });
})();
