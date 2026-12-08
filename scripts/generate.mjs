// Draws the profile cards as SVG. Neutral GitHub greys everywhere, except the two project cards:
// Frami in its notebook theme (Caveat), Pabalu in Blueprint Glow. No dependencies.
// Run: GITHUB_TOKEN=... node scripts/generate.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const out = join(root, 'assets')
mkdirSync(out, { recursive: true })
const LOGIN = process.env.PROFILE_LOGIN || 'pranz-z'

const N = {
  night: { panel: '#161b22', border: '#30363d', tile: '#0d1117', strong: '#f0f6fc', ink: '#e6edf3', muted: '#9198a1', blue: '#4493f8',
    green: '#3fb950', greenLine: '#238636', levels: ['#30363d', '#1f6feb', '#388bfd', '#79c0ff', '#cae8ff'], spark: '#cae8ff',
    brand: ['#6f8fff', '#8fb4ff', '#7fd3f0', '#ffb08f'] },
  day: { panel: '#f6f8fa', border: '#d1d9e0', tile: '#ffffff', strong: '#1f2328', ink: '#1f2328', muted: '#59636e', blue: '#0969da',
    green: '#1a7f37', greenLine: '#8ddb9e', levels: ['#d1d9e0', '#54aeff', '#218bff', '#0969da', '#0a3069'], spark: '#0969da',
    brand: ['#1d3fd1', '#4f7bff', '#7fd3f0', '#ff9a7a'] },
}
const FRAMI = { bg: '#1c1917', line: '#2b2521', ink: '#f3ebdd', muted: '#c9bba6', amber: '#f2b84b' }
const BP = { paper: '#0d2150', grid: '#294274', ink: '#eef3ff', muted: '#a9b8dc', border: '#465d89', brand: N.night.brand }

const font = (file) => readFileSync(join(out, 'fonts', file)).toString('base64')
const FONTS = {
  sans: `@font-face{font-family:A;font-weight:100 900;src:url(data:font/woff2;base64,${font('archivo-latin-wght-normal.woff2')}) format('woff2')}`,
  italic: `@font-face{font-family:A;font-style:italic;font-weight:100 900;src:url(data:font/woff2;base64,${font('archivo-latin-wght-italic.woff2')}) format('woff2')}`,
  mono: `@font-face{font-family:M;src:url(data:font/woff2;base64,${font('jetbrains-mono-latin-400-normal.woff2')}) format('woff2')}`,
  hand: `@font-face{font-family:C;font-weight:400 700;src:url(data:font/woff2;base64,${font('caveat-latin-wght.woff2')}) format('woff2')}`,
}
const ICONS = JSON.parse(readFileSync(join(root, 'scripts', 'icons.json'), 'utf8')) // Simple Icons paths (CC0)
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const grad = (stops, id, x1, y1, x2, y2) =>
  `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">` +
  stops.map((s, i) => `<stop offset="${[0, 0.4, 0.72, 1][i]}" stop-color="${s}"/>`).join('') + '</linearGradient>'
