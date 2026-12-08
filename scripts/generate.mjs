// Draws the profile cards as SVG in Pabalu's Blueprint Glow look, with Frami's amber notebook touches.
// No dependencies. Run: GITHUB_TOKEN=... node scripts/generate.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const out = join(root, 'assets')
mkdirSync(out, { recursive: true })
const LOGIN = process.env.PROFILE_LOGIN || 'pranz-z'

// Blueprint tokens (Pabalu src/shared/blueprint.ts) + Blueprint Glow gradient (ADR-0031) + Frami amber.
const T = {
  night: { paper: '#0d2150', panel: '#132b63', grid: '#294274', ink: '#eef3ff', muted: '#a9b8dc', accent: '#cfe0ff',
    border: '#465d89', amber: '#f2b84b', brand: ['#6f8fff', '#8fb4ff', '#7fd3f0', '#ffb08f'] },
  day: { paper: '#f4f1e8', panel: '#fffdf8', grid: '#d6cdb6', ink: '#121c33', muted: '#4f5a74', accent: '#1d3fd1',
    border: '#b9b6ac', amber: '#9a5800', brand: ['#1d3fd1', '#4f7bff', '#7fd3f0', '#ff9a7a'] },
}
const FRAMI = { bg: '#1c1917', line: '#2b2521', ink: '#f3ebdd', muted: '#c9bba6', amber: '#f2b84b' }

const font = (file) => readFileSync(join(out, 'fonts', file)).toString('base64')
const FONTS = {
  sans: `@font-face{font-family:A;font-weight:100 900;src:url(data:font/woff2;base64,${font('archivo-latin-wght-normal.woff2')}) format('woff2')}`,
  italic: `@font-face{font-family:A;font-style:italic;font-weight:100 900;src:url(data:font/woff2;base64,${font('archivo-latin-wght-italic.woff2')}) format('woff2')}`,
  mono: `@font-face{font-family:M;src:url(data:font/woff2;base64,${font('jetbrains-mono-latin-400-normal.woff2')}) format('woff2')}`,
}
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const brandDef = (c, id, x1, y1, x2, y2) =>
  `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">` +
  c.brand.map((s, i) => `<stop offset="${[0, 0.4, 0.72, 1][i]}" stop-color="${s}"/>`).join('') + '</linearGradient>'
const dots = (id, color, gap = 16) =>
  `<pattern id="${id}" width="${gap}" height="${gap}" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="1.1" fill="${color}"/></pattern>`
