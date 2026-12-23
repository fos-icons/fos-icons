#!/usr/bin/env node
/**
 * Build the name maps the fos-icons-migrate skill uses to switch a project
 * from another icon library to Fos Icons.
 *
 *   node scripts/migration-maps.mjs --lucide <lucide-static dir> --heroicons <heroicons dir>
 *   node scripts/migration-maps.mjs --check --lucide … --heroicons …
 *
 * Point each flag at an unpacked npm package (`npm pack lucide-static heroicons`,
 * then untar). The packages are read, never installed or committed.
 *
 * Every map entry records how it was matched, so the skill knows how far to
 * trust it:
 *   exact       the other library uses the same name
 *   alias       the name is one of the Fos icon's manifest aliases
 *   curated     chosen by meaning in CURATED below, for common names that differ
 *   normalized  an alternate design of the same icon: a trailing -2…-9 the other
 *               library uses for variants (trash-2 → trash). Skipped when the
 *               library also has <name>-1, where the number is meaningful
 *               (heading-1…6, clock-1…12).
 *   reordered   the same words in another order (arrow-down-circle → arrow-circle-down)
 *   suggested   best search match over Fos names, aliases and tags; the agent
 *               must confirm it with search_icons before using it
 * Names with no candidate are listed under `unmapped`.
 *
 * Output is deterministic: the same packages and manifest produce identical files.
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'skills/fos-icons-migrate/maps');

function parseArgs(argv) {
  const args = { check: false, lucide: null, heroicons: null };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--check') args.check = true;
    else if (argv[i] === '--lucide') args.lucide = argv[++i];
    else if (argv[i] === '--heroicons') args.heroicons = argv[++i];
    else throw new Error(`Unknown argument: ${argv[i]}`);
  }
  if (!args.lucide || !args.heroicons) throw new Error('Pass --lucide <dir> and --heroicons <dir> (unpacked npm packages).');
  return args;
}

const manifestText = readFileSync(join(ROOT, 'manifest.json'), 'utf8');
const manifest = JSON.parse(manifestText);
const icons = manifest.icons;
const fosNames = new Set(icons.map((icon) => icon.name));
const aliasOf = new Map();
for (const icon of icons) {
  for (const alias of icon.aliases) {
    const key = alias.toLowerCase().replace(/[\s_]+/g, '-');
    if (!aliasOf.has(key)) aliasOf.set(key, icon.name);
  }
}

/**
 * Mappings for common names that differ between libraries, chosen by meaning.
 * Every target must exist (checked at build time). Compare
 * both icons visually before adding one.
 */