const svg = (w, h, label, defs, style, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">` +
  `<title>${esc(label)}</title><defs>${defs}</defs><style>${style}` +
  `.s{font-family:A,'Segoe UI',system-ui,sans-serif}.m{font-family:M,Consolas,ui-monospace,monospace}.h{font-family:C,'Segoe Print',cursive}` +
  `@media (prefers-reduced-motion:reduce){*{animation:none!important}.spark{display:none}}</style>${body}</svg>`
const write = (name, s) => { writeFileSync(join(out, name), s); console.log('wrote', name, Math.round(s.length / 1024) + ' KB') }
const LOGO = (id) => `<path d="M196 300L356 176L372 372Z" fill="none" stroke="url(#${id})" stroke-width="26" stroke-linejoin="round"/><circle cx="196" cy="300" r="108" fill="url(#${id})"/><circle cx="356" cy="176" r="66" fill="url(#${id})"/><circle cx="372" cy="372" r="42" fill="url(#${id})"/>`
const pill = (x, y, t, color, line, cw = 6.6) => {
  const tw = t.length * cw, w = tw + 20
  return { w, s: `<rect x="${x}" y="${y}" width="${w}" height="24" rx="12" fill="none" stroke="${line}"/><text class="m" x="${x + 10}" y="${y + 16}" font-size="11" fill="${color}" textLength="${tw}" lengthAdjust="spacingAndGlyphs">${esc(t)}</text>` }
}

// ---------- header ----------
function header(mode) {
  const c = N[mode]
  let chips = '', x = 40
  for (const [t, col, line] of [['Pampanga, PH', c.muted, c.border], ['CS · Magna Cum Laude', c.muted, c.border], ['open to roles', c.green, c.greenLine]]) {
    const p = pill(x, 258, t, col, line); chips += p.s; x += p.w + 8
  }
  const nowCard = (y, mark, title, url) =>
    `<rect x="530" y="${y}" width="270" height="62" rx="12" fill="${c.tile}" stroke="${c.border}"/>${mark}` +
    `<text class="s" x="588" y="${y + 27}" font-size="15" font-weight="650" fill="${c.strong}">${esc(title)}</text>` +
    `<text class="m" x="588" y="${y + 46}" font-size="11" fill="${c.muted}">${esc(url)}</text>`
  const body =
    `<rect x=".5" y=".5" width="839" height="299" rx="16" fill="${c.panel}" stroke="${c.border}"/>` +
    `<text class="m" x="40" y="52" font-size="12" fill="${c.muted}">hello, I'm</text>` +
    `<text class="s" x="38" y="106" font-size="48" font-weight="750" letter-spacing="-1.2" fill="${c.strong}">Franz Michael</text>` +
    `<text class="s" x="38" y="155" font-size="48" font-weight="750" letter-spacing="-1.2" fill="${c.strong}">Cayanan</text>` +
    `<text class="m" x="40" y="186" font-size="15" fill="${c.ink}">AI-native software engineer</text>` +
    `<text class="s" x="40" y="220" font-size="18" fill="${c.muted}">I build software that thinks: business systems</text>` +
    `<text class="s" x="40" y="244" font-size="18" fill="${c.muted}">and the AI features around them.</text>` + chips +
    `<text class="m" x="530" y="94" font-size="11" letter-spacing=".5" fill="${c.muted}">NOW</text>` +
    nowCard(106, `<g transform="translate(546 123) scale(.0547)">${LOGO('hl')}</g>`, 'Building Pabalu', 'pabalu.vercel.app') +
    nowCard(180, `<rect x="546" y="197" width="28" height="28" rx="8" fill="${FRAMI.bg}" stroke="#3a322b"/><text class="h" x="560" y="218" font-size="22" font-weight="700" fill="${FRAMI.amber}" text-anchor="middle">F</text>`, 'Portfolio: Frami', 'frami-devplace.vercel.app')
  return svg(840, 300, "Franz Michael Cayanan, AI-native software engineer. I build software that thinks: business systems and the AI features around them. Now building Pabalu; portfolio: Frami DevPlace.",
    grad(c.brand, 'hl', 96, 80, 432, 448), FONTS.sans + FONTS.mono + FONTS.hand, body)
}

// ---------- tools (icon tiles) ----------
const TOOL_ROWS = [
  ['languages', ['TypeScript', 'JavaScript', 'Python', 'Dart', 'C#', 'PHP', 'SQL']],
  ['frameworks', ['Next.js', 'React', 'Node.js', 'Tailwind', 'Flutter', 'Laravel', 'ASP.NET Core']],
  ['data', ['PostgreSQL', 'Supabase', 'Prisma', 'Drizzle', 'MySQL', 'SQL Server']],
  ['ai', ['Anthropic', 'OpenAI', 'Gemini', 'Ollama', 'MCP', 'RAG', 'PyTorch', 'Hugging Face']],
  ['ship', ['Git', 'GitHub Actions', 'Vercel', 'Docker']],
]
const SHORT = { 'C#': 'C#', SQL: 'SQL', 'SQL Server': 'MSSQL', OpenAI: 'OAI', RAG: 'RAG' }
function tools(mode) {
  const c = N[mode]
  const h = 44 + TOOL_ROWS.length * 40 + (TOOL_ROWS.length - 1) * 14
  let body = `<rect x=".5" y=".5" width="839" height="${h - 1}" rx="16" fill="${c.panel}" stroke="${c.border}"/>`
  TOOL_ROWS.forEach(([label, items], r) => {
    const y = 22 + r * 54
    body += `<text class="m" x="26" y="${y + 24}" font-size="12" fill="${c.muted}">${label}</text>`
    items.forEach((name, i) => {
      const x = 130 + i * 48, ic = ICONS[name]
      body += `<g class="t" style="animation-delay:${(r * 0.06 + i * 0.03).toFixed(2)}s"><title>${esc(name)}</title><rect x="${x + 0.5}" y="${y + 0.5}" width="39" height="39" rx="10" fill="${c.tile}" stroke="${c.border}"/>` +
        (ic ? `<path transform="translate(${x + 10} ${y + 10}) scale(.8333)" d="${ic.p}" fill="${c.ink}"/>`
            : `<text class="m" x="${x + 20}" y="${y + 24}" font-size="${SHORT[name].length > 3 ? 9 : 12}" font-weight="600" fill="${c.ink}" text-anchor="middle">${esc(SHORT[name])}</text>`) + '</g>'
    })
  })
  const style = FONTS.mono + `.t{animation:fade .5s ease-out both}@keyframes fade{from{opacity:0;transform:translateY(4px)}}`
  return svg(840, h, 'Tools. ' + TOOL_ROWS.map(([l, i]) => `${l}: ${i.join(', ')}`).join('. '), '', style, body)
}

// ---------- activity ----------
async function calendar() {
  const token = process.env.GITHUB_TOKEN
  if (!token) throw new Error('GITHUB_TOKEN is not set')
  const q = `query($l:String!){user(login:$l){contributionsCollection{contributionCalendar{weeks{contributionDays{date contributionCount}}}}}}`
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST', headers: { Authorization: `bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'profile-cards' },
    body: JSON.stringify({ query: q, variables: { l: LOGIN } }),
  })
  const json = await res.json()
  if (!res.ok || json.errors) throw new Error('GitHub API error: ' + JSON.stringify(json.errors || json))
  return json.data.user.contributionsCollection.contributionCalendar.weeks.flatMap((w) => w.contributionDays)
}
const fmt = (iso, opts = {}) => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC', ...opts })

