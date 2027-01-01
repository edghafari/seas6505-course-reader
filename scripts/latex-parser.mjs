import katex from 'katex';

const KATEX_MACROS = {
  '\\argmin': '\\operatorname*{arg\\,min}',
  '\\argmax': '\\operatorname*{arg\\,max}',
  '\\tr': '\\operatorname{tr}',
  '\\diag': '\\operatorname{diag}',
  '\\rank': '\\operatorname{rank}',
  '\\sign': '\\operatorname{sign}',
  '\\softmax': '\\operatorname{softmax}',
  '\\ReLU': '\\operatorname{ReLU}',
  '\\Var': '\\operatorname{Var}',
  '\\Cov': '\\operatorname{Cov}',
  '\\E': '\\mathbb{E}',
  '\\R': '\\mathbb{R}',
};

export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function stripHtml(html) {
  return html
    .replace(/<span class="katex-mathml">[\s\S]*?<\/span>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&thinsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

export function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64) || 'section';
}

function stripComments(tex) {
  return tex
    .split('\n')
    .map((line) => {
      let out = '';
      for (let i = 0; i < line.length; i++) {
        if (line[i] === '%' && (i === 0 || line[i - 1] !== '\\')) {
          break;
        }
        out += line[i];
      }
      return out;
    })
    .join('\n');
}

function readBalanced(str, startIdx, openChar = '{', closeChar = '}') {
  let i = startIdx;
  while (i < str.length && /\s/.test(str[i])) i++;
  if (str[i] !== openChar) return null;
  let depth = 0;
  const contentStart = i + 1;
  for (let j = i; j < str.length; j++) {
    const ch = str[j];
    if (ch === '\\') {
      j++; // skip escaped char
      continue;
    }
    if (ch === openChar) depth++;
    else if (ch === closeChar) {
      depth--;
      if (depth === 0) {
        return { content: str.slice(contentStart, j), endIdx: j + 1 };
      }
    }
  }
  throw new Error(`Unbalanced ${openChar}${closeChar} near: ${str.slice(startIdx, startIdx + 80)}`);
}

function findEnvEnd(str, envName, bodyStart) {
  const openToken = `\\begin{${envName}}`;
  const closeToken = `\\end{${envName}}`;
  let depth = 1;
  let pos = bodyStart;
  while (pos < str.length) {
    const nextOpen = str.indexOf(openToken, pos);
    const nextClose = str.indexOf(closeToken, pos);
    if (nextClose === -1) {
      throw new Error(`Missing \\end{${envName}} near: ${str.slice(bodyStart, bodyStart + 80)}`);
    }
    if (nextOpen !== -1 && nextOpen < nextClose) {
      depth++;
      pos = nextOpen + openToken.length;
    } else {
      depth--;
      if (depth === 0) {
        return { body: str.slice(bodyStart, nextClose), endIdx: nextClose + closeToken.length };
      }
      pos = nextClose + closeToken.length;
    }
  }
  throw new Error(`Unclosed environment ${envName}`);
}

export function renderMath(latex, displayMode = false) {
  const cleaned = latex.trim();
  return katex.renderToString(cleaned, {
    displayMode,
    macros: { ...KATEX_MACROS },
    throwOnError: true,
    strict: 'ignore',
    trust: false,
  });
}

function splitTopLevelRows(body) {
  const rows = [];
  let cur = '';
  let depth = 0;
  let inMath = false;
  let i = 0;
  while (i < body.length) {
    const ch = body[i];
    if (ch === '$' && (i === 0 || body[i - 1] !== '\\')) {
      inMath = !inMath;
      cur += ch;
      i++;
      continue;
    }
    if (!inMath && ch === '{' && (i === 0 || body[i - 1] !== '\\')) {
      depth++;
      cur += ch;
      i++;
      continue;
    }
    if (!inMath && ch === '}' && (i === 0 || body[i - 1] !== '\\')) {
      depth = Math.max(0, depth - 1);
      cur += ch;
      i++;
      continue;
    }
    if (!inMath && depth === 0 && ch === '\\' && body[i + 1] === '\\') {
      // Optional \\[3pt] spacing
      let next = i + 2;
      while (next < body.length && body[next] === ' ') next++;
      if (body[next] === '[') {
        const opt = readBalanced(body, next, '[', ']');
        if (opt) next = opt.endIdx;
      }
      rows.push(cur.trim());
      cur = '';
      i = next;
      continue;
    }
    cur += ch;
    i++;
  }
  if (cur.trim()) rows.push(cur.trim());
  return rows;
}

function splitTopLevelCells(row) {
  const cells = [];
  let cur = '';
  let depth = 0;
  let inMath = false;
  let i = 0;
  while (i < row.length) {
    const ch = row[i];
    if (ch === '\\') {
      cur += row.slice(i, i + 2);
      i += 2;
      continue;
    }
    if (ch === '$') {
      inMath = !inMath;
      cur += ch;
      i++;
      continue;
    }
    if (!inMath && ch === '{') depth++;
    else if (!inMath && ch === '}') depth = Math.max(0, depth - 1);
    else if (!inMath && depth === 0 && ch === '&') {
      cells.push(cur.trim());
      cur = '';
      i++;
      continue;
    }
    cur += ch;
    i++;
  }
  cells.push(cur.trim());
  return cells;
}