const CURATED = {
  lucide: {
    'external-link': 'link-external', 'square-arrow-out-up-right': 'link-external',
    'circle-alert': 'alert-circle', 'alert-circle': 'alert-circle', 'triangle-alert': 'alert-triangle',
    'circle-help': 'help-circle', 'circle-check': 'check-circle', 'circle-x': 'x-circle', 'circle-plus': 'plus-circle',
    'ellipsis': 'dots-horizontal', 'more-horizontal': 'dots-horizontal', 'ellipsis-vertical': 'dots-vertical', 'more-vertical': 'dots-vertical',
    'loader': 'loader-rays', 'loader-circle': 'loader-spinner', 'loader-2': 'loader-spinner',
    'map-pin': 'marker-pin', 'video': 'video-recorder', 'user-plus': 'user-add', 'lock-open': 'unlock', 'house': 'home',
    'refresh-cw': 'refresh', 'rotate-cw': 'rotate-clockwise', 'rotate-ccw': 'rotate-counterclockwise',
    // Compared side by side 2026-12-20 for the Lucide migration page.
    'pencil': 'edit', 'square-pen': 'edit-square', 'chevrons-up-down': 'chevron-selector-vertical',
    'panel-left': 'layout-sidebar-left', 'smartphone': 'mobile-phone', 'dollar-sign': 'currency-dollar',
    'badge-check': 'badge-verified', 'thumbs-up': 'thumb-up', 'thumbs-down': 'thumb-down', 'mic': 'microphone',
    'list': 'list-unordered', 'layout-grid': 'grid-2x2', 'columns-2': 'layout-columns-two',
    'sliders-horizontal': 'settings-sliders', 'navigation': 'navigation-pointer', 'user-round': 'user',
    // Lucide 1.95.0 gap review 2026-12-22: names Fos covers under another name.
    // Found while picking wave 3 (2026-12-22).
    'list-filter': 'filter-lines', 'signal-high': 'signal', 'receipt-text': 'receipt',
    'align-start-vertical': 'align-left', 'align-end-vertical': 'align-right', 'align-start-horizontal': 'align-top',
    'align-end-horizontal': 'align-bottom', 'align-center-horizontal': 'align-middle-horizontal',
    'shield-ban': 'shield-block', 'mouse-pointer-ban': 'cursor-block',
    'bowl-chopsticks': 'noodles',
    'person-running': 'runner', 'person-swimming': 'swimming', 'person-wheelchair': 'wheelchair',
    'person-standing': 'accessibility', 'circle-person-arms-spread': 'accessibility-circle',
    'person-walking-stick': 'person-hiking', 'speech': 'user-voice', 'user-round-group': 'team',
    'camcorder': 'video-recorder', 'card-sim': 'simcard', 'keyboard-music': 'piano',
    'tool-case': 'toolbox', 'bow-arrow': 'archery', 'brick-wall-fire': 'firewall', 'mound-shovel': 'shovel',
    'brush-cleaning': 'broom', 'hammer-ball-peen': 'hammer',
    'milestone': 'signpost', 'tree-deciduous': 'tree', 'mountain-snow': 'mountain',
    'flask-conical': 'beaker', 'eighth-notes': 'music-note', 'aperture': 'camera-lens', 'sport-shoe': 'shoe', 'handbag': 'shopping-bag',
    'user-round-stethoscope': 'person-doctor',
    // Renamed or merged in 1.0.0.
    'panels-left-bottom': 'layout-sidebar-left-bottom', 'panels-right-bottom': 'layout-sidebar-right-bottom',
    'panels-top-bottom': 'layout-rows-three', 'layout-grid-plus': 'apps-square-add',
    'alarm-clock': 'alarm', 'battery': 'battery-empty', 'landmark': 'building-bank', 'lock-keyhole': 'lock',
    'lock-keyhole-open': 'unlock', 'map-pin-plus': 'marker-pin-add', 'messages-circle': 'messages',
    'messages-square': 'messages', 'mouse-pointer-click': 'cursor-click', 'rewind': 'fast-backward',
    'sort-asc': 'arrow-sort-up', 'sort-desc': 'arrow-sort-down', 'stroke-width': 'line-thickness',
    'volume-1': 'volume-min', 'volume-2': 'volume-max', 'weight': 'kettlebell',
    // Badge icons Fos already ships as their own icons.
    'bookmark-plus': 'bookmark-add', 'calendar-arrow-down': 'calendar-download',
    'calendar-arrow-up': 'calendar-upload', 'calendar-cog': 'calendar-settings', 'calendar-plus': 'calendar-add',
    'calendar-plus-2': 'calendar-add', 'calendar-x': 'calendar-remove', 'calendar-x-2': 'calendar-remove',
    'check-check': 'check-done', 'clipboard-plus': 'clipboard-add', 'clipboard-x': 'clipboard-remove',
    'file-cog': 'file-settings', 'file-down': 'file-download', 'file-plus': 'file-add',
    'file-text-sparkles': 'file-sparkles', 'file-x': 'file-remove', 'file-x-2': 'file-remove',
    'folder-down': 'folder-download', 'folder-plus': 'folder-add', 'folder-x': 'folder-remove',
    'message-square-dot': 'message-unread-square', 'monitor-down': 'download-monitor', 'shield-check': 'shield-tick',
    'user-cog': 'settings-user', 'user-pen': 'user-edit', 'user-plus-2': 'user-add', 'user-x': 'user-remove',
    'trending-up': 'trend-up', 'trending-down': 'trend-down', 'playing-card': 'playing-cards', 'playing-cards-fan': 'playing-cards',
    'tags': 'tag', 'trees': 'tree', 'swatch-book': 'swatchbook', 'scissors-square-dashed-bottom': 'scissors-square-dashed',
    'ad': 'letters-ad', 'app-window-mac': 'window',
    'app-window-mac-minus': 'minus-window', 'app-window-mac-plus': 'plus-window', 'app-window-mac-x': 'close-window',
    'app-window-minus': 'minus-window', 'app-window-plus': 'plus-window', 'app-window-x': 'close-window',
    'arrow-big-down': 'arrow-block-down', 'arrow-big-down-dash': 'arrow-block-down-lines',
    'arrow-big-left': 'arrow-block-left', 'arrow-big-left-dash': 'arrow-block-left-lines',
    'arrow-big-right': 'arrow-block-right', 'arrow-big-right-dash': 'arrow-block-right-lines',
    'arrow-big-up': 'arrow-block-up', 'arrow-big-up-dash': 'arrow-block-up-lines', 'arrow-down-a-z': 'sort-a-z-down',
    'arrow-down-narrow-wide': 'arrow-sort-down', 'arrow-down-up': 'arrows-swap-vertical',
    'arrow-down-z-a': 'sort-z-a-down', 'arrow-left-right': 'arrows-swap-horizontal',
    'arrow-right-left': 'arrows-swap-horizontal', 'arrow-up-a-z': 'sort-a-z-up',
    'arrow-up-down': 'arrows-swap-vertical', 'arrow-up-wide-narrow': 'arrow-sort-up', 'arrow-up-z-a': 'sort-z-a-up',
    'arrows-from-axis-vertical': 'unfold-horizontal', 'arrows-to-axis-horizontal': 'fold-vertical',
    'arrows-to-axis-vertical': 'fold-horizontal', 'ban': 'slash-circle',
    'bar-chart-2': 'chart-bar', 'bar-chart-3': 'chart-bar', 'bar-chart-4': 'chart-bar', 'bar-chart-big': 'chart-bar',
    'baseball': 'ball-baseball', 'battery-medium': 'battery-mid', 'bed-double': 'bed', 'bed-single': 'bed',
    'beer': 'beer-mug', 'bell-ring': 'bell-ringing', 'biceps-flexed': 'arm', 'bitcoin': 'currency-bitcoin',
    'bluetooth': 'bluetooth-on', 'bluetooth-connected': 'bluetooth-connect',
    'bluetooth-searching': 'bluetooth-signal', 'book': 'book-closed', 'briefcase-business': 'briefcase',
    'bus-front': 'bus', 'calendar-1': 'calendar-month-1', 'calendar-days': 'calendar-dots',
    'captions': 'closed-captions', 'car-front': 'car', 'car-taxi-front': 'taxi', 'cctv': 'cctv-camera',
    'chart-bar-big': 'chart-bar-horizontal', 'chart-bar-decreasing': 'chart-bar-horizontal',
    'chart-bar-increasing': 'chart-bar-horizontal', 'chart-column-stacked': 'chart-bar-stacked',
    'chart-spline': 'chart-line-smooth', 'chevrons-down-up': 'chevrons-collapse-vertical',
    'chevrons-left-right': 'chevron-selector-horizontal',
    'chevrons-to-axis-horizontal': 'chevrons-collapse-vertical',
    'chevrons-to-axis-vertical': 'chevrons-collapse-horizontal', 'circle-dashed': 'shape-circle-dashed',
    'circle-dashed-check': 'check-circle-broken', 'circle-ellipsis': 'more-circle',
    'circle-euro': 'currency-euro-circle', 'circle-pound-sterling': 'currency-pound-circle',
    'circle-slash-2': 'slash-circle', 'clef-treble': 'music-clef-treble', 'closed-caption': 'closed-captions',
    'cloud-snow': 'cloud-snowing', 'cog': 'settings', 'columns-3': 'layout-columns-three',
    'concierge-bell': 'service-bell', 'construction': 'road-barrier', 'corner-down-left': 'arrow-turn-down-left',
    'corner-down-right': 'arrow-turn-down-right', 'corner-left-down': 'arrow-turn-left-down',
    'corner-left-up': 'arrow-turn-left-up', 'corner-right-down': 'arrow-turn-right-down',
    'corner-right-up': 'arrow-turn-right-up', 'corner-up-left': 'arrow-turn-up-left',
    'corner-up-right': 'arrow-turn-up-right', 'cpu': 'cpu-chip', 'cpu-ai': 'ai-chip', 'cross': 'medical-cross',
    'crosshair': 'target-crosshair', 'dessert': 'ice-cream', 'diff': 'plus-minus', 'disc-album': 'album',
    'door-closed': 'door', 'droplet': 'drop', 'drumstick': 'chicken-leg', 'eclipse': 'moon-eclipse',
    'eighth-note': 'music-note-single', 'ellipse': 'ellipse-horizontal', 'euro': 'currency-euro',
    'face-slightly-frowning': 'face-frown', 'face-slightly-smiling': 'face-smile', 'file-archive': 'file-zip',
    'file-music': 'file-mp3', 'file-output': 'file-export', 'file-spreadsheet': 'file-xls',
    'file-video-2': 'file-mp4', 'folder-archive': 'folder-zip', 'form-input': 'text-input', 'fuel': 'fuel-pump',
    'fullscreen': 'maximize', 'funnel-plus': 'filter-plus', 'gamepad': 'game-controller', 'gamepad-2': 'gaming-pad',
    'gantt-chart-square': 'chart-gantt', 'gap-horizontal': 'spacing-width', 'gap-vertical': 'spacing-height',
    'gauge': 'gauge-square', 'germ': 'virus', 'gpu': 'ai-chip', 'graduation-cap': 'graduation-hat', 'grape': 'grapes',
    'grip': 'dots-grid', 'half-note': 'music-note-half', 'hamburger': 'burger', 'hat-glasses': 'incognito',
    'hd': 'image-hd', 'heading-1': 'heading', 'heading-2': 'heading', 'heading-3': 'heading', 'heading-4': 'heading',
    'heading-5': 'heading', 'heading-6': 'heading', 'hot-air-balloon': 'air-balloon', 'house-wifi': 'home-wifi',
    'indent-increase': 'right-indent', 'indian-rupee': 'currency-rupee', 'japanese-yen': 'currency-yen',
    'key-round': 'key', 'key-square': 'key', 'lambda': 'greek-lambda-square', 'languages': 'translate',
    'lasso': 'cursor-lasso', 'lasso-select': 'cursor-lasso', 'laugh': 'face-happy',
    'layout-panel-left': 'layout-sidebar-left', 'leafy-green': 'salad', 'library-big': 'library',
    'list-sort-ascending': 'sort-lines-ascending', 'list-sort-descending': 'sort-lines-descending',
    'locate': 'target-crosshair', 'locate-fixed': 'target-crosshair', 'mail-send': 'send', 'mars': 'gender-male',
    'martini': 'cocktail', 'memory-stick': 'memory', 'merge': 'arrow-merge',
    'message-circle-more': 'message-dots-circle', 'message-square-more': 'message-dots-square', 'mic-2': 'microphone',
    'microchip': 'cpu-chip', 'moped': 'motorcycle', 'motorbike': 'motorcycle', 'mouse-left': 'mouse-left-click',
    'mouse-pointer': 'cursor', 'mouse-right': 'mouse-right-click', 'move-left': 'arrow-move-left',
    'move-right': 'arrow-move-right', 'navigation-2': 'navigation-pointer', 'notebook-tabs': 'notebook',
    'omega': 'greek-omega-square', 'outdent': 'left-indent', 'paint-bucket': 'paint-pour',
    'panel-bottom': 'layout-bottom-dots', 'panel-bottom-open': 'layout-panel-bottom-open',
    'panel-left-open': 'layout-sidebar-left-open', 'panel-right': 'layout-sidebar-right',
    'panel-right-close': 'layout-sidebar-right-close', 'panel-top-close': 'layout-panel-top-close',
    'parasol': 'beach-umbrella', 'paw-print': 'paw', 'pencil-sparkles': 'edit-sparkles', 'phi': 'greek-phi-square',
    'pi': 'greek-pi-square', 'picture-in-picture': 'picture-in', 'picture-in-picture-2': 'picture-in',
    'pipette': 'eyedropper', 'pound-sterling': 'currency-pound', 'puzzle': 'puzzle-piece', 'radar': 'radar-rings',
    'radio-tower': 'broadcast', 'rectangle-horizontal': 'rectangle-landscape',
    'rectangle-vertical': 'rectangle-portrait', 'recycle': 'trash-recycle', 'refresh-ccw': 'refresh',
    'remove-formatting': 'clear-formatting', 'repeat-1': 'repeat-one', 'rose': 'flower', 'rows-2': 'layout-rows-two',
    'russian-ruble': 'currency-ruble', 'sailboat': 'boat-sail', 'scaling': 'scale', 'scan-eye': 'iris-scan',
    'scan-face': 'face-id', 'scissors-line-dashed': 'scissors-dashed', 'scroll': 'script',
    'send-horizonal': 'send-right', 'separator-horizontal': 'divider',
    'sigma-square': 'greek-sigma-square', 'signpost-big': 'signpost', 'soup': 'bowl', 'spline': 'bezier-curve',
    'split': 'arrow-split', 'spray-can': 'spray', 'sprout': 'seedling', 'squares-exclude': 'shape-exclude',
    'squares-intersect': 'shape-intersect', 'squares-subtract': 'shape-subtract', 'sticker': 'sticker-square',
    'sticky-note': 'note', 'store': 'building-store', 'stretch-horizontal': 'align-stretch-horizontal',
    'stretch-vertical': 'align-stretch-vertical', 'sun-dim': 'sun', 'sun-medium': 'sun', 'sun-snow': 'cloud-sun-snow',
    'swiss-franc': 'currency-franc', 'switch-camera': 'camera-flip', 'test-tubes': 'test-tube',
    'text-cursor-input': 'text-input', 'text-wrap': 'paragraph-wrap', 'thermometer-snowflake': 'thermometer-cold',
    'thermometer-sun': 'thermometer-warm', 'tickets': 'ticket', 'toggle-left': 'toggle-off',
    'toggle-right': 'toggle-on', 'train-front': 'train', 'turkish-lira': 'currency-lira', 'unlink-2': 'link-broken',
    'user-cog-2': 'settings-user', 'user-group': 'users', 'user-round-key': 'user-lock',
    'user-round-pen': 'user-edit', 'user-round-shield': 'shield-user', 'utensils': 'cutlery',
    'utensils-crossed': 'cutlery', 'vault': 'safe', 'venus': 'gender-female', 'venus-and-mars': 'gender-female-male',
    'volleyball': 'ball-volleyball', 'volume': 'volume-min', 'vote': 'ballot', 'wallet-cards': 'credit-cards',
    'watch': 'watch-square', 'waypoints': 'route', 'wine': 'wine-glass', 'workflow': 'agent-workflow',
    'wrench': 'tool',
    // Checked side by side against the full Lucide gap set, 2026-12-23.
    'circle-letter-p': 'parking-circle', 'code-xml': 'code', 'grid': 'grid-lines', 'columns': 'layout-columns-two',
    'rows': 'layout-rows-two', 'indent': 'right-indent', 'indent-decrease': 'left-indent',
    'list-indent-increase': 'right-indent', 'list-indent-decrease': 'left-indent', 'funnel': 'filter',
    'funnel-x': 'filter-x', 'music': 'music-note', 'music-2': 'music-note-single', 'music-3': 'music-note-half',
    'music-4': 'music-note', 'football': 'ball-soccer', 'beach-ball': 'ball-volleyball',
    'circle-question-mark': 'help-circle', 'question-mark': 'help', 'badge-help': 'help-hexagon',
    'text': 'text-align-left', 'text-align-start': 'text-align-left', 'text-align-center': 'align-center',
    'text-align-end': 'text-align-right', 'text-align-justify': 'align-justify', 'kanban-square': 'kanban',
    'square-kanban': 'kanban', 'square-kanban-plus': 'kanban-add', 'sidebar': 'layout-sidebar-left',
    'panel-top': 'layout-columns-header', 'sliders': 'settings-sliders', 'pointer': 'cursor-hand',
    'pointer-off': 'cursor-hand-block', 'hand-pointer': 'cursor-hand', 'mouse-pointer-2': 'cursor', 'pen': 'edit',
    'pen-square': 'edit-square', 'pen-box': 'edit-square', 'pen-line': 'pencil-line', 'person': 'user',
    'calendar-sync': 'calendar-refresh', 'cloud-backup': 'upload-cloud', 'unlock-keyhole': 'unlock',
    'user-x-2': 'user-remove', 'users-round': 'users', 'clock-1': 'clock-hour-1', 'clock-2': 'clock-hour-2',
    'clock-3': 'clock-hour-3', 'clock-4': 'clock', 'clock-5': 'clock-hour-5', 'clock-6': 'clock-hour-6',
    'clock-7': 'clock-hour-7', 'clock-8': 'clock-hour-8', 'clock-9': 'clock-hour-9', 'clock-10': 'clock-hour-10',
    'clock-11': 'clock-hour-11', 'chart-column': 'chart-bar', 'chart-column-big': 'chart-bar',
    'chart-column-increasing': 'chart-bar', 'lens': 'camera-lens', 'armenian-dram': 'currency-dram',
    'azerbaijani-manat': 'currency-manat', 'bangladeshi-taka': 'currency-taka', 'georgian-lari': 'currency-lari',
    'kazakh-tenge': 'currency-tenge', 'nigerian-naira': 'currency-naira', 'philippine-peso': 'currency-peso',
    'circle-dollar-sign': 'currency-dollar-circle', 'badge-dollar-sign': 'badge-dollar',
    'badge-indian-rupee': 'badge-rupee', 'badge-japanese-yen': 'badge-yen', 'badge-pound-sterling': 'badge-pound',
    'badge-russian-ruble': 'badge-ruble', 'badge-swiss-franc': 'badge-franc', 'badge-turkish-lira': 'badge-lira',
    'badge-question-mark': 'help-hexagon', 'badge-alert': 'alert-hexagon', 'badge-exclamation-point': 'alert-hexagon',
    'receipt-indian-rupee': 'receipt-rupee', 'receipt-japanese-yen': 'receipt-yen',
    'receipt-pound-sterling': 'receipt-pound', 'receipt-russian-ruble': 'receipt-ruble',
    'receipt-swiss-franc': 'receipt-franc', 'receipt-turkish-lira': 'receipt-lira', 'arrow-down-az': 'sort-a-z-down',
    'arrow-down-za': 'sort-z-a-down', 'arrow-up-az': 'sort-a-z-up', 'arrow-up-za': 'sort-z-a-up',
    'arrow-down-left-from-circle': 'arrow-circle-out-down-left',
    'arrow-down-right-from-circle': 'arrow-circle-out-down-right',
    'arrow-up-left-from-circle': 'arrow-circle-out-up-left',
    'arrow-up-right-from-circle': 'arrow-circle-out-up-right',
    'arrow-down-left-from-square': 'arrow-square-out-down-left',
    'arrow-down-right-from-square': 'arrow-square-out-down-right',
    'arrow-up-left-from-square': 'arrow-square-out-up-left', 'arrow-up-right-from-square': 'link-external',
    'square-arrow-down-left-exit': 'arrow-square-out-down-left',
    'square-arrow-down-right-exit': 'arrow-square-out-down-right',
    'square-arrow-up-left-exit': 'arrow-square-out-up-left', 'square-arrow-up-right-exit': 'link-external',
    'book-down': 'book-download', 'book-up': 'book-upload', 'book-x': 'book-remove', 'book-marked': 'book-bookmark',
    'book-exclamation-point': 'book-warning', 'circle-check-big': 'check-circle-broken',
    'square-check-big': 'check-square-broken', 'circle-exclamation-point': 'alert-circle',
    'square-exclamation-point': 'alert-square', 'triangle-exclamation-point': 'alert-triangle',
    'octagon-exclamation-point': 'alert-octagon', 'file-exclamation-point': 'file-alert',
    'user-exclamation-point': 'user-warning', 'user-round-exclamation-point': 'user-warning',
    'shield-exclamation-point': 'shield-alert', 'image-exclamation-point': 'image-warning',
    'message-circle-exclamation-point': 'message-alert-circle',
    'message-square-exclamation-point': 'message-alert-square', 'columns-2-plus-left': 'layout-columns-two-add-left',
    'columns-2-plus-right': 'layout-columns-two-add-right', 'rows-2-plus-bottom': 'layout-rows-two-add-bottom',
    'rows-2-plus-top': 'layout-rows-two-add-top', 'columns-3-cog': 'table-settings',
    'door-closed-cog': 'door-settings', 'door-closed-locked': 'door-lock',
    'face-slightly-smiling-plus': 'face-smile-add', 'smile-plus': 'face-smile-add', 'meh': 'face-neutral',
    'file-axis-3-d': 'file-axis-3d', 'axis-3-d': 'axis-3d', 'move-3-d': 'move-3d', 'rotate-3-d': 'rotate-3d',
    'scale-3-d': 'scale-3d', 'printer-3-d': 'printer-3d', 'file-input': 'file-import', 'file-symlink': 'file-export',
    'file-up': 'file-upload', 'file-chart-column': 'file-bar-chart-2', 'file-cog-2': 'file-settings',
    'folder-cog': 'folder-settings', 'folder-cog-2': 'folder-settings', 'folder-key': 'folder-lock',
    'folder-up': 'folder-upload', 'folder-symlink': 'folder-input', 'folder-users': 'folder-user',
    'fork-knife': 'cutlery', 'fork-knife-crossed': 'cutlery', 'git-commit-horizontal': 'git-commit',
    'globe-ban': 'globe-block', 'house-cog': 'home-settings', 'image-minus': 'image-x', 'laptop-minimal': 'laptop',
    'laptop-minimal-check': 'laptop-check', 'laptop-minimal-x': 'laptop-remove', 'grid-2-x-2': 'grid-2x2',
    'grid-3-x-2': 'grid-3x2', 'grid-3x3': 'grid-lines', 'grid-3-x-3': 'grid-lines', 'link-horizontal': 'link',
    'link-horizontal-broken': 'link-broken', 'link-horizontal-off': 'link-off', 'unlink': 'link-broken',
    'map-pin-house': 'marker-pin-home', 'map-pin-pen': 'marker-pin-edit', 'location-edit': 'marker-pin-edit',
    'map-pin-check-inside': 'marker-pin-check', 'map-pin-minus-inside': 'marker-pin-minus',
    'map-pin-plus-inside': 'marker-pin-add', 'map-pin-x-inside': 'marker-pin-x',
    'message-circle-x': 'message-dismiss-circle', 'message-square-x': 'message-dismiss-square',
    'monitor-smartphone': 'monitor-phone', 'navigation-vertical': 'navigation-pointer',
    'navigation-vertical-off': 'navigation-pointer-off', 'package-question-mark': 'package-question',
    'package-arrow-bend-up-left': 'package-reply', 'palmtree': 'palm-tree', 'parking-circle-off': 'parking-off',
    'phone-forwarded': 'phone-forward', 'phone-off': 'phone-hang-up', 'rotate-ccw-key': 'rotate-counterclockwise-key',
    'search-plus': 'zoom-in', 'send-horizontal': 'send-right', 'shield-cog': 'shield-settings',
    'shield-cog-corner': 'shield-settings', 'shrink': 'minimize', 'smartphone-charging': 'mobile-phone-charging',
    'smartphone-nfc': 'mobile-phone-nfc', 'smartphone-user-round': 'mobile-phone-user',
    'square-gantt-chart': 'chart-gantt', 'square-chart-gantt': 'chart-gantt', 'chart-no-axes-gantt': 'chart-gantt',
    'sticky-note-check': 'note-check', 'sticky-note-minus': 'note-minus', 'sticky-note-plus': 'note-add',
    'sticky-note-x': 'note-remove', 'subtitles': 'closed-captions', 'tablet-smartphone': 'tablet-phone',
    'tram-front': 'tram', 'tv-minimal': 'tv', 'tv-minimal-play': 'tv-play', 'university': 'building-bank',
    'user-key': 'user-lock', 'user-question-mark': 'user-question', 'user-round-check': 'user-check',
    'user-round-clock': 'user-clock', 'user-round-cog': 'settings-user', 'user-round-minus': 'user-minus',
    'user-round-plus': 'user-add', 'user-round-question-mark': 'user-question', 'user-round-search': 'user-search',
    'user-round-star': 'user-star', 'user-round-x': 'user-remove', 'wallet-minimal': 'wallet',
    'waves-horizontal': 'waves', 'wifi-sync': 'wifi-refresh', 'earth': 'globe-americas',
    'square-parking': 'letter-p-square', 'parking-square': 'letter-p-square',
  },
  heroicons: {
    'x-mark': 'x', 'magnifying-glass': 'search', 'cog-6-tooth': 'settings', 'cog-8-tooth': 'settings', 'bars-3': 'menu',
    'ellipsis-horizontal': 'dots-horizontal', 'ellipsis-vertical': 'dots-vertical',
    'envelope': 'mail', 'envelope-open': 'mail-open', 'arrow-down-tray': 'download', 'arrow-up-tray': 'upload',
    'arrow-path': 'refresh', 'arrow-top-right-on-square': 'link-external',
    'exclamation-triangle': 'alert-triangle', 'exclamation-circle': 'alert-circle',
    'information-circle': 'info-circle', 'question-mark-circle': 'help-circle',
    'map-pin': 'marker-pin', 'pencil-square': 'edit', 'document': 'file', 'document-text': 'file-text',
    'paper-airplane': 'send', 'user-plus': 'user-add', 'lock-open': 'unlock', 'bolt': 'zap',
    'arrow-right-start-on-rectangle': 'log-out', 'arrow-right-end-on-rectangle': 'log-in',
    'arrow-right-on-rectangle': 'log-out', 'arrow-left-on-rectangle': 'log-in',
    'video-camera': 'video-recorder', 'device-phone-mobile': 'mobile-phone', 'squares-2x2': 'grid-2x2',
  },
};
for (const [library, table] of Object.entries(CURATED)) {
  for (const [from, to] of Object.entries(table)) {
    if (!fosNames.has(to)) throw new Error(`CURATED.${library}['${from}'] → '${to}' is not a Fos icon`);
  }
}