function activity(mode, days) {
  const c = N[mode]
  const counts = days.map((d) => d.contributionCount)
  let end = counts.length - 1
  if (counts[end] === 0 && counts[end - 1] > 0) end-- // today not done yet: the streak is still alive
  let streak = 0
  for (let i = end; i >= 0 && counts[i] > 0; i--) streak++
  let best = 0, run = 0, bestEnd = 0
  counts.forEach((n, k) => { run = n > 0 ? run + 1 : 0; if (run > best) { best = run; bestEnd = k } })
  const total = counts.reduce((a, n) => a + n, 0)
  const offset = new Date(days[0].date + 'T00:00:00Z').getUTCDay()
  const GX = 49, GY = 212
  const pos = (k) => ({ x: GX + Math.floor((k + offset) / 7) * 14 + 7, y: GY + ((k + offset) % 7) * 14 + 7, col: Math.floor((k + offset) / 7) })
  const nz = counts.filter((n) => n > 0).sort((a, b) => a - b)
  const q = (p) => nz[Math.floor(p * (nz.length - 1))] || 1
  const sStart = end - streak + 1
  const cs = streak ? pos(sStart).col : 99, ce = pos(end).col
  const SKY = 1.8, SEG = 0.6
  // sky: every day fades in softly, sweeping left to right with a little scatter
  const jitter = (k) => ((k * 7919) % 13) * 22
  let nodes = ''
  counts.forEach((n, k) => {
    const p = pos(k), lv = n === 0 ? 0 : n <= q(0.25) ? 1 : n <= q(0.5) ? 2 : n <= q(0.75) ? 3 : 4
    nodes += `<circle class="n" style="animation-delay:${p.col * 22 + jitter(k)}ms,${SKY}s" cx="${p.x}" cy="${p.y}" r="${[1.5, 2.5, 3.5, 4.5, 5.5][lv]}" fill="${c.levels[lv]}"><title>${esc(fmt(days[k].date, { year: 'numeric' }))}: ${n} contribution${n === 1 ? '' : 's'}</title></circle>`
  })
  // constellation: the brightest day of each streak week becomes a star, joined in order
  const starsOf = (a, b) => {
    const byCol = new Map()
    for (let j = a; j <= b; j++) { const col = pos(j).col; const cur = byCol.get(col); if (cur === undefined || counts[j] >= counts[cur]) byCol.set(col, j) }
    const list = [...byCol.values()]
    if (list.at(-1) !== b) list.push(b)
    return list
  }
  let line = '', stars = ''
  const head = pos(end)
  if (best > 1 && bestEnd !== end) {
    const bs = starsOf(bestEnd - best + 1, bestEnd).map(pos)
    line += `<polyline points="${bs.map((p) => p.x + ',' + p.y).join(' ')}" fill="none" stroke="${c.muted}" stroke-width="1" stroke-dasharray="2 3" stroke-linejoin="round" opacity=".7"/>`
  }
  let after = SKY
  if (streak > 1) {
    const st = starsOf(sStart, end).map(pos)
    st.forEach((p, i) => {
      const t = SKY + i * SEG
      if (i > 0) {
        const o = st[i - 1]
        line += `<line class="seg" pathLength="1" style="animation-delay:${(t - SEG).toFixed(2)}s" x1="${o.x}" y1="${o.y}" x2="${p.x}" y2="${p.y}" stroke="${c.spark}" stroke-width="1.6" stroke-linecap="round" opacity=".9"/>`
      }
      const tw = (2.4 + (i % 4) * 0.7).toFixed(1)
      stars += `<circle class="glow" style="animation-delay:${t.toFixed(2)}s,${(t + 0.9).toFixed(2)}s;animation-duration:.9s,${tw}s" cx="${p.x}" cy="${p.y}" r="8" fill="${c.blue}" filter="url(#bl)"/>` +
        `<circle class="star" style="animation-delay:${t.toFixed(2)}s" cx="${p.x}" cy="${p.y}" r="3.4" fill="${c.spark}"/>`
    })
    after = SKY + (st.length - 1) * SEG + 0.4
    line += `<circle class="spark" style="animation-delay:${after.toFixed(2)}s" r="2.2" fill="${c.spark}" filter="url(#sg)"><animateMotion dur="${Math.max(4, st.length * 0.6).toFixed(1)}s" begin="${after.toFixed(2)}s" repeatCount="indefinite" keyPoints="0;1" keyTimes="0;1" calcMode="linear" path="M${st.map((p) => p.x + ' ' + p.y).join(' L')}"/></circle>`
  }
  line += stars + `<circle class="head" style="animation-delay:${after.toFixed(2)}s" cx="${head.x}" cy="${head.y}" r="7.5" fill="none" stroke="${c.blue}" stroke-width="2"/>`
  // month labels
  let months = '', seen = new Set()
  days.forEach((d, k) => {
    const dt = new Date(d.date + 'T00:00:00Z')
    if ((k + offset) % 7 === 0 && dt.getUTCDate() <= 7) {
      const key = dt.getUTCFullYear() + '-' + dt.getUTCMonth()
      if (!seen.has(key)) { seen.add(key); months += `<text class="m" x="${GX + pos(k).col * 14}" y="204" font-size="10" fill="${c.muted}">${fmt(d.date, { day: undefined })}</text>` }
    }
  })
  const col = (cx, num, label, range, color = c.ink) =>
    `<text class="s" x="${cx}" y="98" font-size="38" font-weight="750" letter-spacing="-1" fill="${c.strong}" text-anchor="middle">${esc(num)}</text>` +
    `<text class="s" x="${cx}" y="132" font-size="13" font-weight="600" fill="${color}" text-anchor="middle">${esc(label)}</text>` +
    `<text class="m" x="${cx}" y="152" font-size="11" fill="${c.muted}" text-anchor="middle">${esc(range)}</text>`
  const range = (a, b) => (a === b ? fmt(days[a].date) : `${fmt(days[a].date)} – ${fmt(days[b].date)}`)
  let legend = `<text class="m" x="${GX}" y="333" font-size="10" fill="${c.muted}">less</text>`
  c.levels.forEach((f, i) => { legend += `<circle cx="${GX + 40 + i * 16}" cy="330" r="${[1.5, 2.5, 3.5, 4.5, 5.5][i]}" fill="${f}"/>` })
  legend += `<text class="m" x="${GX + 126}" y="333" font-size="10" fill="${c.muted}">more</text>` +
    `<line x1="${GX + 742 - 180}" y1="330" x2="${GX + 742 - 166}" y2="330" stroke="${c.blue}" stroke-width="2"/><text class="m" x="${GX + 742 - 160}" y="333" font-size="10" fill="${c.muted}">current streak</text>` +
    `<circle cx="${GX + 742 - 50}" cy="330" r="4.5" fill="none" stroke="${c.blue}" stroke-width="2"/><text class="m" x="${GX + 742 - 40}" y="333" font-size="10" fill="${c.muted}">today</text>`
  const updated = fmt(days.at(-1).date, { year: 'numeric' })
  const body =
    `<rect x=".5" y=".5" width="839" height="371" rx="16" fill="${c.panel}" stroke="${c.border}"/>` +
    col(161, total.toLocaleString('en-US'), 'Total contributions', `${fmt(days[0].date, { year: 'numeric' })} – Today`) +
    `<line x1="290" y1="30" x2="290" y2="152" stroke="${c.border}"/><line x1="550" y1="30" x2="550" y2="152" stroke="${c.border}"/>` +
    `<circle class="ring" cx="420" cy="66" r="44" fill="none" stroke="${c.blue}" stroke-width="4" pathLength="100"/>` +
    `<rect x="408" y="12" width="24" height="24" fill="${c.panel}"/><path transform="translate(409 12)" d="M12 3c1 3 4 5 4 9a4 4 0 0 1-8 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 0-8z" fill="none" stroke="${c.blue}" stroke-width="1.8" stroke-linejoin="round"/>` +
    `<text class="s" x="420" y="79" font-size="36" font-weight="750" letter-spacing="-1" fill="${c.strong}" text-anchor="middle">${streak}</text>` +
    `<text class="s" x="420" y="132" font-size="13" font-weight="600" fill="${c.blue}" text-anchor="middle">Current streak</text>` +
    `<text class="m" x="420" y="152" font-size="11" fill="${c.muted}" text-anchor="middle">${streak ? esc(range(sStart, end)) : 'starts with the next commit'}</text>` +
    col(679, String(best), 'Longest streak', best ? range(bestEnd - best + 1, bestEnd) : '–') +
    `<line x1="32" y1="178" x2="808" y2="178" stroke="${c.border}"/>` + months + nodes + line + legend +
    `<text class="m" x="420" y="358" font-size="11" fill="${c.muted}" text-anchor="middle">Updated ${esc(updated)} from GitHub's contribution calendar · private work counted, never shown</text>`
  const style = FONTS.sans + FONTS.mono +
    `.n{animation-name:sky,dim;animation-duration:1s,1.4s;animation-timing-function:ease-out,ease-in-out;animation-fill-mode:backwards,forwards}@keyframes sky{from{opacity:0}}@keyframes dim{to{opacity:.32}}` +
    `.seg{stroke-dasharray:1;animation:draw ${SEG}s cubic-bezier(.45,0,.25,1) both}@keyframes draw{from{stroke-dashoffset:1}}` +
    `.star{transform-box:fill-box;transform-origin:center;animation:bloom .9s cubic-bezier(.2,.8,.2,1) both}@keyframes bloom{0%{transform:scale(0);opacity:0}45%{transform:scale(1.9);opacity:1}100%{transform:scale(1)}}` +
    `.glow{transform-box:fill-box;transform-origin:center;opacity:0;animation-name:flare,twinkle;animation-timing-function:ease-out,ease-in-out;animation-iteration-count:1,infinite;animation-fill-mode:forwards,none}` +
    `@keyframes flare{0%{opacity:0;transform:scale(.2)}40%{opacity:.9;transform:scale(1.6)}100%{opacity:.45;transform:scale(1)}}@keyframes twinkle{0%,100%{opacity:.45;transform:scale(1)}50%{opacity:.15;transform:scale(.7)}}` +
    `.ring{stroke-dasharray:100;animation:draw 1.2s ease-out both;transform:rotate(-90deg);transform-box:fill-box;transform-origin:center}` +
    `.head{transform-box:fill-box;transform-origin:center;animation:pulse 1.8s ease-in-out infinite}@keyframes pulse{50%{transform:scale(1.5);opacity:.35}}` +
    `.spark{animation:fadein .6s both}@keyframes fadein{from{opacity:0}}`
  const label = `${total} contributions in the last year. Current streak: ${streak} days. Longest streak: ${best} days.`
  return svg(840, 372, label, `<filter id="bl" x="-2" y="-2" width="5" height="5"><feGaussianBlur stdDeviation="2.4"/></filter><filter id="sg" x="-2" y="-2" width="5" height="5"><feGaussianBlur stdDeviation="1.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`, style, body)
}

