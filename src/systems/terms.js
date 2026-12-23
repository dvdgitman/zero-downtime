// Glossary links: wraps known DevOps terms in text with hoverable spans.
import { DEVOPS_TERMS } from '../data/terms.js';

export const escHtml = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Build the matchers once (v1 rebuilt 180+ regexes for every line of text).
const MATCHERS = Object.keys(DEVOPS_TERMS)
  .sort((a, b) => b.length - a.length)               // "docker compose" before "docker"
  .map(term => ({
    term,
    rx: new RegExp('(?<![\\w\\-\\.\\u00A7])(' + escHtml(term).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')(?![\\w\\-])', 'g'),
  }));

export function linkTerms(raw) {
  if (!raw) return '';
  let result = escHtml(raw);
  const tokens = [];
  for (const { term, rx } of MATCHERS) {
    result = result.replace(rx, match => {
      tokens.push(`<span class="dt" data-term="${escHtml(term)}">${match}</span>`);
      return `§${tokens.length - 1}§`;
    });
  }
  return result.replace(/§(\d+)§/g, (_, i) => tokens[+i]);
}

export function initTermTooltips() {
  const tip = document.getElementById('dt-tip');
  const show = el => {
    const term = el.dataset.term; const def = DEVOPS_TERMS[term];
    if (!def) return;
    tip.innerHTML = `<strong>${escHtml(term)}</strong>${escHtml(def)}`;
    tip.style.display = 'block';
    const r = el.getBoundingClientRect(); const tipW = 300, tipH = tip.offsetHeight || 150, pad = 6;
    let x = r.left; if (x + tipW > innerWidth - 8) x = Math.max(4, innerWidth - tipW - 8);
    let y = r.bottom + pad; if (y + tipH > innerHeight - 8) y = r.top - tipH - pad; if (y < 4) y = 4;
    tip.style.left = Math.round(x) + 'px'; tip.style.top = Math.round(y) + 'px';
  };
  document.addEventListener('mouseover', e => {
    const el = e.target.closest?.('.dt');
    if (el) show(el); else tip.style.display = 'none';
  });
  // Touch: tap a term to toggle its tooltip (v1 had hover only).
  document.addEventListener('click', e => {
    const el = e.target.closest?.('.dt');
    if (el && matchMedia('(hover: none)').matches) { e.stopPropagation(); show(el); setTimeout(() => (tip.style.display = 'none'), 4000); }
  }, true);
}