function applyTypography(text) {
  return text
    .replace(/``/g, '“')
    .replace(/''/g, '”')
    .replace(/`/g, '‘')
    .replace(/'/g, '’')
    .replace(/---/g, '—')
    .replace(/--/g, '–')
    .replace(/~/g, '\u00A0');
}

function renderInline(str, ctx) {
  let out = '';
  let buf = '';
  const flushBuf = () => {
    if (buf) {
      out += escapeHtml(applyTypography(buf));
      buf = '';
    }
  };

  let i = 0;
  while (i < str.length) {
    const ch = str[i];

    // Inline math $...$
    if (ch === '$') {
      flushBuf();
      let j = i + 1;
      while (j < str.length) {
        if (str[j] === '\\') {
          j += 2;
          continue;
        }
        if (str[j] === '$') break;
        j++;
      }
      if (j >= str.length) {
        throw new Error(`Unclosed inline math near: ${str.slice(i, i + 80)}`);
      }
      const mathSrc = str.slice(i + 1, j);
      out += renderMath(mathSrc, false);
      ctx.mathCount++;
      i = j + 1;
      continue;
    }

    // Group {...} (e.g. {\small ...})
    if (ch === '{') {
      const grp = readBalanced(str, i, '{', '}');
      if (grp) {
        flushBuf();
        out += renderInline(grp.content, ctx);
        i = grp.endIdx;
        continue;
      }
    }

    if (ch === '\\') {
      const next = str[i + 1];
      if (!next) {
        i++;
        continue;
      }

      // Escaped single-char symbols and accents
      if (next === '%') { buf += '%'; i += 2; continue; }
      if (next === '&') { buf += '&'; i += 2; continue; }
      if (next === '$') { buf += '$'; i += 2; continue; }
      if (next === '_') { buf += '_'; i += 2; continue; }
      if (next === '#') { buf += '#'; i += 2; continue; }
      if (next === '{') { buf += '{'; i += 2; continue; }
      if (next === '}') { buf += '}'; i += 2; continue; }
      if (next === ',') { flushBuf(); out += '&thinsp;'; i += 2; continue; }
      if (next === ' ') { buf += ' '; i += 2; continue; }
      if (next === '\\') {
        flushBuf();
        let after = i + 2;
        if (str[after] === '[') {
          const opt = readBalanced(str, after, '[', ']');
          if (opt) after = opt.endIdx;
        }
        out += '<br>';
        i = after;
        continue;
      }

      // Accents: \"o, \'e, etc.
      if (next === '"' || next === "'" || next === '`' || next === '^' || next === '~') {
        const letter = str[i + 2];
        const accentMap = {
          '"': { a: 'ä', e: 'ë', i: 'ï', o: 'ö', u: 'ü', A: 'Ä', E: 'Ë', I: 'Ï', O: 'Ö', U: 'Ü' },
          "'": { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú', A: 'Á', E: 'É', I: 'Í', O: 'Ó', U: 'Ú' },
          '`': { a: 'à', e: 'è', i: 'ì', o: 'ò', u: 'ù' },
          '^': { a: 'â', e: 'ê', i: 'î', o: 'ô', u: 'û' },
          '~': { n: 'ñ', a: 'ã', o: 'õ' },
        };
        if (letter && accentMap[next]?.[letter]) {
          buf += accentMap[next][letter];
          i += 3;
          continue;
        }
      }

      // Display math \[ ... \] occurring inline within text
      if (next === '[') {
        flushBuf();
        const end = str.indexOf('\\]', i + 2);
        if (end === -1) throw new Error(`Unclosed \\[ near: ${str.slice(i, i + 80)}`);
        const mathSrc = str.slice(i + 2, end).trim();
        out += renderDisplayMathBlock(mathSrc, null, ctx);
        i = end + 2;
        continue;
      }

      // Named commands
      const m = str.slice(i + 1).match(/^([a-zA-Z]+)/);
      if (m) {
        const cmd = m[1];
        let pos = i + 1 + cmd.length;

        if (cmd === 'pe') {
          flushBuf();
          const arg = readBalanced(str, pos);
          out += `<span class="pe-text">${renderInline(arg.content, ctx)}</span>`;
          ctx.peCount++;
          i = arg.endIdx;
          continue;
        }
        if (cmd === 'textbf') {
          flushBuf();
          const arg = readBalanced(str, pos);
          out += `<strong>${renderInline(arg.content, ctx)}</strong>`;
          i = arg.endIdx;
          continue;
        }
        if (cmd === 'emph' || cmd === 'textit') {
          flushBuf();
          const arg = readBalanced(str, pos);
          out += `<em>${renderInline(arg.content, ctx)}</em>`;
          i = arg.endIdx;
          continue;
        }
        if (cmd === 'texttt') {
          flushBuf();
          const arg = readBalanced(str, pos);
          out += `<code class="inline-code">${escapeHtml(arg.content.replace(/\\_/g, '_').replace(/\\&/g, '&').replace(/\\%/g, '%'))}</code>`;
          i = arg.endIdx;
          continue;
        }
        if (cmd === 'href') {
          flushBuf();
          const urlArg = readBalanced(str, pos);
          const textArg = readBalanced(str, urlArg.endIdx);
          const cleanUrl = urlArg.content.replace(/\\_/g, '_').replace(/\\&/g, '&').replace(/\\%/g, '%').trim();
          out += `<a class="reader-ext-link" href="${escapeHtml(cleanUrl)}" target="_blank" rel="noopener noreferrer">${renderInline(textArg.content, ctx)}</a>`;
          i = textArg.endIdx;
          continue;
        }
        if (cmd === 'ref') {
          flushBuf();
          const arg = readBalanced(str, pos);
          out += `[[REF:${arg.content.trim()}]]`;
          i = arg.endIdx;
          continue;
        }
        if (cmd === 'label') {
          const arg = readBalanced(str, pos);
          if (ctx.captureLabels) ctx.captureLabels.push(arg.content.trim());
          i = arg.endIdx;
          continue;
        }
        if (cmd === 'S') {
          buf += '§';
          // consume optional {} or trailing space if followed by space
          if (str.slice(pos, pos + 2) === '{}') pos += 2;
          i = pos;
          continue;
        }
        if (cmd === 'textbar') {
          buf += '|';
          if (str.slice(pos, pos + 2) === '{}') pos += 2;
          i = pos;
          continue;
        }
        if (cmd === 'texteuro') {
          buf += '€';
          if (str.slice(pos, pos + 2) === '{}') pos += 2;
          i = pos;
          continue;
        }
        if (cmd === 'LaTeX') {
          buf += 'LaTeX';
          if (str.slice(pos, pos + 2) === '{}') pos += 2;
          i = pos;
          continue;
        }
        if (cmd === 'thesection') {
          buf += ctx.isAppendix
            ? String.fromCharCode(64 + ctx.secNum)
            : `${ctx.chapNum}.${ctx.secNum}`;
          if (str.slice(pos, pos + 2) === '{}') pos += 2;
          i = pos;
          continue;
        }
        if (cmd === 'thesubsection') {
          buf += ctx.isAppendix
            ? `${String.fromCharCode(64 + ctx.secNum)}.${ctx.subsecNum}`
            : `${ctx.chapNum}.${ctx.secNum}.${ctx.subsecNum}`;
          if (str.slice(pos, pos + 2) === '{}') pos += 2;
          i = pos;
          continue;
        }
        if (cmd === 'small' || cmd === 'footnotesize' || cmd === 'normalsize' || cmd === 'centering' || cmd === 'noindent' || cmd === 'clearpage') {
          while (pos < str.length && str[pos] === ' ') pos++;
          i = pos;
          continue;
        }
        if (cmd === 'Needspace' || cmd === 'needspace' || cmd === 'vspace' || cmd === 'enlargethispage') {
          if (str[pos] === '*') pos++;
          const arg = readBalanced(str, pos);
          i = arg ? arg.endIdx : pos;
          continue;
        }
        if (cmd === 'newline') {
          flushBuf();
          out += '<br>';
          i = pos;
          continue;
        }

        throw new Error(`Unhandled inline LaTeX command \\${cmd} in ${ctx.file}: ${str.slice(i, i + 80)}`);
      }
    }

    buf += ch;
    i++;
  }

  flushBuf();
  return out;
}

