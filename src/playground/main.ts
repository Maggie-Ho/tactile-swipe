import './style.css';
import { createSwipeButton, skinList, type SwipeButtonInstance, type SwipeSkin } from '../index';

interface LocalePreset {
  [skinId: string]: { label: string; doneLabel: string };
}

type UseCaseFilter = 'featured' | 'modern' | 'all' | 'security' | 'promo' | 'lifestyle' | 'tools' | 'play';

const FEATURED_IDS = new Set([
  'liquid_glass',
  'linear_dark',
  'fintech_pay',
  'braun_rams',
  'match',
  'bolt',
  'scratch',
  'shutter',
  'peel',
  'tear',
  'espresso',
  'champagne',
  'chronograph',
  'microscope',
  'prism',
  'scroll',
  'vinyl',
  'shoji',
  'aurora',
  'throttle',
]);

const SKIN_USE_CASE: Record<string, Exclude<UseCaseFilter, 'featured' | 'all'>> = {
  // 💎 Modern UI Production (10)
  liquid_glass: 'modern',
  ios_shimmer: 'modern',
  linear_dark: 'modern',
  fintech_pay: 'modern',
  danger_zone: 'modern',
  braun_rams: 'modern',
  op1_studio: 'modern',
  soft_clay: 'modern',
  spotlight_border: 'modern',
  editorial_ink: 'modern',
  // 🛡️ High-Risk & Security (11)
  bolt: 'security',
  breaker: 'security',
  vault: 'security',
  zip_tie: 'security',
  carabiner: 'security',
  throttle: 'security',
  fuse: 'security',
  telegraph: 'security',
  subway: 'security',
  radar: 'security',
  stamp: 'security',
  // 🎁 Unbox, Promo & Reveal (10)
  tear: 'promo',
  scratch: 'promo',
  ribbon: 'promo',
  chocolate: 'promo',
  champagne: 'promo',
  peel: 'promo',
  curtain: 'promo',
  pocket_watch: 'promo',
  wax: 'promo',
  origami: 'promo',
  // ☕ Checkout & Lifestyle (12)
  espresso: 'lifestyle',
  tea: 'lifestyle',
  pulltab: 'lifestyle',
  butter: 'lifestyle',
  frost: 'lifestyle',
  wiper: 'lifestyle',
  blinds: 'lifestyle',
  tide: 'lifestyle',
  shoji: 'lifestyle',
  shoe_polish: 'lifestyle',
  ceramic: 'lifestyle',
  loom: 'lifestyle',
  // 🎛️ Media, Audio & Tools (24)
  fader: 'tools',
  tape: 'tools',
  vinyl: 'tools',
  comb: 'tools',
  bow: 'tools',
  tuner: 'tools',
  shutter: 'tools',
  floppy: 'tools',
  typewriter: 'tools',
  morse: 'tools',
  microscope: 'tools',
  compass: 'tools',
  caliper: 'tools',
  measure: 'tools',
  chronograph: 'tools',
  seismograph: 'tools',
  highlighter: 'tools',
  chalk: 'tools',
  scroll: 'tools',
  saw: 'tools',
  roller: 'tools',
  syringe: 'tools',
  abacus: 'tools',
  nixie: 'tools',
  // 🚀 Launch, Science & Play (15)
  match: 'play',
  zippo: 'play',
  magnet: 'play',
  eclipse: 'play',
  prism: 'play',
  aurora: 'play',
  hourglass: 'play',
  domino: 'play',
  pinball: 'play',
  cards: 'play',
  bowling: 'play',
  skateboard: 'play',
  curling: 'play',
  chalk_cue: 'play',
};

const FILTERS: { id: UseCaseFilter; label: string }[] = [
  { id: 'featured', label: `⭐ Featured (${FEATURED_IDS.size})` },
  { id: 'modern', label: '💎 Modern UI (10)' },
  { id: 'all', label: `All (${skinList.length})` },
  { id: 'security', label: '🛡️ High-Risk & Security' },
  { id: 'promo', label: '🎁 Unbox & Promo' },
  { id: 'lifestyle', label: '☕ Checkout & Lifestyle' },
  { id: 'tools', label: '🎛️ Media & Tools' },
  { id: 'play', label: '🚀 Launch & Play' },
];