// ---------- project cards ----------
function cardFrami() {
  const f = FRAMI
  let lines = ''
  for (let y = 23; y < 236; y += 24) lines += `<line x1="0" y1="${y + 0.5}" x2="412" y2="${y + 0.5}" stroke="${f.line}"/>`
  const body =
    `<rect width="412" height="236" rx="16" fill="${f.bg}"/><g clip-path="url(#c)">${lines}<line x1="30.5" y1="0" x2="30.5" y2="236" stroke="${f.amber}" opacity=".35"/></g>` +
    `<text class="m" x="46" y="36" font-size="11" fill="${f.muted}">frami-devplace.vercel.app</text>` +
    `<text class="h" x="46" y="88" font-size="46" font-weight="700" fill="${f.ink}">Frami DevPlace</text>` +
    `<path d="M48 101c40-4 90-5 150-3 18 1 32 0 46-2" fill="none" stroke="${f.amber}" stroke-width="3" stroke-linecap="round"/>` +
    `<text class="s" x="46" y="138" font-size="14" fill="${f.ink}">My portfolio and developer workspace.</text>` +
    `<text class="s" x="46" y="160" font-size="14" fill="${f.ink}">16 projects with case studies, plus a</text>` +
    `<text class="s" x="46" y="182" font-size="14" fill="${f.ink}">project board that syncs with GitHub.</text>` +
    `<text class="m" x="46" y="216" font-size="11" fill="${f.muted}">Next.js · Supabase · Vercel</text>` +
    `<text class="h" x="388" y="218" font-size="24" font-weight="600" fill="${f.amber}" text-anchor="end">open it →</text>`
  return svg(412, 236, 'Frami DevPlace: my portfolio and developer workspace. 16 projects with case studies, plus a project board that syncs with GitHub.',
    `<clipPath id="c"><rect width="412" height="236" rx="16"/></clipPath>`, FONTS.sans + FONTS.mono + FONTS.hand, body)
}

