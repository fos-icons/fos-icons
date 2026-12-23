import { optimize } from 'svgo';
import { catalogEasing } from './catalog-motion.mjs';

const settle = 'cubic-bezier(.22,1,.36,1)';
const returnToRest = (pose, at = '32%') => ({ '0%,10%,64%,100%': 'transform:none;opacity:1', [at]: pose });
const inPlace = (pose, at) => returnToRest(`transform:${pose}`, at);
const stamp = { '0%,8%,42%,100%': 'transform:none;opacity:1', '16%': 'transform:scale(.62);opacity:.28' };
const commit = { '0%,9%,46%,100%': 'transform:none;opacity:1', '17%': 'transform:scale(.76);opacity:.25', '31%': 'transform:scale(1.04);opacity:1' };
const transfer = (x, y) => ({
  '0%,8%': 'transform:none;opacity:1',
  '22%,28%': `transform:translate(${-x * .6}px,${-y * .6}px);opacity:.25`,
  '42%,100%': 'transform:none;opacity:1',
});
const search = { '0%,14%,64%,100%': 'transform:none', '28%': 'transform:translate(-.75px,.5px)', '45%': 'transform:translate(.4px,-.45px)' };
const recipes = {
  '4k': { '0%,8%,45%,100%': 'opacity:1', '20%': 'opacity:.28' },
  hd: { '0%,8%,45%,100%': 'opacity:1', '20%': 'opacity:.28' },
  'arrow-down': transfer(0, 1.65),
  'arrow-left': transfer(-1.65, 0),
  'arrow-right': transfer(1.65, 0),
  'arrow-up': transfer(0, -1.65),
  block: inPlace('rotate(-12deg)'),
  bug: inPlace('rotate(12deg)'),
  clip: inPlace('translateY(-1px) rotate(9deg)'),
  clock: { '0%,10%': 'transform:rotate(0)', '58%,100%': 'transform:rotate(360deg)' },
  code: { '0%,10%,55%,100%': 'transform:none;opacity:1', '22%': 'transform:scaleX(.56);opacity:.55', '39%': 'transform:scaleX(1.06);opacity:1' },
  copy: inPlace('translate(.75px,-.75px)'),
  delete: { '0%,8%,47%,100%': 'transform:none;opacity:1', '24%': 'transform:scale(.5) rotate(-12deg);opacity:.18' },
  dot: commit,
  download: transfer(0, 1.75),
  edit: inPlace('translate(-.75px,.75px) rotate(-9deg)'),
  forward: transfer(1.65, 0),
  hash: stamp,
  home: stamp,
  'indent-left': transfer(-1.4, 0),
  'indent-right': transfer(1.4, 0),
  key: inPlace('rotate(-24deg)'),
  link: inPlace('translate(.6px,-.6px) rotate(-8deg)'),
  list: { '0%,9%': 'clip-path:inset(0 0 0 0)', '16%': 'clip-path:inset(0 0 100% 0)', '43%,100%': 'clip-path:inset(0 0 0 0)' },
  lock: { '0%,12%,65%,100%': 'transform:none', '23%,31%': 'transform:translateY(-1px)', '43%': 'transform:translateY(.25px)' },
  play: transfer(1.5, 0),
  question: { '0%,8%,56%,100%': 'transform:none;opacity:1', '25%': 'transform:rotate(-13deg);opacity:.56' },
  refresh: { '0%,11%': 'transform:rotate(0)', '62%,100%': 'transform:rotate(360deg)' },
  reply: transfer(-1.65, 0),
  rss: { '0%,10%,58%,100%': 'opacity:1', '20%': 'opacity:.2', '32%': 'opacity:1', '44%': 'opacity:.45' },
  search,
  settings: { '0%,10%': 'transform:rotate(0)', '58%,100%': 'transform:rotate(90deg)' },
  shield: stamp,
  sparkle: { '0%,9%,52%,100%': 'transform:none;opacity:1', '18%': 'transform:scale(.48);opacity:.36', '35%': 'transform:scale(1.12);opacity:1' },
  star: { '0%,9%,52%,100%': 'transform:none;opacity:1', '18%': 'transform:scale(.55) rotate(-36deg);opacity:.4', '35%': 'transform:scale(1.1);opacity:1' },
  stop: stamp,
  tag: inPlace('rotate(-15deg)'),
  upload: transfer(0, -1.75),
  user: stamp,
  warning: { '0%,12%,60%,100%': 'transform:none', '22%': 'transform:rotate(-10deg)', '34%': 'transform:rotate(8deg)', '46%': 'transform:rotate(-3deg)' },
  zap: { '0%,8%,24%,44%,100%': 'opacity:1', '16%': 'opacity:.15', '34%': 'opacity:.3' },
};