const PRESETS: Record<'en' | 'zh', LocalePreset> = {
  en: {
    match: { label: 'Strike to launch', doneLabel: 'IGNITED' },
    bolt: { label: 'Slide to arm', doneLabel: 'ARMED' },
    scratch: { label: 'Scratch to reveal', doneLabel: 'SECRET-8848' },
    shutter: { label: 'Advance to save', doneLabel: 'FRAME 36' },
    peel: { label: 'Peel to activate', doneLabel: 'ACTIVATED' },
    tear: { label: 'Pull to unlock', doneLabel: 'UNLOCKED' },
    breaker: { label: 'Throw to power on', doneLabel: 'POWER ON' },
    fader: { label: 'Push to 0 dB', doneLabel: '0 dB · LIVE' },
    highlighter: { label: 'Swipe to highlight', doneLabel: 'HIGHLIGHTED' },
    wax: { label: 'Glide to seal', doneLabel: 'SEALED' },
    tape: { label: 'Slide to play', doneLabel: 'PLAYING ▶' },
    velcro: { label: 'Rip to detach', doneLabel: 'DETACHED' },
    curtain: { label: 'Draw to premiere', doneLabel: 'SHOWTIME' },
    wiper: { label: 'Wipe to clear', doneLabel: 'CLEARED' },
    pulltab: { label: 'Pop to open', doneLabel: 'FIZZY · OPEN' },
    zippo: { label: 'Spin flint to spark', doneLabel: 'SPARKED' },
    stamp: { label: 'Punch to board', doneLabel: 'BOARDED ✈' },
    magnet: { label: 'Snap to connect', doneLabel: 'CONNECTED' },
    butter: { label: 'Spread to toast', doneLabel: 'BUTTERED' },
    frost: { label: 'Scrape to defrost', doneLabel: 'DEFROSTED' },
    ribbon: { label: 'Untie to unwrap', doneLabel: 'UNWRAPPED' },
    comb: { label: 'Strum to chime', doneLabel: 'MELODY ♪' },
    saw: { label: 'Saw to cut', doneLabel: 'CUT CLEAN' },
    roller: { label: 'Roll to paint', doneLabel: 'PAINTED' },
    measure: { label: 'Pull to measure', doneLabel: '100 CM · OK' },
    chalk: { label: 'Dust to clear', doneLabel: 'CLEAN SLATE' },
    tuner: { label: 'Tune to 104.5 FM', doneLabel: 'STEREO · 104.5' },
    floppy: { label: 'Slide shutter to save', doneLabel: 'SAVED · 1.44MB' },
    typewriter: { label: 'Return to send', doneLabel: 'SENT · DING!' },
    abacus: { label: 'Slide beads to sum', doneLabel: 'TOTALED ✓' },
    blinds: { label: 'Open the blinds', doneLabel: 'GOOD MORNING' },
    eclipse: { label: 'Slide to eclipse', doneLabel: 'TOTALITY' },
    zip_tie: { label: 'Cinch to lock', doneLabel: 'LOCKED TIGHT' },
    syringe: { label: 'Inject to boost', doneLabel: '10 mL · BOOSTED' },
    telegraph: { label: 'Push to full ahead', doneLabel: 'FULL AHEAD' },
    domino: { label: 'Tip to trigger', doneLabel: 'TRIGGERED' },
    espresso: { label: 'Pull to extract', doneLabel: '9 BAR · BREWED' },
    champagne: { label: 'Push to pop cork', doneLabel: 'CHEERS 🥂' },
    tea: { label: 'Whisk to froth', doneLabel: 'WHISKED · ZEN' },
    chocolate: { label: 'Unwrap chocolate', doneLabel: '70% CACAO' },
    chronograph: { label: 'Rotate bezel to set', doneLabel: '00:00 · SET' },
    microscope: { label: 'Slide to focus', doneLabel: 'IN FOCUS · 40X' },
    compass: { label: 'Align to True North', doneLabel: 'NORTH · 000°' },
    caliper: { label: 'Slide jaw to calibrate', doneLabel: '42.00 mm · OK' },
    prism: { label: 'Slide to refract', doneLabel: 'SPECTRUM' },
    scroll: { label: 'Brush to sign', doneLabel: 'SIGNED · 印' },
    origami: { label: 'Crease to fold', doneLabel: 'FOLDED' },
    vinyl: { label: 'Cue tonearm to spin', doneLabel: '33 RPM · HI-FI' },
    pinball: { label: 'Pull to launch ball', doneLabel: 'MULTIBALL ★' },
    cards: { label: 'Fan to deal hand', doneLabel: 'ROYAL FLUSH ♠' },
    shoji: { label: 'Slide shoji open', doneLabel: 'WELCOME · 禅' },
    subway: { label: 'Push gate to pass', doneLabel: 'PASS · GO ▶' },
    vault: { label: 'Turn wheel to vault', doneLabel: 'VAULT SEALED' },
    fuse: { label: 'Clip to energize', doneLabel: '250V · LIVE' },
    loom: { label: 'Slide shuttle to weave', doneLabel: 'WOVEN' },
    shoe_polish: { label: 'Brush to polish', doneLabel: 'MIRROR SHINE' },
    pocket_watch: { label: 'Pop watch lid open', doneLabel: '10:10 · SWISS' },
    ceramic: { label: 'Swipe to glaze', doneLabel: 'KILN GLAZED' },
    aurora: { label: 'Unfurl the aurora', doneLabel: 'BOREALIS ✦' },
    radar: { label: 'Sweep to scan', doneLabel: 'TARGET LOCKED' },
    seismograph: { label: 'Trace to record', doneLabel: 'MAG 7.2 · LOGGED' },
    hourglass: { label: 'Slide to pour sand', doneLabel: 'TIME UP ⏳' },
    tide: { label: 'Sweep ocean tide', doneLabel: 'PURE TIDE 🌊' },
    bow: { label: 'Draw bow to play', doneLabel: 'CRESCENDO ♫' },
    bowling: { label: 'Roll for a strike', doneLabel: 'STRIKE ✕' },
    skateboard: { label: 'Grind the rail', doneLabel: '50-50 LANDED' },
    curling: { label: 'Slide to the button', doneLabel: 'BULLSEYE ◎' },
    chalk_cue: { label: 'Strike the break', doneLabel: '8-BALL BREAK' },
    throttle: { label: 'Push to afterburner', doneLabel: 'MACH 2.0 · MAX AB' },
    nixie: { label: 'Charge nixie tubes', doneLabel: '1984 · LIT' },
    morse: { label: 'Slide to transmit', doneLabel: '· − ·  SENT' },
    carabiner: { label: 'Clip to secure', doneLabel: 'CLIPPED IN ✓' },
    liquid_glass: { label: 'Slide to unlock', doneLabel: 'UNLOCKED' },
    ios_shimmer: { label: 'Slide to power off', doneLabel: 'UNLOCKED' },
    linear_dark: { label: 'Slide to deploy v2.4', doneLabel: 'DEPLOYED ✓' },
    fintech_pay: { label: 'Slide to pay $49.00', doneLabel: 'PAID · $49.00' },
    danger_zone: { label: 'Slide to delete repo', doneLabel: 'DELETED' },
    braun_rams: { label: 'Slide to engage', doneLabel: 'ACTIVE · ON' },
    op1_studio: { label: 'Slide to render', doneLabel: 'RENDERED ✓' },
    soft_clay: { label: 'Slide to confirm', doneLabel: 'CONFIRMED ✓' },
    spotlight_border: { label: 'Slide to launch AI', doneLabel: 'ACTIVATED ✦' },
    editorial_ink: { label: 'Slide to publish', doneLabel: 'PUBLISHED' },
  },
  zh: {
    match: { label: '划燃火柴发布', doneLabel: '已点火上线' },
    bolt: { label: '推栓解锁部署', doneLabel: '已就绪' },
    scratch: { label: '刮开银漆领奖', doneLabel: '恭喜中奖' },
    shutter: { label: '过片保存快照', doneLabel: '已定格' },
    peel: { label: '撕开出厂保护膜', doneLabel: '全新开启' },
    tear: { label: '沿虚线撕开', doneLabel: '已核销' },
    breaker: { label: '合闸通电启动', doneLabel: '已通电' },
    fader: { label: '推满监听增益', doneLabel: '0 dB 满载' },
    highlighter: { label: '荧光笔划重点', doneLabel: '已标重点' },
    wax: { label: '红蜡火漆缄封', doneLabel: '已缄封' },
    tape: { label: '推进磁带播放', doneLabel: '播放中 ▶' },
    velcro: { label: '撕开魔术贴解绑', doneLabel: '已解绑' },
    curtain: { label: '拉开剧场天鹅绒', doneLabel: '好戏开幕' },
    wiper: { label: '雨刮清空水雾', doneLabel: '视野已清空' },
    pulltab: { label: '拉环开启冰汽水', doneLabel: '气泡开启' },
    zippo: { label: '拨动砂轮打火', doneLabel: '已点燃' },
    stamp: { label: '登机牌打孔核验', doneLabel: '已登机 ✈' },
    magnet: { label: '钕磁铁吸附对接', doneLabel: '已磁吸' },
    butter: { label: '热吐司抹满黄油', doneLabel: '香酥抹匀' },
    frost: { label: '冬日冰窗刮除霜', doneLabel: '已除霜' },
    ribbon: { label: '拉开丝绸礼盒带', doneLabel: '礼盒已拆' },
    comb: { label: '拨动八音盒音梳', doneLabel: '乐章奏响 ♪' },
    saw: { label: '手锯切割橡木板', doneLabel: '已锯断' },
    roller: { label: '滚筒刷满陶土漆', doneLabel: '已刷漆' },
    measure: { label: '拉出黄色钢卷尺', doneLabel: '100 CM 达标' },
    chalk: { label: '黑板擦去粉笔灰', doneLabel: '已擦净' },
    tuner: { label: '调频锁定 104.5', doneLabel: '立体声锁定' },
    floppy: { label: '推开软盘金属盖', doneLabel: '已存盘 1.44M' },
    typewriter: { label: '打字机回车发送', doneLabel: '已寄出 · 叮!' },
    abacus: { label: '拨动紫檀算盘珠', doneLabel: '已算清 ✓' },
    blinds: { label: '拉绳打开百叶窗', doneLabel: '早安晨光' },
    eclipse: { label: '月影遮日入全食', doneLabel: '日全食' },
    zip_tie: { label: '拉紧尼龙棘轮带', doneLabel: '已锁紧' },
    syringe: { label: '推杆注入能量液', doneLabel: '10 mL 已注入' },
    telegraph: { label: '车钟推至全速前进', doneLabel: '全速前进' },
    domino: { label: '推倒象牙骨牌阵', doneLabel: '连锁触发' },
    espresso: { label: '拉萃意式咖啡油脂', doneLabel: '9 BAR 萃成' },
    champagne: { label: '推出香槟软木塞', doneLabel: '干杯 🥂' },
    tea: { label: '茶筅打出宇治茶沫', doneLabel: '茶沫已起' },
    chocolate: { label: '剥开锡纸黑巧克力', doneLabel: '70% 醇黑' },
    chronograph: { label: '旋动潜水表棘轮圈', doneLabel: '计时已归零' },
    microscope: { label: '旋动调焦进入清晰', doneLabel: '40X 已对焦' },
    compass: { label: '校准黄铜航海罗盘', doneLabel: '正北 · 000°' },
    caliper: { label: '推开游标卡尺校准', doneLabel: '42.00 mm' },
    prism: { label: '推动三棱镜折射光', doneLabel: '光谱展开' },
    scroll: { label: '宣纸毛笔一挥而就', doneLabel: '落款 · 印' },
    origami: { label: '骨刀压出折纸折痕', doneLabel: '折痕已成' },
    vinyl: { label: '黑胶唱臂落针开转', doneLabel: '33 RPM 播放' },
    pinball: { label: '拉满弹球弹簧发射', doneLabel: '发射得分 ★' },
    cards: { label: '扑克扇形顺滑发牌', doneLabel: '皇家同花顺 ♠' },
    shoji: { label: '推开日式杉木障子', doneLabel: '请入 · 禅' },
    subway: { label: '刷卡推动三辊闸机', doneLabel: '验证通过 ▶' },
    vault: { label: '旋动金库铜轮落锁', doneLabel: '金库已封' },
    fuse: { label: '卡入保险管点亮灯丝', doneLabel: '250V 通电' },
    loom: { label: '推进织布机木梭', doneLabel: '锦缎织成' },
    shoe_polish: { label: '马毛刷抛光牛皮', doneLabel: '镜面光泽' },
    pocket_watch: { label: '弹开雕花金怀表盖', doneLabel: '10:10 走时' },
    ceramic: { label: '素坯上釉流彩成瓷', doneLabel: '窑变出釉' },
    aurora: { label: '展开北极光幕天际', doneLabel: '极光降临 ✦' },
    radar: { label: '声呐扫描锁定目标', doneLabel: '目标已锁定' },
    seismograph: { label: '地震仪笔针绘波形', doneLabel: '波形已记录' },
    hourglass: { label: '拉开流沙金沙漏斗', doneLabel: '沙漏计毕 ⏳' },
    tide: { label: '海浪白沫冲刷沙滩', doneLabel: '潮汐净岸 🌊' },
    bow: { label: '运弓拉响小提琴弦', doneLabel: '渐强奏响 ♫' },
    bowling: { label: '滚出保龄全中一击', doneLabel: '全中 STRIKE' },
    skateboard: { label: '滑板金属杆呲杆冲', doneLabel: '落地稳成' },
    curling: { label: '轻推冰壶滑向圆心', doneLabel: '正中红心 ◎' },
    chalk_cue: { label: '台球清脆开球破阵', doneLabel: '完美开球' },
    throttle: { label: '推满战机加力推杆', doneLabel: '2马赫加力' },
    nixie: { label: '高压点亮复古辉光管', doneLabel: '1984 点亮' },
    morse: { label: '拍发电报莫尔斯码', doneLabel: '电波已发' },
    carabiner: { label: '攀岩登山扣挂绳锁', doneLabel: '锁门扣紧 ✓' },
    liquid_glass: { label: '滑动液态玻璃解锁', doneLabel: '已解锁' },
    ios_shimmer: { label: '滑动流光解锁确认', doneLabel: '已解锁' },
    linear_dark: { label: '滑动部署至生产环境', doneLabel: '已部署 ✓' },
    fintech_pay: { label: '右滑支付 ¥349.00', doneLabel: '支付成功 ✓' },
    danger_zone: { label: '滑动永久删除仓库', doneLabel: '已永久删除' },
    braun_rams: { label: '推至右侧启动系统', doneLabel: '运行中 · ON' },
    op1_studio: { label: '滑动导出音频工程', doneLabel: '已导出 ✓' },
    soft_clay: { label: '轻滑确认提交操作', doneLabel: '已确认 ✓' },
    spotlight_border: { label: '滑动激活智能引擎', doneLabel: '已激活 ✦' },
    editorial_ink: { label: '滑动发布本期专栏', doneLabel: '已发布' },
  },
};

