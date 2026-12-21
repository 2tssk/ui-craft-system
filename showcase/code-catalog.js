// showcase/code-catalog.js — Snippets, import paths, GitHub source links & AI prompt templates
const GH_BASE = 'https://github.com/2tssk/ui-craft-system/blob/main/';

export const CODE_CATALOG = {
  'app-shell': {
    title: 'Collapsible Sidebar & App Shell',
    files: [
      'packages/web-components/app-shell.js',
      'packages/core-css/catalog.css',
    ],
    imports: `<link rel="stylesheet" href="packages/core-css/tokens.css" />
<link rel="stylesheet" href="packages/core-css/reset.css" />
<link rel="stylesheet" href="packages/core-css/utilities.css" />
<link rel="stylesheet" href="packages/core-css/catalog.css" />

import { mountSidebar, renderBreadcrumbs, mountStepper, mountPagination } from './packages/web-components/app-shell.js';`,
    snippet: `<div class="app-shell-demo">
  <div id="sidebarDemo"></div>
  <div class="app-shell-main">
    <div id="breadcrumbsDemo"></div>
    <div id="stepperDemo"></div>
    <div id="paginationDemo"></div>
  </div>
</div>

<script type="module">
  import { mountSidebar, renderBreadcrumbs, mountStepper, mountPagination } from './packages/web-components/app-shell.js';

  mountSidebar(document.getElementById('sidebarDemo'), {
    activeId: 'overview',
    items: [
      { id: 'overview', icon: '01', label: 'Dashboard' },
      { id: 'settings', icon: '02', label: 'Settings' },
    ],
  });
  renderBreadcrumbs(document.getElementById('breadcrumbsDemo'), [
    { id: 'root', label: 'System' },
    { id: 'page', label: 'Overview' },
  ]);
  mountStepper(document.getElementById('stepperDemo'), {
    activeIndex: 1,
    steps: [{ id: 's1', label: 'Tokens' }, { id: 's2', label: 'Build' }],
  });
  mountPagination(document.getElementById('paginationDemo'), { total: 142, pageSize: 20, page: 1 });
</script>`,
  },
  primitives: {
    title: 'Button Matrix & Web Components',
    files: [
      'packages/web-components/index.js',
      'packages/core-css/utilities.css',
    ],
    imports: `<link rel="stylesheet" href="packages/core-css/tokens.css" />
<link rel="stylesheet" href="packages/core-css/utilities.css" />

import { registerUICraftComponents } from './packages/web-components/index.js';
registerUICraftComponents();`,
    snippet: `<button class="btn btn-primary">Primary</button>
<button class="btn btn-secondary">Secondary</button>
<button class="btn btn-ghost">Ghost</button>
<button class="btn btn-danger">Danger</button>

<ui-button variant="primary">Custom Button</ui-button>
<ui-badge tone="accent">Accent</ui-badge>
<ui-badge tone="success">Pass AA</ui-badge>`,
  },
  'area-chart': {
    title: 'Area & Line Chart (SVG)',
    files: [
      'packages/graphics-kit/bar-area-chart.js',
      'packages/graphics-kit/index.js',
    ],
    imports: `<link rel="stylesheet" href="packages/core-css/tokens.css" />
<link rel="stylesheet" href="packages/core-css/catalog.css" />

import { createBarAreaChart } from './packages/graphics-kit/index.js';`,
    snippet: `<div id="areaChart"></div>

<script type="module">
  import { createBarAreaChart } from './packages/graphics-kit/index.js';

  createBarAreaChart(document.getElementById('areaChart'), {
    type: 'area',
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    series: [
      { name: 'Created', values: [18, 24, 21, 32, 28, 16, 22], color: 'var(--accent)' },
      { name: 'Resolved', values: [15, 22, 19, 27, 25, 18, 20], color: '#3b82f6' },
    ],
  });
</script>`,
  },
  'bar-chart': {
    title: 'Bar Comparison Chart (SVG)',
    files: ['packages/graphics-kit/bar-area-chart.js'],
    imports: `import { createBarAreaChart } from './packages/graphics-kit/index.js';`,
    snippet: `<div id="barChart"></div>

<script type="module">
  import { createBarAreaChart } from './packages/graphics-kit/index.js';

  createBarAreaChart(document.getElementById('barChart'), {
    type: 'bar',
    labels: ['Ops', 'Net', 'App', 'Sec', 'DB'],
    series: [
      { name: 'On SLA', values: [92, 88, 95, 90, 97], color: 'var(--accent)' },
      { name: 'Delayed', values: [8, 12, 5, 10, 3], color: 'var(--fg-muted)' },
    ],
  });
</script>`,
  },
  'radial-gauge': {
    title: 'Radial Progress, Donut & 180° Gauge',
    files: ['packages/graphics-kit/radial-gauge.js'],
    imports: `import { createRadialGauge } from './packages/graphics-kit/index.js';`,
    snippet: `<div id="radial"></div>
<div id="gauge"></div>

<script type="module">
  import { createRadialGauge } from './packages/graphics-kit/index.js';

  createRadialGauge(document.getElementById('radial'), { variant: 'radial', value: 84, label: 'SLA PASS' });
  createRadialGauge(document.getElementById('gauge'), { variant: 'gauge', value: 68, label: 'CPU LOAD' });
</script>`,
  },
  heatmap: {
    title: 'Activity Heatmap (7×N Matrix)',
    files: ['packages/graphics-kit/heatmap.js'],
    imports: `import { createHeatmap } from './packages/graphics-kit/index.js';`,
    snippet: `<div id="heatmap"></div>

<script type="module">
  import { createHeatmap } from './packages/graphics-kit/index.js';

  const cells = Array.from({ length: 84 }, (_, i) => ({
    date: \`2026-D\${i + 1}\`,
    count: (i * 7) % 13,
  }));
  createHeatmap(document.getElementById('heatmap'), { cells, weeks: 12 });
</script>`,
  },
  'data-table': {
    title: 'ITSM Ticket Data Table & Pipeline',
    files: [
      'packages/core-logic/index.js',
      'templates/system/sample-data.js',
    ],
    imports: `import { runDataPipeline, getSlaState } from './packages/core-logic/index.js';`,
    snippet: `const result = runDataPipeline(tickets, {
  filterFn: (t) => statusFilter === 'all' || t.status === statusFilter,
  search: query,
  searchKeys: ['id', 'title', 'assignee'],
  sortKey: 'latencyMs',
  sortDir: 'desc',
  page: 1,
  pageSize: 20,
});`,
  },
  combobox: {
    title: 'Multi-Select Combobox',
    files: [
      'packages/web-components/rich-forms.js',
      'packages/core-logic/form-utils.js',
    ],
    imports: `import { mountCombobox } from './packages/web-components/rich-forms.js';`,
    snippet: `<div id="combobox"></div>

<script type="module">
  import { mountCombobox } from './packages/web-components/rich-forms.js';

  mountCombobox(document.getElementById('combobox'), {
    multiple: true,
    initial: ['ui'],
    options: [
      { value: 'ui', label: 'UI Architecture' },
      { value: 'thai', label: 'ฟอนต์ภาษาไทย' },
    ],
  });
</script>`,
  },
  'otp-input': {
    title: '6-Digit OTP Input',
    files: [
      'packages/web-components/rich-forms.js',
      'packages/core-logic/form-utils.js',
    ],
    imports: `import { mountOtpInput } from './packages/web-components/rich-forms.js';`,
    snippet: `<div id="otp"></div>

<script type="module">
  import { mountOtpInput } from './packages/web-components/rich-forms.js';

  mountOtpInput(document.getElementById('otp'), {
    length: 6,
    onComplete: (code) => console.log('OTP:', code),
  });
</script>`,
  },
  dropzone: {
    title: 'Drag & Drop File Upload Zone',
    files: [
      'packages/web-components/rich-forms.js',
      'packages/core-logic/form-utils.js',
    ],
    imports: `import { mountDropzone } from './packages/web-components/rich-forms.js';`,
    snippet: `<div id="dropzone"></div>

<script type="module">
  import { mountDropzone } from './packages/web-components/rich-forms.js';

  mountDropzone(document.getElementById('dropzone'), {
    accept: ['.png', '.jpg', '.pdf', '.json'],
    maxSizeMB: 5,
  });
</script>`,
  },
  'game-hud': {
    title: 'Action RPG SmoothStatBar & Hotbar',
    files: [
      'packages/game-hud-kit/index.js',
      'templates/game/sample-game-data.js',
    ],
    imports: `import { SmoothStatBar, getSkillSlotState, formatCooldownText } from './packages/game-hud-kit/index.js';`,
    snippet: `const hpBar = new SmoothStatBar(100, 100);
hpBar.applyDelta(-22); // holds ghost bar 0.25s

function tick(dt) {
  hpBar.update(dt);
  const { fill, ghost, state } = hpBar.getRatios();
  hpFill.style.transform = \`scaleX(\${fill})\`;
  hpGhost.style.transform = \`scaleX(\${ghost})\`;
}`,
  },
  dialogue: {
    title: 'Typewriter Dialogue & Branching Choices',
    files: ['packages/game-hud-kit/dialogue.js'],
    imports: `import { mountDialogueBox } from './packages/game-hud-kit/dialogue.js';`,
    snippet: `<div id="dialogue"></div>

<script type="module">
  import { mountDialogueBox } from './packages/game-hud-kit/dialogue.js';

  mountDialogueBox(document.getElementById('dialogue'), {
    speaker: 'Chief Engineer',
    choices: [
      { label: 'ซ่อมแซมแกนพลังงานหลักทันที', action: 'repair' },
      { label: 'วิเคราะห์สัญญาณรบกวน', locked: true, requirement: 'INT ≥ 12' },
    ],
    onChoice: (choice) => console.log(choice),
  });
</script>`,
  },
  'skill-tree': {
    title: 'Interactive SVG Skill Tree',
    files: ['packages/game-hud-kit/skill-tree.js'],
    imports: `import { mountSkillTree } from './packages/game-hud-kit/skill-tree.js';`,
    snippet: `<div id="skillTree"></div>

<script type="module">
  import { mountSkillTree } from './packages/game-hud-kit/skill-tree.js';

  mountSkillTree(document.getElementById('skillTree'), {
    initialPoints: 3,
    nodes: [
      { id: 'core', label: 'CORE', x: 180, y: 36, level: 1, maxLevel: 1, desc: 'Base node' },
      { id: 'atk', label: 'STRIKE', x: 90, y: 104, level: 0, maxLevel: 2, desc: '+15% ATK' },
    ],
    edges: [['core', 'atk']],
  });
</script>`,
  },
  'media-bar': {
    title: 'Audio Waveform Scrubber Bar',
    files: ['packages/game-hud-kit/media-bar.js'],
    imports: `import { mountMediaBar } from './packages/game-hud-kit/media-bar.js';`,
    snippet: `<div id="mediaBar"></div>

<script type="module">
  import { mountMediaBar } from './packages/game-hud-kit/media-bar.js';

  mountMediaBar(document.getElementById('mediaBar'), {
    title: 'SYNTH_THEME_04.WAV',
    duration: 220,
  });
</script>`,
  },
  tokens: {
    title: 'Active CSS Design Tokens',
    files: [
      'tokens/master.tokens.json',
      'packages/core-css/tokens.css',
      'scripts/build-tokens.mjs',
    ],
    imports: `<link rel="stylesheet" href="packages/core-css/tokens.css" />
<link rel="stylesheet" href="packages/core-css/reset.css" />
<link rel="stylesheet" href="packages/core-css/utilities.css" />`,
    snippet: `/* Run compiler to regenerate CSS / USS / Godot JSON / Tailwind */
npm run build:tokens
npm run audit:contrast`,
  },
};

