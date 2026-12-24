// Original synthetic manifests. Each face lists only the scalars it covers.
const latin = {Label: 'ABeé'};
const tea = {...latin, Menu: '茶'};
const full = {...tea, Extension: '𠀀'};
const marks = {...tea, Accent: '\u0301'};
const caseOf = (key, before, after, oldStack, stack, advice) =>
  ({key, before, after, oldStack, stack, advice});

export const cases = [
  caseOf('lostroute','A 茶𠀀','A 茶𠀀',full,tea,
    'Unchanged label, removed fallback. Restore Extension or supply equivalent coverage before release.'),
  caseOf('newcopy','A 茶','A 茶𠀀',tea,tea,
    'New label text exceeds the existing repertoire. Extend coverage and retain the original spelling.'),
  caseOf('legacygap','A 茶𠀀','B 茶𠀀',tea,tea,
    'The missing ideograph predates this edit. Track it explicitly even though the Latin prefix changed.'),
  caseOf('restored','A 茶𠀀','A 茶𠀀',tea,full,
    'The missing scalar has a route again. Keep a screenshot check for the actual rendered label.'),
  caseOf('accentwatch','é','e\u0301',marks,marks,
    'The decomposed accent crosses faces. Inspect mark placement with the actual shaping engine.'),
  caseOf('variantwatch','茶','茶\uFE00',tea,tea,
    'A variation selector requests a sequence. Inspect the intended variant with the target renderer.'),
  caseOf('fallbackok','A','A 茶',latin,tea,
    'Menu covers the added ideograph. Scalar coverage is the only check that passed.')
];

const label = s => 'U+' + s.codePointAt(0).toString(16).toUpperCase().padStart(4,'0');
function trace(text, stack) {
  if (!text.isWellFormed()) throw Error('Unpaired surrogate');
  const rows = [];
  for (const [i,s] of [...text].entries()) {
    if (/^[ \t\n\r]$/u.test(s)) continue;
    const format = /[\u200c\u200d\p{Variation_Selector}]/u.test(s);
    const face = format ? null : Object.keys(stack).find(k => stack[k].includes(s)) ?? null;
    rows.push({i, cp:label(s), face, missing:!format && face===null,
      review:format || /[\p{M}\p{Emoji_Modifier}]/u.test(s)});
  }
  return rows;
}
export function inspect({before,after,oldStack,stack}) {
  const old = trace(before,oldStack), current = trace(after,stack);
  const gaps = rows => new Set(rows.filter(r=>r.missing).map(r=>r.cp));
  const prev = gaps(old), next = gaps(current);
  const blockers = [...next].filter(cp=>!prev.has(cp));
  const debt = [...next].filter(cp=>prev.has(cp));
  const review = current.filter(r=>r.review).map(r=>r.i);
  const decision = blockers.length ? 'BLOCK' : review.length ? 'REVIEW' : debt.length ? 'DEBT' : 'CLEAR';
  return {decision, blockers, debt, review, old, current};
}

export function passage(item) {
  const r = inspect(item);
  const route = rows => rows.map(x=>x.i+' '+x.cp+' '+(x.face ?? (x.missing?'missing':'sequence'))).join(', ');
  return [
    item.key+' '+r.decision+'. '+item.advice,
    'Before '+JSON.stringify(item.before)+': '+route(r.old)+'.',
    'After '+JSON.stringify(item.after)+': '+route(r.current)+'.',
    'Synthetic font fallback fixture. Indices count Unicode scalars from zero. No rendering guarantee.'
  ].join('\n');
}