function renderDisplayMathBlock(latex, eqTag, ctx, isMultiLineAlign = false) {
  ctx.mathCount++;
  const rendered = renderMath(latex, true);
  const rawEsc = escapeHtml(latex.trim());
  if (eqTag && !isMultiLineAlign) {
    const eqId = `eq-${eqTag.replace(/[^a-zA-Z0-9]+/g, '-')}`;
    return `<div class="equation-block has-num" id="${eqId}" data-latex="${rawEsc}">
  <div class="equation-scroll">${rendered}</div>
  <div class="equation-meta">
    <span class="equation-num">(${eqTag})</span>
    <button type="button" class="copy-latex-btn" title="Copy LaTeX" aria-label="Copy LaTeX for equation ${eqTag}">LaTeX</button>
  </div>
</div>`;
  }
  return `<div class="equation-block${isMultiLineAlign ? ' is-align' : ''}" data-latex="${rawEsc}">
  <div class="equation-scroll">${rendered}</div>
  <div class="equation-meta">
    <button type="button" class="copy-latex-btn" title="Copy LaTeX" aria-label="Copy LaTeX">LaTeX</button>
  </div>
</div>`;
}

function parseTabular(body, ctx) {
  // Split at \midrule if present to distinguish thead vs tbody
  let cleaned = body
    .replace(/\\toprule/g, '')
    .replace(/\\bottomrule/g, '')
    .replace(/\\endhead/g, '')
    .trim();

  let headPart = '';
  let bodyPart = cleaned;
  const midIdx = cleaned.indexOf('\\midrule');
  if (midIdx !== -1) {
    headPart = cleaned.slice(0, midIdx).trim();
    bodyPart = cleaned.slice(midIdx + '\\midrule'.length).trim();
  }

  const headRows = headPart ? splitTopLevelRows(headPart).filter(Boolean) : [];
  const bodyRows = splitTopLevelRows(bodyPart).filter(Boolean);

  let html = '<div class="table-scroll"><table class="reader-table">';
  if (headRows.length) {
    html += '<thead>';
    for (const row of headRows) {
      const cells = splitTopLevelCells(row);
      html += '<tr>' + cells.map((c) => `<th>${renderInline(c, ctx)}</th>`).join('') + '</tr>';
    }
    html += '</thead>';
  }
  html += '<tbody>';
  for (const row of bodyRows) {
    const cells = splitTopLevelCells(row);
    html += '<tr>' + cells.map((c) => `<td>${renderInline(c, ctx)}</td>`).join('') + '</tr>';
  }
  html += '</tbody></table></div>';
  return html;
}

