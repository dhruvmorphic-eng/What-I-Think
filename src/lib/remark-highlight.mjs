// Turns ==some text== in markdown into <mark>some text</mark>.
const RE = /==([^=\n]+?)==/g;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function walk(node) {
  if (!node.children) return;
  const out = [];
  for (const child of node.children) {
    if (child.type === 'text' && RE.test(child.value)) {
      RE.lastIndex = 0;
      let last = 0;
      for (const m of child.value.matchAll(RE)) {
        if (m.index > last) out.push({ type: 'text', value: child.value.slice(last, m.index) });
        out.push({ type: 'html', value: `<mark>${esc(m[1])}</mark>` });
        last = m.index + m[0].length;
      }
      if (last < child.value.length) out.push({ type: 'text', value: child.value.slice(last) });
    } else {
      if (child.type !== 'code' && child.type !== 'inlineCode') walk(child);
      out.push(child);
    }
  }
  node.children = out;
}

export default function remarkHighlight() {
  return (tree) => walk(tree);
}