const el = (name, attributes, children = []) => ({ type: 'element', name, attributes, children });
const isPainted = (node) => node.type === 'element' && !['defs', 'mask', 'clipPath', 'title', 'desc'].includes(node.name);
const isKnockout = (node) => node.name === 'path' && ['fill', 'stroke']
  .some((attr) => ['black', '#000000'].includes(node.attributes[attr]));

const traces = {
  add: ['M3 5H7', 'M5 3V7'],
  remove: ['M2.75 5H7.25'],
  chat: ['M3.5 3.85H7.2', 'M3.5 5.75H5.7'],
  check: ['M2.5 5.1L4.25 6.85L7.5 3.25'],
};

function animationRule(layer, key, frames, { i, geometry = '' }) {
  const speed = 'clamp(0.1,var(--fos-animation-speed,1),10)';
  const delay = i ? ` calc(0.19s / ${speed})` : '';
  const sampled = catalogEasing(key, { type: 'keyframes', ease: settle }, settle);
  return `.${layer}{${geometry}animation:${key} calc(2s / ${speed}) ${settle}${delay} infinite;animation-timing-function:${sampled}}`
    + `@keyframes ${key}{${Object.entries(frames).map(([time, value]) => `${time}{${value}}`).join('')}}`;
}

function drawModifier(drawing, group, { modifier, layer, key, i, box, x, y }) {
  const id = group.find((node) => node.attributes.mask)?.attributes.mask?.match(/^url\(#(.+)\)$/)?.[1];
  const nested = box && group.find((node) => node.name === 'svg');
  const stencil = nested?.children?.find((node) => node.name === 'defs')?.children.find((node) => node.name === 'mask');
  const mask = stencil ?? (id && drawing.children.flatMap((node) => node.children ?? [])
    .find((node) => node.name === 'mask' && node.attributes.id === id));
  const art = mask?.children.find((node) => node.name === 'svg') ?? mask;
  const ink = art?.children.filter(isKnockout);
  if (!ink || ink.length !== 1) throw new Error(`${key}: expected one cutout for ${modifier}`);
  const offset = box ? [0, 0] : [x - 5, y - 5];
  const original = `${layer}-0`;
  ink[0].attributes.class = original;
  const rest = animationRule(original, `${key}-rest`, {
    '0%,8%,52%,100%': 'opacity:1',
    '17%,50%': 'opacity:0',
  }, { i });
  const css = traces[modifier].map((_, j) => animationRule(`${layer}-${j + 1}`, `${key}-draw-${j}`, {
    '0%,8%': 'stroke-dashoffset:1.35;opacity:0',
    [`17%,${22 + j * 14}%`]: 'stroke-dashoffset:1.35;opacity:1',
    [`${35 + j * 14}%,50%`]: 'stroke-dashoffset:0;opacity:1',
    '51%': 'stroke-dashoffset:0;opacity:0',
    '52%,100%': 'stroke-dashoffset:1.35;opacity:0',
  }, { i })).join('');
  const guides = traces[modifier].map((d, j) => el('path', {
    class: `${layer}-${j + 1}`, d, transform: `translate(${offset.join(' ')})`, fill: 'none',
    stroke: 'black', 'stroke-width': modifier === 'chat' ? '.85' : '1.25',
    'stroke-linecap': 'round', 'stroke-linejoin': 'round',
    pathLength: '1', 'stroke-dasharray': '1.35 2', opacity: '0',
  }));
  // Draw into the badge's existing negative space, then return to the exact original path.
  art.children.push(...guides);
  return rest + css;
}

export function scopeArtworkIds(svg, prefix) {
  const walk = (node, visit) => {
    if (node.type !== 'element') return;
    visit(node.attributes);
    for (const child of node.children) walk(child, visit);
  };
  const ids = new Map();
  walk(svg, (attrs) => {
    if (attrs.id) {
      ids.set(attrs.id, `${prefix}-${ids.size}-art`);
      attrs.id = ids.get(attrs.id);
    }
  });
  walk(svg, (attrs) => {
    for (const [key, value] of Object.entries(attrs)) {
      attrs[key] = value.replace(/url\(#([\w-]+)\)/g, (original, id) => ids.has(id) ? `url(#${ids.get(id)})` : original);
    }
  });
}

function badgeGroups(name, svg, count) {
  const top = svg.children.filter(isPainted);
  if (top.length === 2 && top[1].name === 'svg' && count === 1) {
    const badge = top[1];
    return { parent: svg, groups: [[badge]], boxes: [[
      Number(badge.attributes.x), Number(badge.attributes.y), Number(badge.attributes.width), Number(badge.attributes.height),
    ]] };
  }
  // The earlier catalog exports one base mask followed by badge paint and masks.
  if (top.length === 1 && top[0].name === 'g' && top[0].attributes.transform === 'translate(0 0)') {
    const parent = top[0];
    const [base, ...badges] = parent.children.filter(isPainted);
    if (base?.attributes.mask && badges.length && (count === 1 || (count === 2 && badges.length > 1))) {
      const last = badges.at(-1);
      return { parent, groups: count === 1 ? [badges] : [badges.slice(0, -1), [last]] };
    }
  }
  throw new Error(`${name}: cannot identify ${count} separate modifier layers`);
}

const workspaceBadges = {
  block: { '0%,100%': 'opacity:1', '16%,27%': 'opacity:.14', '48%': 'opacity:1' },
  delete: { '0%,100%': 'transform:none;opacity:1', '18%,28%': 'transform:rotate(-12deg);opacity:.2', '48%': 'transform:none;opacity:1' },
  lock: { '0%,10%,76%,100%': 'transform:none', '24%,30%': 'transform:translateY(-.95px)', '43%,62%': 'transform:none' },
  question: { '0%,100%': 'opacity:1', '18%,28%': 'opacity:.18', '50%': 'opacity:1' },
  sparkle: { '0%,100%': 'opacity:1', '14%,20%': 'opacity:.22', '34%,65%': 'opacity:1' },
  stop: { '0%,100%': 'opacity:1', '18%,28%': 'opacity:.18', '48%': 'opacity:1' },
  user: { '0%,100%': 'opacity:1', '16%,26%': 'opacity:.2', '46%': 'opacity:1' },
};

export function animateModifiers(name, svg, composition, { workspace = false } = {}) {
  const modifiers = composition.modifiers ?? [{ name: composition.modifier, position: composition.position }];
  const prefix = `fa-${name}`;
  let composed = false;
  const { data } = optimize(svg, { plugins: [{
    name: 'animate-modifier-artwork',
    fn: (root) => {
      const drawing = root.children.find((node) => node.type === 'element' && node.name === 'svg');
      if (!drawing) throw new Error(`${name}: missing SVG root`);
      const { parent, groups, boxes } = badgeGroups(name, drawing, modifiers.length);
      scopeArtworkIds(drawing, prefix);
      const css = modifiers.map(({ name: modifier, position }, i) => {
        const box = boxes?.[i];
        const x = box ? box[0] + box[2] / 2 : position.endsWith('left') ? 6.25 : 17.75;
        const y = box ? box[1] + box[3] / 2 : position.startsWith('top') ? 6.25 : 17.75;
        const layer = `${prefix}-${i}`;
        const key = `${prefix}-badge-${i}`;
        if (Object.hasOwn(traces, modifier)) return drawModifier(drawing, groups[i], { modifier, layer, key, i, box, x, y });
        const frames = workspace && Object.hasOwn(workspaceBadges, modifier) ? workspaceBadges[modifier]
          : Object.hasOwn(recipes, modifier) ? recipes[modifier] : null;
        if (!frames) throw new Error(`${name}: no motion recipe for ${modifier}`);
        const first = parent.children.indexOf(groups[i][0]);
        const wrapper = el('g', { class: layer }, groups[i]);
        parent.children = parent.children.filter((node) => !groups[i].includes(node));
        parent.children.splice(first, 0, wrapper);
        // clip-path uses the badge bounds; transforms use the pivot in the icon's grid.
        const geometry = modifier === 'list' ? 'transform-box:fill-box;' : `transform-box:view-box;transform-origin:${x}px ${y}px;`;
        return animationRule(layer, key, frames, { i, geometry });
      }).join('');
      drawing.attributes.class = prefix;
      drawing.children.unshift(el('style', {}, [{ type: 'text',
        value: `${css}@media (prefers-reduced-motion:reduce){.${prefix} *{animation:none!important}}`,
      }]));
      composed = true;
    },
  }] });
  if (!composed) throw new Error(`${name}: modifier animation was not generated`);
  return `${data}\n`;
}