function renderTableEnv(body, ctx) {
  ctx.tableNum++;
  const tableLabelNum = ctx.isAppendix ? `App.${ctx.tableNum}` : `${ctx.chapNum}.${ctx.tableNum}`;
  const tableId = `tab-${tableLabelNum.replace(/[^a-zA-Z0-9]+/g, '-')}`;

  // Extract caption
  let captionHtml = '';
  let work = body;
  const capIdx = work.indexOf('\\caption');
  if (capIdx !== -1) {
    const arg = readBalanced(work, capIdx + '\\caption'.length);
    if (arg) {
      const prevCap = ctx.captureLabels;
      ctx.captureLabels = [];
      captionHtml = renderInline(arg.content, ctx);
      for (const lbl of ctx.captureLabels) {
        ctx.labels[lbl] = { num: tableLabelNum, id: tableId, chapterSlug: ctx.slug, kind: 'Table' };
      }
      ctx.captureLabels = prevCap;
      work = work.slice(0, capIdx) + work.slice(arg.endIdx);
    }
  }

  // Find tabularx or tabular inside
  let innerHtml = '';
  const tabMatch = work.match(/\\begin\{(tabularx|tabular)\}/);
  if (tabMatch) {
    const envName = tabMatch[1];
    let pos = tabMatch.index + tabMatch[0].length;
    if (envName === 'tabularx') {
      const wArg = readBalanced(work, pos);
      pos = wArg.endIdx;
    }
    const colArg = readBalanced(work, pos);
    pos = colArg.endIdx;
    const endInfo = findEnvEnd(work, envName, pos);
    innerHtml = parseTabular(endInfo.body, ctx);
  }

  ctx.tables.push({
    id: tableId,
    num: tableLabelNum,
    caption: stripHtml(captionHtml),
  });

  return `<figure class="reader-table-figure" id="${tableId}">
  ${innerHtml}
  ${captionHtml ? `<figcaption><span class="fig-label">Table ${tableLabelNum}:</span> ${captionHtml}</figcaption>` : ''}
</figure>`;
}