export function getGithubUrl(relPath) {
  return `${GH_BASE}${relPath}`;
}

export function buildAiPrompt(entry, state) {
  return `ช่วยนำ component "${entry.title}" จากโปรเจกต์ ui-craft-system (https://github.com/2tssk/ui-craft-system) ไปติดตั้งในโปรเจกต์ของฉัน โดยใช้สไตล์ Clean Soft Craft ตามค่าปัจจุบัน:
- Mode: ${state.mode}
- Theme: ${state.theme}
- Font Pair: ${state.font}
- Density: ${state.density}

ไฟล์ต้นฉบับที่ต้องอ้างอิง:
${entry.files.map((f) => `- ${getGithubUrl(f)}`).join('\n')}

ข้อกำหนด:
1. ใช้เฉพาะ CSS Variables จาก tokens.css (ห้าม hardcode สี)
2. รองรับ Light/Dark Mode, Responsive และ Keyboard/A11y
3. คงรูปแบบ Clean Soft Craft (มุมมน 8px/12px, เงาบางๆ, ฟอนต์ภาษาไทยไม่โดนตัดสระ)`;
}

export function buildActiveCssTokens(state) {
  const vars = [
    '--surface-page',
    '--surface-card',
    '--surface-subtle',
    '--surface-elevated',
    '--border-subtle',
    '--border-strong',
    '--fg-primary',
    '--fg-secondary',
    '--fg-muted',
    '--accent',
    '--accent-hover',
    '--accent-subtle',
    '--accent-fg',
    '--focus-ring',
    '--shadow-card',
    '--font-sans',
    '--font-mono',
    '--radius-sm',
    '--radius-md',
    '--radius-lg',
  ];
  const cs = getComputedStyle(document.documentElement);
  const lines = vars.map((v) => `  ${v}: ${cs.getPropertyValue(v).trim()};`).join('\n');
  return `/* UI Craft System — Active CSS Tokens (mode: ${state.mode}, theme: ${state.theme}, font: ${state.font}, density: ${state.density}) */\n:root {\n${lines}\n}\n`;
}