const svg = (w, h, label, defs, style, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">` +
  `<title>${esc(label)}</title><defs>${defs}</defs><style>${style}` +
  `.s{font-family:A,'Segoe UI',system-ui,sans-serif}.m{font-family:M,Consolas,ui-monospace,monospace}` +
  `@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>${body}</svg>`
const write = (name, s) => { writeFileSync(join(out, name), s); console.log('wrote', name, Math.round(s.length / 1024) + ' KB') }

// ---------- header ----------
function header(mode) {
  const c = T[mode]
  const stars = [
    { id: 'pabalu', x: 625, y: 178, r: 20, label: 'pabalu', lx: -12, ly: 44 },
    { id: 'frami', x: 752, y: 104, r: 14, label: 'frami-devplace', lx: -30, ly: 34 },
    { id: 'mcp', x: 772, y: 246, r: 9, label: 'mcp', lx: 18, ly: 4 },
    { id: 'rag', x: 548, y: 92, r: 6, label: 'rag', lx: -16, ly: -14 },
    { id: 'llm', x: 528, y: 262, r: 5, label: 'local llms', lx: -10, ly: 24 },
    { id: 'pos', x: 688, y: 286, r: 4, label: 'pos · booking', lx: 10, ly: 22 },
  ]
  const at = Object.fromEntries(stars.map((s) => [s.id, s]))
  const edges = [['pabalu', 'frami'], ['frami', 'mcp'], ['mcp', 'pabalu'], ['pabalu', 'rag'], ['pabalu', 'llm'], ['mcp', 'pos'], ['rag', 'frami']]
  const edgeSvg = edges.map(([a, b], i) => {
    const p = at[a], q = at[b], len = Math.hypot(q.x - p.x, q.y - p.y)
    const main = i < 3
    return `<line class="e" x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}" stroke="url(#g)" stroke-width="${main ? 3 : 1.5}" stroke-linecap="round" opacity="${main ? 1 : 0.55}" style="stroke-dasharray:${len};--l:${len};animation-delay:${0.25 + i * 0.12}s"/>`
  }).join('')
  const starSvg = stars.map((s, i) =>
    `<circle class="st" cx="${s.x}" cy="${s.y}" r="${s.r}" fill="url(#g)" style="animation-delay:${0.1 + i * 0.1}s"/>` +
    `<text class="m lb" x="${s.x + s.lx}" y="${s.y + s.ly}" font-size="12" fill="${c.muted}" text-anchor="${s.lx < 0 ? 'end' : 'start'}" style="animation-delay:${0.6 + i * 0.1}s">${esc(s.label)}</text>`).join('')
  const style = FONTS.sans + FONTS.italic + FONTS.mono +
    `.st{transform-box:fill-box;transform-origin:center;animation:pop .6s cubic-bezier(.2,.9,.3,1.2) both}` +
    `.e{animation:draw .9s ease-out both}.lb,.fade{animation:fade .6s ease-out both}` +
    `.hand{stroke-dasharray:var(--l);animation:draw 1s ease-in-out 1.3s both}` +
    `@keyframes pop{from{transform:scale(0);opacity:0}}@keyframes draw{from{stroke-dashoffset:var(--l)}}@keyframes fade{from{opacity:0;transform:translateY(4px)}}`
  const body =
    `<rect width="840" height="320" rx="16" fill="${c.paper}"/><rect width="840" height="320" rx="16" fill="url(#d)"/>` +
    `<text class="m fade" x="40" y="54" font-size="12" fill="${c.muted}">pranz-z / Profile / System</text>` +
    `<text class="s fade" x="40" y="112" font-size="46" font-weight="750" fill="${c.ink}" letter-spacing="-1">Franz Michael</text>` +
    `<text class="s fade" x="40" y="162" font-size="46" font-weight="750" fill="${c.ink}" letter-spacing="-1">Cayanan</text>` +
    `<text class="m fade" x="40" y="198" font-size="15" fill="${c.accent}">AI-native software engineer</text>` +
    `<text class="s fade" x="40" y="250" font-size="23" font-style="italic" font-weight="560" fill="${c.amber}" textLength="318" lengthAdjust="spacingAndGlyphs" style="animation-delay:.9s">I build software that thinks.</text>` +
    // Frami touches: hand-drawn underline, margin arrow into the constellation, circle around frami.
    `<path class="hand" d="M282 259c14-3 30-4 46-2 10 1 21 0 30-3" fill="none" stroke="${c.amber}" stroke-width="2.5" stroke-linecap="round" style="--l:90"/>` +
    `<path class="hand" d="M372 244c40-22 90-44 160-58m-14-9 16 8-12 13" fill="none" stroke="${c.amber}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity=".9" style="--l:230;animation-delay:1.7s"/>` +
    `<path class="hand" d="M731 82c16-9 38-6 45 8 8 15-6 33-25 35-20 2-33-11-28-27 3-9 11-14 20-15" fill="none" stroke="${c.amber}" stroke-width="2" stroke-linecap="round" style="--l:200;animation-delay:2s"/>` +
    `<text class="m fade" x="40" y="290" font-size="12" fill="${c.muted}">Pampanga, Philippines · CS, Magna Cum Laude</text>` +
    edgeSvg + starSvg +
    `<rect x="16" y="316" width="808" height="2" rx="1" fill="url(#g)"/>`
  return svg(840, 320, 'Franz Michael Cayanan, AI-native software engineer. I build software that thinks.',
    brandDef(c, 'g', 500, 80, 800, 320) + dots('d', c.grid), style, body)
}

// ---------- tools ----------
function tools(mode) {
  const c = T[mode]
  const rows = [
    ['languages', ['TypeScript', 'JavaScript', 'Python', 'Dart', 'C#', 'PHP', 'SQL']],
    ['frameworks', ['Next.js', 'React', 'Node.js', 'Tailwind', 'Flutter', 'Laravel', 'ASP.NET Core']],
    ['data', ['PostgreSQL', 'Supabase', 'Prisma', 'Drizzle', 'MySQL', 'SQL Server']],
    ['ai', ['Anthropic', 'OpenAI', 'Gemini', 'Ollama', 'MCP', 'RAG', 'PyTorch', 'Hugging Face']],
    ['ship', ['Git', 'GitHub Actions', 'Vercel', 'Docker']],
  ]
  let body = `<rect width="840" height="224" rx="16" fill="${c.panel}" stroke="${c.border}"/>`
  rows.forEach(([label, items], r) => {
    const y = 34 + r * 38
    body += `<circle cx="34" cy="${y}" r="4" fill="url(#g)"/><text class="m" x="48" y="${y + 4}" font-size="12" fill="${c.muted}">${label}</text>`
    let x = 150
    body += `<line x1="128" y1="${y}" x2="${x - 6}" y2="${y}" stroke="${c.border}" stroke-dasharray="2 3"/>`
    items.forEach((t, i) => {
      const tw = t.length * 7.2, w = tw + 24
      body += `<g class="p" style="animation-delay:${(r * 0.08 + i * 0.04).toFixed(2)}s"><rect x="${x}" y="${y - 13}" width="${w}" height="26" rx="13" fill="${c.paper}" stroke="${c.border}"/>` +
        `<text class="s" x="${x + 12}" y="${y + 4.5}" font-size="13" font-weight="500" fill="${c.ink}" textLength="${tw}" lengthAdjust="spacingAndGlyphs">${esc(t)}</text></g>`
      x += w + 8
    })
  })
  const style = FONTS.sans + FONTS.mono + `.p{animation:fade .5s ease-out both}@keyframes fade{from{opacity:0;transform:translateX(-6px)}}`
  return svg(840, 224, 'Tools: ' + rows.map(([l, i]) => `${l}: ${i.join(', ')}`).join('. '), brandDef(c, 'g', 0, 0, 0, 224), style, body)
}

// ---------- activity ----------
async function calendar() {
  const token = process.env.GITHUB_TOKEN
  if (!token) throw new Error('GITHUB_TOKEN is not set')
  const q = `query($l:String!){user(login:$l){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}`
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST', headers: { Authorization: `bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'profile-cards' },
    body: JSON.stringify({ query: q, variables: { l: LOGIN } }),
  })
  const json = await res.json()
  if (!res.ok || json.errors) throw new Error('GitHub API error: ' + JSON.stringify(json.errors || json))
  const cal = json.data.user.contributionsCollection.contributionCalendar
  return { total: cal.totalContributions, days: cal.weeks.flatMap((w) => w.contributionDays) }
}