function skinExportName(id: string): string {
  const camel = id.replace(/_([a-z])/g, (_, ch: string) => ch.toUpperCase());
  return `${camel}Skin`;
}

type CodeTab = 'react' | 'vue' | 'vanilla' | 'html';

function buildSnippet(tab: CodeTab, skin: SwipeSkin, label: string, doneLabel: string, sound: boolean): string {
  const sym = skinExportName(skin.id);
  if (tab === 'react') {
    return `import { SwipeButton } from 'tactile-swipe/react';
import { ${sym} } from 'tactile-swipe/skins/${skin.id}';

export function ConfirmAction() {
  return (
    <SwipeButton
      skin={${sym}}
      label="${label}"
      doneLabel="${doneLabel}"
      loadingLabel="Processing..."
      sound={${sound}}
      onComplete={async () => {
        await fetch('/api/confirm', { method: 'POST' });
      }}
      onError={(err) => {
        // Automatically springs back to 0% if the promise rejects!
        console.error('Rolled back:', err);
      }}
    />
  );
}`;
  }
  if (tab === 'vue') {
    return `<script setup lang="ts">
import { SwipeButton } from 'tactile-swipe/vue';
import { ${sym} } from 'tactile-swipe/skins/${skin.id}';

async function handleConfirm() {
  const res = await fetch('/api/confirm', { method: 'POST' });
  if (!res.ok) throw new Error('Request failed'); // auto-rollbacks!
}
</script>

<template>
  <SwipeButton
    :skin="${sym}"
    label="${label}"
    done-label="${doneLabel}"
    loading-label="Processing..."
    :sound="${sound}"
    :on-complete="handleConfirm"
  />
</template>`;
  }
  if (tab === 'vanilla') {
    return `import { createSwipeButton } from 'tactile-swipe/core';
import { ${sym} } from 'tactile-swipe/skins/${skin.id}';

// Tree-shaken single-skin bundle (~18 KB gzip total, 0 dependencies)
const swipe = createSwipeButton(document.querySelector('#slot')!, {
  skin: ${sym},
  label: '${label}',
  doneLabel: '${doneLabel}',
  loadingLabel: 'Processing...',
  sound: ${sound},
  async onComplete() {
    await fetch('/api/confirm', { method: 'POST' });
  },
  onError(err) {
    console.warn('Auto-reset after error:', err);
  },
});`;
  }
  return `<script type="module">
  import { registerSkins, registerTactileSwipeElement } from 'tactile-swipe/core';
  import { ${sym} } from 'tactile-swipe/skins/${skin.id}';

  registerSkins(${sym});
  registerTactileSwipeElement();
</script>

<tactile-swipe
  skin="${skin.id}"
  label="${label}"
  done-label="${doneLabel}"
  sound="${sound}"
  style="width: 460px; height: 108px;"
></tactile-swipe>`;
}