const words = (value) => value.toLowerCase().split(/[\s_-]+/).filter(Boolean);
const index = icons.map((icon) => ({
  name: icon.name,
  nameWords: words(icon.name),
  aliasWords: icon.aliases.map(words),
  tagWords: icon.tags.map(words),
}));

/** Every word must hit; stronger hits (name over alias over tag) score higher. */
function searchFos(term) {
  const terms = words(term).filter((w) => !/^\d+$/.test(w));
  if (!terms.length) return null;
  let best = null;
  for (const entry of index) {
    let score = 0;
    for (const t of terms) {
      if (entry.nameWords.includes(t)) score += 3;
      else if (entry.aliasWords.some((a) => a.includes(t))) score += 2;
      else if (entry.tagWords.some((tag) => tag.includes(t))) score += 1;
      else { score = 0; break; }
    }
    if (!score) continue;
    // Prefer fewer extra words in the Fos name: "user" over "user-badge".
    score -= (entry.nameWords.length - terms.length) * 0.1;
    if (!best || score > best.score || (score === best.score && entry.name < best.name)) best = { name: entry.name, score };
  }
  return best && best.score >= terms.length * 2 ? best.name : null;
}

function direct(name) {
  if (fosNames.has(name)) return { to: name, match: 'exact' };
  if (aliasOf.has(name)) return { to: aliasOf.get(name), match: 'alias' };
  return null;
}