function parseList(body, tag, ctx) {
  // Split on \item (top-level relative to nested lists)
  const items = [];
  let pos = 0;
  let depth = 0;
  let curStart = -1;

  while (pos < body.length) {
    if (body.startsWith('\\begin{itemize}', pos) || body.startsWith('\\begin{enumerate}', pos)) {
      depth++;
      pos += 15;
      continue;
    }
    if (body.startsWith('\\end{itemize}', pos) || body.startsWith('\\end{enumerate}', pos)) {
      depth--;
      pos += 13;
      continue;
    }
    if (depth === 0 && body.startsWith('\\item', pos) && !/[a-zA-Z]/.test(body[pos + 5] || '')) {
      if (curStart !== -1) {
        items.push(body.slice(curStart, pos).trim());
      }
      pos += 5;
      // Optional \item[...]
      while (pos < body.length && body[pos] === ' ') pos++;
      if (body[pos] === '[') {
        const opt = readBalanced(body, pos, '[', ']');
        if (opt) pos = opt.endIdx;
      }
      curStart = pos;
      continue;
    }
    pos++;
  }
  if (curStart !== -1) {
    items.push(body.slice(curStart).trim());
  }

  const lis = items.map((item) => {
    // Check if item contains block-level elements
    if (/\\begin\{(itemize|enumerate|equation|align|gather|update|exercise|table)|\\\[/.test(item)) {
      return `<li>${parseBlocks(item, ctx)}</li>`;
    }
    return `<li>${renderInline(item, ctx)}</li>`;
  });
  return `<${tag} class="reader-list">${lis.join('\n')}</${tag}>`;
}

function parseBlocks(src, ctx) {
  const blocks = [];
  let i = 0;
  let paraBuf = '';

  const flushPara = () => {
    const trimmed = paraBuf.trim();
    paraBuf = '';
    if (!trimmed) return;
    // Split on double newlines into paragraphs
    const parts = trimmed.split(/\n\s*\n+/);
    for (const part of parts) {
      const p = part.trim();
      if (!p) continue;
      const html = renderInline(p, ctx).trim();
      if (html) {
        // Detect if entire paragraph is a single display block or pure PE
        const hasPe = html.includes('class="pe-text"');
        blocks.push(`<p${hasPe ? ' class="has-pe"' : ''}>${html}</p>`);
        // Append plain text to current section search corpus
        if (ctx.currentSection) {
          ctx.currentSection.text += ' ' + stripHtml(html);
        }
      }
    }
  };

  while (i < src.length) {
    // Keep inline math $...$ verbatim inside paraBuf so \begin{smallmatrix}/\begin{pmatrix} inside $...$ aren't parsed as block envs
    if (src[i] === '$' && (i === 0 || src[i - 1] !== '\\')) {
      let j = i + 1;
      while (j < src.length) {
        if (src[j] === '\\') {
          j += 2;
          continue;
        }
        if (src[j] === '$') break;
        j++;
      }
      if (j < src.length) {
        paraBuf += src.slice(i, j + 1);
        i = j + 1;
        continue;
      }
    }

    // Skip standalone layout commands
    if (src.startsWith('\\clearpage', i)) {
      flushPara();
      i += '\\clearpage'.length;
      continue;
    }
    if (src.startsWith('\\Needspace', i) || src.startsWith('\\needspace', i)) {
      flushPara();
      const arg = readBalanced(src, i + '\\Needspace'.length);
      i = arg ? arg.endIdx : i + '\\Needspace'.length;
      continue;
    }
    if (src.startsWith('\\enlargethispage', i)) {
      flushPara();
      let pos = i + '\\enlargethispage'.length;
      if (src[pos] === '*') pos++;
      const arg = readBalanced(src, pos);
      i = arg ? arg.endIdx : pos;
      continue;
    }
    if (src.startsWith('\\pbhead', i) && !/[a-zA-Z]/.test(src[i + 7] || '')) {
      flushPara();
      const arg = readBalanced(src, i + 7);
      const headHtml = renderInline(arg.content, ctx);
      blocks.push(`<h4 class="pb-head">${headHtml}</h4>`);
      if (ctx.currentSection) {
        ctx.currentSection.text += ' ' + stripHtml(headHtml);
      }
      i = arg.endIdx;
      continue;
    }

    // \section{...}
    if (src.startsWith('\\section', i) && !/[a-zA-Z]/.test(src[i + 8] || '')) {
      flushPara();
      let pos = i + 8;
      let starred = false;
      if (src[pos] === '*') { starred = true; pos++; }
      const arg = readBalanced(src, pos);
      let numStr = '';
      if (!starred) {
        ctx.secNum++;
        ctx.subsecNum = 0;
        if (ctx.isAppendix) {
          numStr = String.fromCharCode(64 + ctx.secNum); // A, B, C, D, E
        } else {
          numStr = `${ctx.chapNum}.${ctx.secNum}`;
        }
      }
      const titleHtml = renderInline(arg.content, ctx);
      const titlePlain = stripHtml(titleHtml);
      const secId = `sec-${numStr ? numStr.toLowerCase().replace(/\./g, '-') + '-' : ''}${slugify(titlePlain)}`;
      const secEntry = {
        level: 2,
        num: numStr,
        title: titlePlain,
        titleHtml,
        id: secId,
        text: titlePlain,
      };
      ctx.sections.push(secEntry);
      ctx.currentSection = secEntry;

      blocks.push(`<h2 class="reader-h2" id="${secId}">${numStr ? `<span class="sec-num">${numStr}</span> ` : ''}${titleHtml}<a class="heading-anchor" href="#${secId}" aria-label="Link to section ${escapeHtml(titlePlain)}">#</a></h2>`);
      i = arg.endIdx;
      continue;
    }

    // \subsection{...}
    if (src.startsWith('\\subsection', i) && !/[a-zA-Z]/.test(src[i + 11] || '')) {
      flushPara();
      let pos = i + 11;
      let starred = false;
      if (src[pos] === '*') { starred = true; pos++; }
      const arg = readBalanced(src, pos);
      let numStr = '';
      if (!starred) {
        ctx.subsecNum++;
        if (ctx.isAppendix) {
          numStr = `${String.fromCharCode(64 + ctx.secNum)}.${ctx.subsecNum}`;
        } else {
          numStr = `${ctx.chapNum}.${ctx.secNum}.${ctx.subsecNum}`;
        }
      }
      const titleHtml = renderInline(arg.content, ctx);
      const titlePlain = stripHtml(titleHtml);
      const secId = `sec-${numStr ? numStr.toLowerCase().replace(/\./g, '-') + '-' : ''}${slugify(titlePlain)}`;
      const secEntry = {
        level: 3,
        num: numStr,
        title: titlePlain,
        titleHtml,
        id: secId,
        text: titlePlain,
      };
      ctx.sections.push(secEntry);
      ctx.currentSection = secEntry;

      blocks.push(`<h3 class="reader-h3" id="${secId}">${numStr ? `<span class="sec-num">${numStr}</span> ` : ''}${titleHtml}<a class="heading-anchor" href="#${secId}" aria-label="Link to subsection ${escapeHtml(titlePlain)}">#</a></h3>`);
      i = arg.endIdx;
      continue;
    }

    // \FIG or \FIGH
    if ((src.startsWith('\\FIGH', i) && !/[a-zA-Z]/.test(src[i + 5] || '')) ||
        (src.startsWith('\\FIG', i) && !/[a-zA-Z]/.test(src[i + 4] || ''))) {
      flushPara();
      let pos = src.startsWith('\\FIGH', i) ? i + 5 : i + 4;
      let width = '0.98';
      while (pos < src.length && src[pos] === ' ') pos++;
      if (src[pos] === '[') {
        const opt = readBalanced(src, pos, '[', ']');
        width = opt.content.trim();
        pos = opt.endIdx;
      }
      const fileArg = readBalanced(src, pos);
      const capArg = readBalanced(src, fileArg.endIdx);

      ctx.figNum++;
      const figNumStr = ctx.isAppendix ? `App.${ctx.figNum}` : `${ctx.chapNum}.${ctx.figNum}`;
      const figId = `fig-${figNumStr.replace(/[^a-zA-Z0-9]+/g, '-')}`;

      const prevCap = ctx.captureLabels;
      ctx.captureLabels = [];
      const captionHtml = renderInline(capArg.content, ctx);
      for (const lbl of ctx.captureLabels) {
        ctx.labels[lbl] = { num: figNumStr, id: figId, chapterSlug: ctx.slug, kind: 'Figure' };
      }
      ctx.captureLabels = prevCap;

      const filePath = fileArg.content.trim();
      const captionPlain = stripHtml(captionHtml);
      ctx.figures.push({
        id: figId,
        num: figNumStr,
        src: filePath,
        caption: captionPlain,
      });
      if (ctx.currentSection) {
        ctx.currentSection.text += ` Figure ${figNumStr} ${captionPlain}`;
      }

      const widthPct = Math.min(100, Math.round(parseFloat(width) * 100) || 100);
      blocks.push(`<figure class="reader-figure" id="${figId}" data-fig-num="Figure ${figNumStr}" data-fig-src="../${escapeHtml(filePath)}" data-fig-caption="${escapeHtml(captionPlain)}">
  <button type="button" class="figure-zoom-trigger" aria-label="Zoom Figure ${figNumStr}">
    <img src="../${escapeHtml(filePath)}" alt="Figure ${figNumStr}: ${escapeHtml(captionPlain.slice(0, 180))}" loading="lazy" style="max-width: ${widthPct}%">
    <span class="figure-zoom-hint">Click to enlarge</span>
  </button>
  <figcaption><span class="fig-label">Figure ${figNumStr}:</span> ${captionHtml}</figcaption>
</figure>`);
      i = capArg.endIdx;
      continue;
    }

    // Display math \[ ... \]
    if (src[i] === '\\' && src[i + 1] === '[') {
      flushPara();
      const end = src.indexOf('\\]', i + 2);
      if (end === -1) throw new Error(`Unclosed \\[ in ${ctx.file}`);
      const mathSrc = src.slice(i + 2, end).trim();
      blocks.push(renderDisplayMathBlock(mathSrc, null, ctx));
      i = end + 2;
      continue;
    }

    // Group wrapping a block environment like {\small \begin{longtable}...} or {\small \begin{itemize}...}
    if (src[i] === '{') {
      const grp = readBalanced(src, i, '{', '}');
      if (grp && /\\begin\{(longtable|itemize|enumerate|table|update|plainbox|exercise|equation|align|gather|figure)/.test(grp.content)) {
        flushPara();
        blocks.push(parseBlocks(grp.content.replace(/^\\(?:small|footnotesize|normalsize)\s*/, ''), ctx));
        i = grp.endIdx;
        continue;
      }
    }

    // Environments \begin{...}
    if (src.startsWith('\\begin{', i)) {
      const envArg = readBalanced(src, i + '\\begin'.length);
      const envName = envArg.content.trim();
      let bodyStart = envArg.endIdx;

      // Consume optional/mandatory env arguments before body
      let extraTitle = null;
      if (envName === 'update' || envName === 'infobox') {
        const titleArg = readBalanced(src, bodyStart);
        extraTitle = titleArg.content;
        bodyStart = titleArg.endIdx;
      } else if (envName === 'plainbox') {
        let p = bodyStart;
        while (p < src.length && src[p] === ' ') p++;
        if (src[p] === '[') {
          const opt = readBalanced(src, p, '[', ']');
          if (opt) {
            extraTitle = opt.content;
            bodyStart = opt.endIdx;
          }
        }
      } else if (envName === 'table' || envName === 'figure' || envName === 'itemize' || envName === 'enumerate') {
        let p = bodyStart;
        while (p < src.length && src[p] === ' ') p++;
        if (src[p] === '[') {
          const opt = readBalanced(src, p, '[', ']');
          if (opt) bodyStart = opt.endIdx;
        }
      } else if (envName === 'longtable') {
        const colArg = readBalanced(src, bodyStart);
        bodyStart = colArg.endIdx;
      }

      const endInfo = findEnvEnd(src, envName, bodyStart);
      flushPara();

      if (envName === 'equation') {
        ctx.eqNum++;
        const eqTag = ctx.isAppendix ? `App.${ctx.eqNum}` : `${ctx.chapNum}.${ctx.eqNum}`;
        blocks.push(renderDisplayMathBlock(endInfo.body, eqTag, ctx));
      } else if (envName === 'equation*') {
        blocks.push(renderDisplayMathBlock(endInfo.body, null, ctx));
      } else if (envName === 'align') {
        // Tag each line with chapter-numbered equation tag
        const lines = splitTopLevelRows(endInfo.body).filter((l) => l.trim().length > 0);
        const taggedLines = lines.map((line) => {
          if (/\\(?:nonumber|notag)\b/.test(line)) return line;
          ctx.eqNum++;
          const eqTag = ctx.isAppendix ? `App.${ctx.eqNum}` : `${ctx.chapNum}.${ctx.eqNum}`;
          return `${line} \\tag{${eqTag}}`;
        });
        const alignTex = `\\begin{align}\n${taggedLines.join(' \\\\\n')}\n\\end{align}`;
        blocks.push(renderDisplayMathBlock(alignTex, 'align', ctx, true));
      } else if (envName === 'align*' || envName === 'gather*') {
        const tex = `\\begin{${envName}}\n${endInfo.body.trim()}\n\\end{${envName}}`;
        blocks.push(renderDisplayMathBlock(tex, null, ctx, true));
      } else if (envName === 'update') {
        const rawTitle = extraTitle.trim();
        const fullTitleTex = rawTitle.startsWith('December 2026')
          ? rawTitle
          : `December 2026 Update: ${rawTitle}`;
        const titleHtml = renderInline(fullTitleTex, ctx);
        const titlePlain = stripHtml(titleHtml);
        ctx.updateCount++;
        const updId = `upd-${ctx.chapNum || 'app'}-${ctx.updateCount}`;
        const innerHtml = parseBlocks(endInfo.body, ctx);
        if (ctx.currentSection) {
          ctx.currentSection.text += ` ${titlePlain}`;
        }
        blocks.push(`<aside class="callout callout-update" id="${updId}">
  <div class="callout-header">
    <span class="callout-badge">Dec 2026</span>
    <span class="callout-title">${titleHtml}</span>
    <button type="button" class="callout-toggle" aria-expanded="true" aria-label="Toggle update box">Hide</button>
  </div>
  <div class="callout-body">${innerHtml}</div>
</aside>`);
      } else if (envName === 'plainbox') {
        const rawSubtitle = extraTitle ? extraTitle.trim() : 'Section \\thesection';
        const titleHtml = renderInline(`In Plain English: ${rawSubtitle}`, ctx);
        const titlePlain = stripHtml(titleHtml);
        ctx.plainBoxCount++;
        const pbId = `plain-${ctx.chapNum || 'app'}-${ctx.plainBoxCount}`;
        const innerHtml = parseBlocks(endInfo.body, ctx);
        if (ctx.currentSection) {
          ctx.currentSection.text += ` ${titlePlain}`;
        }
        blocks.push(`<aside class="callout callout-plain" id="${pbId}">
  <div class="callout-header">
    <span class="callout-badge">Plain English</span>
    <span class="callout-title">${titleHtml}</span>
    <button type="button" class="callout-toggle" aria-expanded="true" aria-label="Toggle Plain-English guide">Hide</button>
  </div>
  <div class="callout-body">${innerHtml}</div>
</aside>`);
      } else if (envName === 'infobox') {
        const titleHtml = renderInline(extraTitle.trim(), ctx);
        const innerHtml = parseBlocks(endInfo.body, ctx);
        blocks.push(`<aside class="callout callout-info">
  <div class="callout-header"><span class="callout-title">${titleHtml}</span></div>
  <div class="callout-body">${innerHtml}</div>
</aside>`);
      } else if (envName === 'exercise') {
        ctx.exerciseCount++;
        const innerHtml = parseBlocks(endInfo.body, ctx);
        blocks.push(`<aside class="callout callout-exercise">
  <div class="callout-header">
    <span class="callout-badge">Exercise</span>
    <span class="callout-title">Practice &amp; Verification</span>
  </div>
  <div class="callout-body">${innerHtml}</div>
</aside>`);
      } else if (envName === 'figure') {
        const figBody = endInfo.body;
        const incMatch = figBody.match(/\\includegraphics(?:\[[^\]]*width=([0-9.]+)\\linewidth[^\]]*\])?\{([^}]+)\}/);
        const filePath = incMatch ? incMatch[2].trim() : '';
        const width = incMatch && incMatch[1] ? incMatch[1] : '0.98';
        let captionHtml = '';
        const capIdx = figBody.indexOf('\\caption');
        ctx.figNum++;
        const figNumStr = ctx.isAppendix ? `App.${ctx.figNum}` : `${ctx.chapNum}.${ctx.figNum}`;
        const figId = `fig-${figNumStr.replace(/[^a-zA-Z0-9]+/g, '-')}`;
        const prevCap = ctx.captureLabels;
        ctx.captureLabels = [];
        if (capIdx !== -1) {
          const capArg = readBalanced(figBody, capIdx + '\\caption'.length);
          if (capArg) captionHtml = renderInline(capArg.content, ctx);
        }
        for (const m of figBody.matchAll(/\\label\{([^}]+)\}/g)) {
          if (!ctx.captureLabels.includes(m[1].trim())) ctx.captureLabels.push(m[1].trim());
        }
        for (const lbl of ctx.captureLabels) {
          ctx.labels[lbl] = { num: figNumStr, id: figId, chapterSlug: ctx.slug, kind: 'Figure' };
        }
        ctx.captureLabels = prevCap;
        const captionPlain = stripHtml(captionHtml);
        ctx.figures.push({ id: figId, num: figNumStr, src: filePath, caption: captionPlain });
        if (ctx.currentSection) {
          ctx.currentSection.text += ` Figure ${figNumStr} ${captionPlain}`;
        }
        const widthPct = Math.min(100, Math.round(parseFloat(width) * 100) || 100);
        blocks.push(`<figure class="reader-figure" id="${figId}" data-fig-num="Figure ${figNumStr}" data-fig-src="../${escapeHtml(filePath)}" data-fig-caption="${escapeHtml(captionPlain)}">
  <button type="button" class="figure-zoom-trigger" aria-label="Zoom Figure ${figNumStr}">
    <img src="../${escapeHtml(filePath)}" alt="Figure ${figNumStr}: ${escapeHtml(captionPlain.slice(0, 180))}" loading="lazy" style="max-width: ${widthPct}%">
    <span class="figure-zoom-hint">Click to enlarge</span>
  </button>
  <figcaption><span class="fig-label">Figure ${figNumStr}:</span> ${captionHtml}</figcaption>
</figure>`);
      } else if (envName === 'itemize') {
        blocks.push(parseList(endInfo.body, 'ul', ctx));
      } else if (envName === 'enumerate') {
        blocks.push(parseList(endInfo.body, 'ol', ctx));
      } else if (envName === 'table') {
        blocks.push(renderTableEnv(endInfo.body, ctx));
      } else if (envName === 'longtable') {
        ctx.tableNum++;
        blocks.push(`<figure class="reader-table-figure">${parseTabular(endInfo.body, ctx)}</figure>`);
      } else {
        throw new Error(`Unhandled environment \\begin{${envName}} in ${ctx.file}`);
      }

      i = endInfo.endIdx;
      continue;
    }

    paraBuf += src[i];
    i++;
  }

  flushPara();
  return blocks.join('\n\n');
}