const app = document.querySelector<HTMLDivElement>('#app')!;

app.innerHTML = `
  <main class="studio">
    <header class="studio-header">
      <div>
        <p class="brand-eyebrow">tactile-swipe · v0.8 · Open-Source Physical &amp; Modern UI Swipe Library</p>
        <h1 class="brand-title">82 Original Physical &amp; Modern UI Swipe Buttons</h1>
        <p class="brand-sub">Tree-shakeable per-skin imports · React / Vue 3 / Vanilla / Web Component · async rollback · zero runtime deps</p>
      </div>
      <div class="toolbar">
        <button id="btn-lang" class="tool-btn" type="button">中 / EN</button>
        <button id="btn-sound" class="tool-btn" type="button" data-active="true">🔊 Sound On</button>
        <button id="btn-fail-demo" class="tool-btn" type="button" data-active="false" title="Simulate a failing async API call to see automatic spring-back rollback">🧪 Simulate Error</button>
        <button id="btn-reset-all" class="tool-btn" type="button">↺ Reset All</button>
      </div>
    </header>

    <div class="controls-strip">
      <nav class="filter-bar" id="filter-bar">
        ${FILTERS.map(
          (f) =>
            `<button class="filter-pill" type="button" data-filter="${f.id}" data-active="${f.id === 'featured'}">${f.label}</button>`
        ).join('')}
      </nav>
      <input id="search-input" class="search-input" type="search" placeholder="Search 82 skins (liquid, linear, espresso, 玻璃, 支付)..." />
    </div>

    <section class="gallery-grid" id="gallery-grid"></section>

    <div class="show-all-banner" id="show-all-banner">
      <span>Showing ${FEATURED_IDS.size} hand-picked <strong>Featured</strong> skins — 72 physical metaphors + 10 Modern UI production skins ready to explore.</span>
      <button id="btn-show-all" class="tool-btn" type="button">Browse All 82 Skins →</button>
    </div>

    <section class="inspector">
      <div class="panel">
        <h3>Live Text & Skin Customizer</h3>
        <div class="field-grid">
          <div class="field" style="grid-column: span 2;">
            <label for="select-skin">Target Skin (${skinList.length} built-in)</label>
            <select id="select-skin">
              ${skinList
                .map((s, idx) => `<option value="${s.id}">${String(idx + 1).padStart(2, '0')}. ${s.name} (${s.zhName})</option>`)
                .join('')}
            </select>
          </div>
          <div class="field">
            <label for="input-label">Prompt Label</label>
            <input id="input-label" type="text" value="Strike to launch" />
          </div>
          <div class="field">
            <label for="input-done">Done Label</label>
            <input id="input-done" type="text" value="IGNITED" />
          </div>
        </div>
      </div>

      <div class="panel">
        <h3>Tree-Shakeable Import (1 Skin ≈ 18 KB gzip)</h3>
        <pre class="code-block" id="code-preview"></pre>
      </div>
    </section>
  </main>

  <div class="modal-backdrop" id="code-modal" hidden>
    <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div class="modal-head">
        <div>
          <h2 id="modal-title"></h2>
          <p id="modal-sub"></p>
        </div>
        <button id="modal-close" class="mini-btn" type="button" aria-label="Close">✕</button>
      </div>
      <div class="modal-tabs" id="modal-tabs">
        <button class="tab-btn" type="button" data-tab="react" data-active="true">React</button>
        <button class="tab-btn" type="button" data-tab="vue" data-active="false">Vue 3</button>
        <button class="tab-btn" type="button" data-tab="vanilla" data-active="false">Vanilla JS</button>
        <button class="tab-btn" type="button" data-tab="html" data-active="false">HTML Element</button>
        <button class="copy-btn" id="modal-copy" type="button">Copy Code</button>
      </div>
      <pre class="code-block modal-code" id="modal-code"></pre>
    </div>
  </div>

  <div class="toast" id="toast" hidden></div>
`;