const sortedWords = (name) => name.split('-').sort().join('-');
const byWordSet = new Map(icons.map((icon) => [sortedWords(icon.name), icon.name]));

function mapName(name, library, sourceNames) {
  const hit = direct(name);
  if (hit) return hit;
  const curated = CURATED[library][name];
  if (curated) return { to: curated, match: 'curated' };
  const variant = /^(.+)-([2-9])$/.exec(name);
  if (variant && !sourceNames.has(`${variant[1]}-1`)) {
    const variantHit = direct(variant[1]);
    if (variantHit) return { to: variantHit.to, match: 'normalized' };
  }
  const reordered = byWordSet.get(sortedWords(name));
  if (reordered) return { to: reordered, match: 'reordered' };
  const suggestion = searchFos(name);
  return suggestion ? { to: suggestion, match: 'suggested' } : null;
}

const pascal = (name) => name.split('-').map((part) => part[0].toUpperCase() + part.slice(1)).join('');

function packageInfo(dir) {
  const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
  return `${pkg.name}@${pkg.version}`;
}

function svgNames(dir) {
  return readdirSync(dir).filter((f) => f.endsWith('.svg')).map((f) => f.slice(0, -4));
}

function build(library, source, names, componentFor, usage) {
  const map = {};
  const unmapped = [];
  const counts = { exact: 0, alias: 0, curated: 0, normalized: 0, reordered: 0, suggested: 0, unmapped: 0 };
  const sourceNames = new Set(names);
  for (const name of [...sourceNames].sort()) {
    const result = mapName(name, library, sourceNames);
    if (!result) { unmapped.push(name); counts.unmapped += 1; continue; }
    counts[result.match] += 1;
    map[name] = { component: componentFor(name), to: result.to, match: result.match };
  }
  return {
    library,
    source,
    fosIcons: { iconCount: manifest.iconCount, manifestSha256: createHash('sha256').update(manifestText).digest('hex') },
    usage,
    counts,
    map,
    unmapped,
  };
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const lucideDir = resolve(args.lucide);
  const heroDir = resolve(args.heroicons);
  for (const dir of [lucideDir, heroDir]) if (!existsSync(join(dir, 'package.json'))) throw new Error(`No package.json in ${dir}`);

  const lucide = build(
    'lucide',
    packageInfo(lucideDir),
    svgNames(join(lucideDir, 'icons')),
    pascal,
    'Keys are lucide names (kebab-case). `component` is the PascalCase name used by lucide-react, lucide-vue-next, lucide-svelte and lucide-angular (also with an Icon suffix or Lucide prefix), and by react-icons/lu with an Lu prefix.',
  );
  const heroNames = ['24/outline', '24/solid', '20/solid', '16/solid']
    .map((sub) => join(heroDir, sub))
    .filter(existsSync)
    .flatMap(svgNames);
  const heroicons = build(
    'heroicons',
    packageInfo(heroDir),
    heroNames,
    (name) => `${pascal(name)}Icon`,
    'Keys are heroicons names (kebab-case). `component` is the @heroicons/react and @heroicons/vue name (24/outline, 24/solid, 20/solid, 16/solid). react-icons/hi2 uses HiOutline<Name>, Hi<Name> and HiMini<Name> without the Icon suffix.',
  );

  const outputs = { 'lucide.json': lucide, 'heroicons.json': heroicons };
  let stale = false;
  for (const [file, data] of Object.entries(outputs)) {
    const path = join(OUT, file);
    const text = JSON.stringify(data, null, 2) + '\n';
    if (args.check) {
      if (!existsSync(path) || readFileSync(path, 'utf8') !== text) { console.error(`${file} is out of date`); stale = true; }
    } else {
      writeFileSync(path, text);
    }
    console.log(`${file}: ${data.source}`, data.counts);
  }
  if (stale) process.exit(1);
}

main();