export function splitSingleFileTex(fullTex) {
  const docStart = fullTex.indexOf('\\begin{document}');
  const docEnd = fullTex.lastIndexOf('\\end{document}');
  const docBody = docStart !== -1
    ? fullTex.slice(docStart + '\\begin{document}'.length, docEnd !== -1 ? docEnd : undefined)
    : fullTex;

  const markers = [];
  const re = /\\(CHAPTER|APPENDIX)\{/g;
  let m;
  while ((m = re.exec(docBody)) !== null) {
    markers.push({ kind: m[1], index: m.index });
  }

  const parts = [];
  let chapNum = 0;
  for (let idx = 0; idx < markers.length; idx++) {
    const start = markers[idx].index;
    const end = idx + 1 < markers.length ? markers[idx + 1].index : docBody.length;
    let slice = docBody.slice(start, end).trim();
    // Strip trailing \label{chN-end}
    slice = slice.replace(/\\label\{ch\d+-end\}\s*$/, '').trim();
    const isAppendix = markers[idx].kind === 'APPENDIX';
    chapNum++;
    const slug = isAppendix ? 'appendices' : `ch${String(chapNum).padStart(2, '0')}`;
    parts.push({
      file: `${slug} (single-file)`,
      chapNum,
      slug,
      isAppendix,
      tex: slice,
    });
  }
  return parts;
}

export function parseChapterTex(texSource, { file, chapNum, slug, isAppendix = false }) {
  const cleaned = stripComments(texSource);
  const ctx = {
    file,
    chapNum,
    slug,
    isAppendix,
    secNum: 0,
    subsecNum: 0,
    figNum: 0,
    tableNum: 0,
    eqNum: 0,
    updateCount: 0,
    plainBoxCount: 0,
    exerciseCount: 0,
    peCount: 0,
    mathCount: 0,
    sections: [],
    currentSection: null,
    figures: [],
    tables: [],
    labels: {},
    captureLabels: null,
  };

  let title = '';
  let titleHtml = '';
  let epigraph = '';
  let attribution = '';
  let bodyStart = 0;

  if (isAppendix) {
    const idx = cleaned.indexOf('\\APPENDIX');
    if (idx !== -1) {
      const a1 = readBalanced(cleaned, idx + '\\APPENDIX'.length);
      const a2 = readBalanced(cleaned, a1.endIdx);
      title = 'Appendices A–E';
      titleHtml = 'Appendices A–E';
      epigraph = renderInline(a1.content, ctx);
      attribution = renderInline(a2.content, ctx);
      bodyStart = a2.endIdx;
    }
  } else {
    const idx = cleaned.indexOf('\\CHAPTER');
    if (idx !== -1) {
      const a1 = readBalanced(cleaned, idx + '\\CHAPTER'.length);
      const a2 = readBalanced(cleaned, a1.endIdx);
      const a3 = readBalanced(cleaned, a2.endIdx);
      titleHtml = renderInline(a1.content, ctx);
      title = stripHtml(titleHtml);
      epigraph = renderInline(a2.content, ctx);
      attribution = a3.content.trim() ? renderInline(a3.content, ctx) : '';
      bodyStart = a3.endIdx;
    }
  }

  const bodyTex = cleaned.slice(bodyStart);
  const html = parseBlocks(bodyTex, ctx);
  const plainText = stripHtml(html);
  const wordCount = plainText.split(/\s+/).filter(Boolean).length;
  const readingMinutes = Math.max(3, Math.round(wordCount / 210));

  return {
    chapNum,
    slug,
    isAppendix,
    title,
    titleHtml,
    epigraph,
    attribution,
    html,
    sections: ctx.sections,
    figures: ctx.figures,
    tables: ctx.tables,
    labels: ctx.labels,
    stats: {
      wordCount,
      readingMinutes,
      sections: ctx.sections.length,
      equations: ctx.eqNum,
      mathExprs: ctx.mathCount,
      figures: ctx.figures.length,
      tables: ctx.tables.length,
      updates: ctx.updateCount,
      plainBoxes: ctx.plainBoxCount,
      exercises: ctx.exerciseCount,
      plainEnglish: ctx.peCount,
    },
  };
}