const galleryGrid = document.querySelector<HTMLDivElement>('#gallery-grid')!;
const showAllBanner = document.querySelector<HTMLDivElement>('#show-all-banner')!;
const toastEl = document.querySelector<HTMLDivElement>('#toast')!;

const instances = new Map<string, SwipeButtonInstance>();
const cardEls = new Map<string, HTMLElement>();
const currentLabels = new Map<string, { label: string; doneLabel: string }>();
const skinById = new Map<string, SwipeSkin>(skinList.map((s) => [s.id, s]));

let locale: 'en' | 'zh' = 'en';
let soundEnabled = true;
let simulateError = false;
let activeFilter: UseCaseFilter = 'featured';
let searchQuery = '';
let toastTimer: number | null = null;

function showToast(msg: string) {
  toastEl.textContent = msg;
  toastEl.hidden = false;
  if (toastTimer !== null) clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toastEl.hidden = true;
  }, 2600);
}

for (let idx = 0; idx < skinList.length; idx++) {
  const skin = skinList[idx];
  const isFeatured = FEATURED_IDS.has(skin.id);
  const useCase = SKIN_USE_CASE[skin.id] ?? 'tools';

  const card = document.createElement('article');
  card.className = 'skin-card';
  card.dataset.usecase = useCase;
  card.dataset.featured = String(isFeatured);
  card.dataset.search = `${skin.id} ${skin.name} ${skin.zhName} ${skin.category ?? ''} ${useCase} ${skin.tagline}`.toLowerCase();

  card.innerHTML = `
    <div class="card-top">
      <div class="card-title-wrap">
        <span class="card-num">${String(idx + 1).padStart(2, '0')}</span>
        <span class="row-name">${skin.name}</span>
        <span class="row-zh">${skin.zhName}</span>
        ${isFeatured ? '<span class="star-tag" title="Featured Pick">★</span>' : ''}
      </div>
      <div class="card-right">
        ${skin.category ? `<span class="row-badge">${skin.category}</span>` : ''}
        <span class="status-pill" data-status="${skin.id}" data-done="false">0%</span>
        <button class="code-btn" type="button" data-code="${skin.id}" title="Get React / Vue / Vanilla code">&lt;/&gt;</button>
        <button class="mini-btn" type="button" data-reset="${skin.id}" title="Reset">↺</button>
      </div>
    </div>
    <div class="swipe-slot" data-slot="${skin.id}"></div>
  `;

  galleryGrid.appendChild(card);
  cardEls.set(skin.id, card);

  const slot = card.querySelector<HTMLDivElement>(`[data-slot="${skin.id}"]`)!;
  const statusEl = card.querySelector<HTMLSpanElement>(`[data-status="${skin.id}"]`)!;
  const resetBtn = card.querySelector<HTMLButtonElement>(`[data-reset="${skin.id}"]`)!;
  const codeBtn = card.querySelector<HTMLButtonElement>(`[data-code="${skin.id}"]`)!;

  const initial = PRESETS.en[skin.id];
  currentLabels.set(skin.id, { ...initial });

  const instance = createSwipeButton(slot, {
    skin,
    label: initial.label,
    doneLabel: initial.doneLabel,
    loadingLabel: 'VERIFYING...',
    sound: soundEnabled,
    onProgress: (p) => {
      if (!instance.state.done) {
        statusEl.textContent = `${Math.round(p * 100)}%`;
      }
    },
    onComplete: async () => {
      if (simulateError) {
        statusEl.textContent = 'API...';
        statusEl.dataset.done = 'false';
        await new Promise((r) => setTimeout(r, 750));
        throw new Error('Simulated 503 Service Unavailable');
      }
      statusEl.textContent = 'Done ✓';
      statusEl.dataset.done = 'true';
    },
    onError: () => {
      statusEl.textContent = 'Rolled back';
      statusEl.dataset.done = 'error';
      showToast(
        locale === 'zh'
          ? '模拟接口失败 — 滑键已自动回弹复位！'
          : 'Simulated API error — button automatically sprang back to 0%!'
      );
    },
    onReset: () => {
      statusEl.textContent = '0%';
      statusEl.dataset.done = 'false';
    },
  });

  instances.set(skin.id, instance);

  resetBtn.addEventListener('click', () => instance.reset());
  codeBtn.addEventListener('click', () => openCodeModal(skin.id));
}