function streaks(days) {
  let end = days.length - 1
  if (days[end].contributionCount === 0) end-- // today not done yet: the streak is still alive
  let cur = 0
  for (let i = end; i >= 0 && days[i].contributionCount > 0; i--) cur++
  let best = 0, run = 0, bestEnd = -1
  days.forEach((d, i) => { run = d.contributionCount > 0 ? run + 1 : 0; if (run > best) { best = run; bestEnd = i } })
  const busiest = days.reduce((a, d) => (d.contributionCount > a.contributionCount ? d : a), days[0])
  return { cur, curStart: cur ? days[end - cur + 1].date : null, curEnd: end, best, busiest }
}
const fmt = (iso, year = false) => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC', ...(year ? { year: 'numeric' } : {}) })

function activity(mode, data) {
  const c = T[mode]
  const { days, total } = data
  const s = streaks(days)
  // Last 26 full columns: keep the calendar's week alignment.
  const startIdx = Math.max(0, days.length - (25 * 7 + (new Date(days.at(-1).date + 'T00:00:00Z').getUTCDay() + 1)))
  const shown = days.slice(startIdx)
  const counts = shown.map((d) => d.contributionCount).filter((n) => n > 0).sort((a, b) => a - b)
  const qt = (p) => counts[Math.floor(p * (counts.length - 1))] || 1
  const [q1, q2, q3] = [qt(0.25), qt(0.5), qt(0.75)]
  const gx = 452, gy = 74, cell = 14
  const pos = shown.map((d, i) => {
    const offset = new Date(shown[0].date + 'T00:00:00Z').getUTCDay()
    const k = i + offset
    return { x: gx + Math.floor(k / 7) * cell + 7, y: gy + (k % 7) * cell + 7, d }
  })
  let stars = ''
  pos.forEach(({ x, y, d }) => {
    const n = d.contributionCount
    if (!n) { stars += `<circle cx="${x}" cy="${y}" r="1.4" fill="${c.grid}"/>`; return }
    const r = n <= q1 ? 2.4 : n <= q2 ? 3.3 : n <= q3 ? 4.2 : 5.2
    stars += `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#g)"><title>${esc(fmt(d.date, true))}: ${n} contribution${n > 1 ? 's' : ''}</title></circle>`
  })
  // The current streak drawn as one path through its days ("the path so far").
  const endShown = s.curEnd - startIdx
  const pathPts = s.cur ? pos.slice(Math.max(0, endShown - s.cur + 1), endShown + 1) : []
  let path = '', ring = ''
  if (pathPts.length > 1) {
    const dstr = pathPts.map((p, i) => `${i ? 'L' : 'M'}${p.x} ${p.y}`).join('')
    let len = 0; for (let i = 1; i < pathPts.length; i++) len += Math.hypot(pathPts[i].x - pathPts[i - 1].x, pathPts[i].y - pathPts[i - 1].y)
    path = `<path class="pt" d="${dstr}" fill="none" stroke="url(#g)" stroke-width="1.6" stroke-linejoin="round" opacity=".85" style="stroke-dasharray:${len.toFixed(0)};--l:${len.toFixed(0)}"/>`
  }
  const last = pathPts.at(-1) || pos.at(-1)
  ring = `<circle cx="${last.x}" cy="${last.y}" r="8.5" fill="none" stroke="url(#g)" stroke-width="3"/>`
  const bullet = (y, html) => `<circle cx="38" cy="${y - 5}" r="2.5" fill="${c.muted}"/><text class="s" x="50" y="${y}" font-size="15" fill="${c.ink}">${html}</text>`
  const b = (t) => `<tspan font-weight="700">${esc(t)}</tspan>`
  const updated = days.at(-1).date
  const body =
    `<rect width="840" height="268" rx="16" fill="${c.panel}" stroke="${c.border}"/>` +
    `<text class="m" x="32" y="40" font-size="12" fill="${c.muted}">Inspector</text>` +
    `<text class="s" x="32" y="70" font-size="20" font-weight="700" fill="${c.ink}">Profile summary</text>` +
    bullet(108, `${b(total.toLocaleString('en-US'))} contributions in the last year.`) +
    bullet(140, s.cur ? `Current streak: ${b(s.cur + (s.cur === 1 ? ' day' : ' days'))}, since ${esc(fmt(s.curStart))}.` : 'No current streak. Today is a good day.') +
    bullet(172, `Longest streak this year: ${b(s.best + ' days')}.`) +
    bullet(204, `Busiest day: ${esc(fmt(s.busiest.date))}, ${b(String(s.busiest.contributionCount))} contributions.`) +
    `<text class="m" x="452" y="40" font-size="12" fill="${c.muted}">The path so far · last 26 weeks</text>` +
    `<rect x="436" y="56" width="384" height="134" rx="12" fill="${c.paper}"/><rect x="436" y="56" width="384" height="134" rx="12" fill="url(#d)" opacity=".6"/>` +
    stars + path + ring +
    `<circle cx="458" cy="210" r="3.3" fill="url(#g)"/><text class="m" x="468" y="214" font-size="11" fill="${c.muted}">a day with work</text>` +
    `<line x1="588" y1="210" x2="606" y2="210" stroke="url(#g)" stroke-width="2"/><text class="m" x="612" y="214" font-size="11" fill="${c.muted}">current streak</text>` +
    `<circle cx="728" cy="210" r="6" fill="none" stroke="url(#g)" stroke-width="2.5"/><text class="m" x="740" y="214" font-size="11" fill="${c.muted}">latest</text>` +
    `<text class="m" x="32" y="248" font-size="11" fill="${c.muted}">Updated ${esc(fmt(updated, true))} from GitHub's contribution calendar. Private work is counted, never shown.</text>`
  const style = FONTS.sans + FONTS.mono + `.pt{animation:draw 2.4s ease-in-out .3s both}@keyframes draw{from{stroke-dashoffset:var(--l)}}`
  const label = `Profile summary: ${total} contributions in the last year; current streak ${s.cur} days; longest streak ${s.best} days.`
  return svg(840, 268, label, brandDef(c, 'g', 436, 56, 820, 190) + dots('d', c.grid, 14), style, body)
}