function cardPabalu() {
  let chips = '', x = 28
  for (const t of ['static analysis', 'MCP', 'no AI needed']) { const p = pill(x, 194, t, BP.muted, BP.border); chips += p.s; x += p.w + 6 }
  const body =
    `<rect width="412" height="236" rx="16" fill="${BP.paper}"/><rect width="412" height="236" rx="16" fill="url(#d)"/>` +
    `<g transform="translate(326 18) scale(.125)">${LOGO('l')}</g>` +
    `<text class="m" x="28" y="36" font-size="11" fill="${BP.muted}">pabalu.vercel.app</text>` +
    `<text class="s" x="28" y="80" font-size="30" font-weight="750" letter-spacing="-.5" fill="${BP.ink}">Pabalu</text>` +
    `<text class="s" x="28" y="102" font-size="13" font-style="italic" fill="${BP.muted}">Kapampangan for “let them know”.</text>` +
    `<text class="s" x="28" y="134" font-size="14" fill="${BP.ink}">Reads an AI-built app and draws its system,</text>` +
    `<text class="s" x="28" y="156" font-size="14" fill="${BP.ink}">data flow and database. Your coding agent</text>` +
    `<text class="s" x="28" y="178" font-size="14" fill="${BP.ink}">reads the changes you sketch, over MCP.</text>` +
    chips + `<rect x="16" y="231" width="380" height="2" rx="1" fill="url(#g)"/>`
  return svg(412, 236, 'Pabalu: reads an AI-built app and draws its system, data flow and database. Your coding agent reads the changes you sketch, over MCP.',
    grad(BP.brand, 'g', 0, 0, 412, 0) + grad(BP.brand, 'l', 96, 80, 432, 448) +
    `<pattern id="d" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="1.1" fill="${BP.grid}"/></pattern>`,
    FONTS.sans + FONTS.italic + FONTS.mono, body)
}

// ---------- run ----------
for (const m of ['night', 'day']) { write(`header-${m}.svg`, header(m)); write(`tools-${m}.svg`, tools(m)) }
write('card-frami.svg', cardFrami())
write('card-pabalu.svg', cardPabalu())
const days = await calendar()
for (const m of ['night', 'day']) write(`activity-${m}.svg`, activity(m, days))