function applyFilters() {
  const q = searchQuery.trim().toLowerCase();
  cardEls.forEach((card) => {
    const matchFilter =
      q.length > 0
        ? true
        : activeFilter === 'all'
          ? true
          : activeFilter === 'featured'
            ? card.dataset.featured === 'true'
            : card.dataset.usecase === activeFilter;
    const matchText = !q || (card.dataset.search ?? '').includes(q);
    card.style.display = matchFilter && matchText ? '' : 'none';
  });
  showAllBanner.style.display = activeFilter === 'featured' && !q ? 'flex' : 'none';
}

const filterBar = document.querySelector<HTMLElement>('#filter-bar')!;
function setFilter(next: UseCaseFilter) {
  activeFilter = next;
  filterBar.querySelectorAll<HTMLButtonElement>('.filter-pill').forEach((b) => {
    b.dataset.active = String(b.dataset.filter === next);
  });
  applyFilters();
}

filterBar.addEventListener('click', (e) => {
  const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('.filter-pill');
  if (!btn) return;
  setFilter(btn.dataset.filter as UseCaseFilter);
});

document.querySelector<HTMLButtonElement>('#btn-show-all')!.addEventListener('click', () => {
  setFilter('all');
});

const searchInput = document.querySelector<HTMLInputElement>('#search-input')!;
searchInput.addEventListener('input', () => {
  searchQuery = searchInput.value;
  applyFilters();
});