// ---------- project cards ----------
function cardFrami() {
  const f = FRAMI
  let lines = ''
  for (let y = 46; y < 220; y += 24) lines += `<line x1="0" y1="${y}" x2="410" y2="${y}" stroke="${f.line}"/>`
  const body =
    `<rect width="410" height="220" rx="16" fill="${f.bg}"/><g clip-path="url(#c)">${lines}<line x1="30" y1="0" x2="30" y2="220" stroke="${f.amber}" opacity=".35"/></g>` +
    `<text class="m" x="46" y="34" font-size="11" fill="${f.muted}">frami-devplace.vercel.app</text>` +
    `<text class="s" x="46" y="82" font-size="28" font-weight="750" fill="${f.ink}" letter-spacing="-.5">Frami DevPlace</text>` +
    `<path d="M46 92c40-4 90-5 150-3 20 1 40 0 54-2" fill="none" stroke="${f.amber}" stroke-width="3" stroke-linecap="round"/>` +
    `<text class="s" x="46" y="124" font-size="14" fill="${f.ink}">My portfolio and developer workspace.</text>` +
    `<text class="s" x="46" y="146" font-size="14" fill="${f.ink}">16 projects with case studies, plus a</text>` +
    `<text class="s" x="46" y="168" font-size="14" fill="${f.ink}">project board that syncs with GitHub.</text>` +
    `<text class="m" x="46" y="200" font-size="11" fill="${f.muted}">Next.js · Supabase · Vercel</text>` +
    `<text class="s" x="364" y="200" font-size="15" font-style="italic" font-weight="600" fill="${f.amber}" text-anchor="end">open it</text>` +
    `<path d="M370 195c8-1 15-1 22 0m-6-6 7 6-7 6" fill="none" stroke="${f.amber}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`
  return svg(410, 220, 'Frami DevPlace: my portfolio and developer workspace. 16 projects with case studies, plus a project board that syncs with GitHub.',
    `<clipPath id="c"><rect width="410" height="220" rx="16"/></clipPath>`, FONTS.sans + FONTS.italic + FONTS.mono, body)
}

function cardPabalu() {
  const c = T.night
  const pill = (x, t) => { const tw = t.length * 6.8, w = tw + 20; return [`<rect x="${x}" y="186" width="${w}" height="22" rx="11" fill="none" stroke="${c.border}"/><text class="m" x="${x + 10}" y="201" font-size="11" fill="${c.muted}" textLength="${tw}" lengthAdjust="spacingAndGlyphs">${esc(t)}</text>`, x + w + 6] }
  let chips = '', x = 32
  for (const t of ['static analysis', 'MCP', 'no AI needed']) { const [s, nx] = pill(x, t); chips += s; x = nx }
  const body =
    `<rect width="410" height="220" rx="16" fill="${c.paper}"/><rect width="410" height="220" rx="16" fill="url(#d)"/>` +
    `<g transform="translate(318 22) scale(.15)"><path d="M196 300L356 176L372 372Z" fill="none" stroke="url(#l)" stroke-width="24" stroke-linejoin="round"/><circle cx="196" cy="300" r="108" fill="url(#l)"/><circle cx="356" cy="176" r="66" fill="url(#l)"/><circle cx="372" cy="372" r="42" fill="url(#l)"/></g>` +
    `<text class="m" x="32" y="34" font-size="11" fill="${c.muted}">pabalu.vercel.app</text>` +
    `<text class="s" x="32" y="82" font-size="28" font-weight="750" fill="${c.ink}" letter-spacing="-.5">Pabalu</text>` +
    `<text class="s" x="32" y="104" font-size="13" font-style="italic" fill="${c.muted}">Kapampangan for “let them know”.</text>` +
    `<text class="s" x="32" y="134" font-size="14" fill="${c.ink}">Reads an AI-built app and draws its system,</text>` +
    `<text class="s" x="32" y="156" font-size="14" fill="${c.ink}">data flow and database. Your coding agent</text>` +
    `<text class="s" x="32" y="176" font-size="14" fill="${c.ink}">reads the changes you sketch, over MCP.</text>` +
    chips + `<rect x="16" y="216" width="378" height="2" rx="1" fill="url(#g)"/>`
  return svg(410, 220, 'Pabalu: reads an AI-built app and draws its system, data flow and database. Your coding agent reads the changes you sketch, over MCP.',
    brandDef(c, 'g', 0, 0, 410, 0) + brandDef(c, 'l', 96, 80, 432, 448) + dots('d', c.grid), FONTS.sans + FONTS.italic + FONTS.mono, body)
}

// ---------- run ----------
for (const m of ['night', 'day']) { write(`header-${m}.svg`, header(m)); write(`tools-${m}.svg`, tools(m)) }
write('card-frami.svg', cardFrami())
write('card-pabalu.svg', cardPabalu())
const data = await calendar()
for (const m of ['night', 'day']) write(`activity-${m}.svg`, activity(m, data))