// Modal Code Inspector
const modalBackdrop = document.querySelector<HTMLDivElement>('#code-modal')!;
const modalTitle = document.querySelector<HTMLHeadingElement>('#modal-title')!;
const modalSub = document.querySelector<HTMLParagraphElement>('#modal-sub')!;
const modalCode = document.querySelector<HTMLPreElement>('#modal-code')!;
const modalTabs = document.querySelector<HTMLDivElement>('#modal-tabs')!;
const modalCopy = document.querySelector<HTMLButtonElement>('#modal-copy')!;
const modalClose = document.querySelector<HTMLButtonElement>('#modal-close')!;

let modalSkinId = 'espresso';
let modalTab: CodeTab = 'react';

function renderModalCode() {
  const skin = skinById.get(modalSkinId)!;
  const cfg = currentLabels.get(modalSkinId)!;
  modalTitle.textContent = `${skin.name} · ${skin.zhName}`;
  modalSub.textContent = `Subpath import: tactile-swipe/skins/${skin.id}  ·  ${skin.tagline}`;
  modalCode.textContent = buildSnippet(modalTab, skin, cfg.label, cfg.doneLabel, soundEnabled);
  modalCopy.textContent = 'Copy Code';
}

function openCodeModal(skinId: string) {
  modalSkinId = skinId;
  renderModalCode();
  modalBackdrop.hidden = false;
}

function closeCodeModal() {
  modalBackdrop.hidden = true;
}

modalTabs.addEventListener('click', (e) => {
  const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('.tab-btn');
  if (!btn) return;
  modalTab = btn.dataset.tab as CodeTab;
  modalTabs.querySelectorAll<HTMLButtonElement>('.tab-btn').forEach((b) => {
    b.dataset.active = String(b === btn);
  });
  renderModalCode();
});

modalCopy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(modalCode.textContent ?? '');
    modalCopy.textContent = 'Copied ✓';
    setTimeout(() => {
      modalCopy.textContent = 'Copy Code';
    }, 1500);
  } catch {
    showToast('Press Cmd+C to copy selected code');
  }
});

modalClose.addEventListener('click', closeCodeModal);
modalBackdrop.addEventListener('click', (e) => {
  if (e.target === modalBackdrop) closeCodeModal();
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !modalBackdrop.hidden) closeCodeModal();
});

// Toolbar wiring
const btnSound = document.querySelector<HTMLButtonElement>('#btn-sound')!;
const btnLang = document.querySelector<HTMLButtonElement>('#btn-lang')!;
const btnFailDemo = document.querySelector<HTMLButtonElement>('#btn-fail-demo')!;
const btnResetAll = document.querySelector<HTMLButtonElement>('#btn-reset-all')!;
const selectSkin = document.querySelector<HTMLSelectElement>('#select-skin')!;
const inputLabel = document.querySelector<HTMLInputElement>('#input-label')!;
const inputDone = document.querySelector<HTMLInputElement>('#input-done')!;
const codePreview = document.querySelector<HTMLPreElement>('#code-preview')!;

function updateInspector() {
  const id = selectSkin.value;
  const skin = skinById.get(id)!;
  const cfg = currentLabels.get(id)!;
  inputLabel.value = cfg.label;
  inputDone.value = cfg.doneLabel;
  codePreview.textContent = buildSnippet('vanilla', skin, cfg.label, cfg.doneLabel, soundEnabled);
}

btnSound.addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  btnSound.dataset.active = String(soundEnabled);
  btnSound.textContent = soundEnabled ? '🔊 Sound On' : '🔇 Sound Off';
  instances.forEach((inst) => inst.setSound(soundEnabled));
  updateInspector();
});

btnFailDemo.addEventListener('click', () => {
  simulateError = !simulateError;
  btnFailDemo.dataset.active = String(simulateError);
  btnFailDemo.textContent = simulateError ? '🧪 Error Rollback: ON' : '🧪 Simulate Error';
  showToast(
    simulateError
      ? 'Error mode ON — swipe any button to watch async auto-rollback!'
      : 'Error mode OFF — normal completion restored.'
  );
});

btnLang.addEventListener('click', () => {
  locale = locale === 'en' ? 'zh' : 'en';
  btnLang.dataset.active = String(locale === 'zh');
  btnLang.textContent = locale === 'zh' ? '中文模式' : '中 / EN';
  for (const skin of skinList) {
    const next = PRESETS[locale][skin.id];
    currentLabels.set(skin.id, { ...next });
    const inst = instances.get(skin.id)!;
    inst.setLabel(next.label);
    inst.setDoneLabel(next.doneLabel);
  }
  updateInspector();
});

btnResetAll.addEventListener('click', () => {
  instances.forEach((inst) => inst.reset());
});

selectSkin.addEventListener('change', updateInspector);

inputLabel.addEventListener('input', () => {
  const id = selectSkin.value;
  const cfg = currentLabels.get(id)!;
  cfg.label = inputLabel.value;
  instances.get(id)!.setLabel(cfg.label);
  updateInspector();
});

inputDone.addEventListener('input', () => {
  const id = selectSkin.value;
  const cfg = currentLabels.get(id)!;
  cfg.doneLabel = inputDone.value;
  instances.get(id)!.setDoneLabel(cfg.doneLabel);
  updateInspector();
});

applyFilters();
updateInspector();
