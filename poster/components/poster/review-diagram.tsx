type BlockProps = {
  x: number
  y: number
  width: number
  height: number
  depth: number
  kind: "request" | "review" | "sandbox" | "publish"
}

function Block({ x, y, width, height, depth, kind }: BlockProps) {
  const rise = Math.round(depth * .7)
  return <g transform={`translate(${x} ${y})`} className={kind} stroke="currentColor" strokeWidth="2">
    <path d={`M0 0l${depth} -${rise}h${width}v${height}l-${depth} ${rise}Z`} fill="var(--side)"/>
    <path d={`M0 0l${depth} -${rise}h${width}l-${depth} ${rise}Z`} fill="var(--top)"/>
    <rect width={width} height={height} fill="var(--face)"/>
  </g>
}

function Arrow({ d, gold = false }: { d: string, gold?: boolean }) {
  return <path d={d} stroke={gold ? "var(--primary)" : "currentColor"} strokeWidth="2.4"
    markerEnd={gold ? "url(#gold-tip)" : "url(#ink-tip)"}/>
}

const agents = [
  { name: "Claude Code", x: 135, scale: 1.06, d: "M20.998 10.949H24v3.102h-3v3.028h-1.487V20H18v-2.921h-1.487V20H15v-2.921H9V20H7.488v-2.921H6V20H4.487v-2.921H3V14.05H0V10.95h3V5h17.998v5.949zM6 10.949h1.488V8.102H6v2.847zm10.51 0H18V8.102h-1.49v2.847z" },
  { name: "Codex", x: 233, scale: .94, d: "M8.086.457a6.105 6.105 0 013.046-.415c1.333.153 2.521.72 3.564 1.7a.117.117 0 00.107.029c1.408-.346 2.762-.224 4.061.366l.063.03.154.076c1.357.703 2.33 1.77 2.918 3.198.278.679.418 1.388.421 2.126a5.655 5.655 0 01-.18 1.631.167.167 0 00.04.155 5.982 5.982 0 011.578 2.891c.385 1.901-.01 3.615-1.183 5.14l-.182.22a6.063 6.063 0 01-2.934 1.851.162.162 0 00-.108.102c-.255.736-.511 1.364-.987 1.992-1.199 1.582-2.962 2.462-4.948 2.451-1.583-.008-2.986-.587-4.21-1.736a.145.145 0 00-.14-.032c-.518.167-1.04.191-1.604.185a5.924 5.924 0 01-2.595-.622 6.058 6.058 0 01-2.146-1.781c-.203-.269-.404-.522-.551-.821a7.74 7.74 0 01-.495-1.283 6.11 6.11 0 01-.017-3.064.166.166 0 00.008-.074.115.115 0 00-.037-.064 5.958 5.958 0 01-1.38-2.202 5.196 5.196 0 01-.333-1.589 6.915 6.915 0 01.188-2.132c.45-1.484 1.309-2.648 2.577-3.493.282-.188.55-.334.802-.438.286-.12.573-.22.861-.304a.129.129 0 00.087-.087A6.016 6.016 0 015.635 2.31C6.315 1.464 7.132.846 8.086.457zm-.804 7.85a.848.848 0 00-1.473.842l1.694 2.965-1.688 2.848a.849.849 0 001.46.864l1.94-3.272a.849.849 0 00.007-.854l-1.94-3.393zm5.446 6.24a.849.849 0 000 1.695h4.848a.849.849 0 000-1.696h-4.848z" },
  { name: "Gemini CLI", x: 331, scale: 1, d: "M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z" },
]

function Sandbox() {
  return <>
    <Block x={60} y={222} width={464} height={151} depth={14} kind="sandbox"/>
    <g stroke="var(--background)" strokeWidth="2">
      <path transform="translate(76 231)" d="M7 10V7A5 5 0 0 1 17 7V10 M6 10H18Q20 10 20 12V20Q20 22 18 22H6Q4 22 4 20V12Q4 10 6 10Z M12 15V17"/>
      <path transform="translate(447 296) scale(1.2)" d="M7 3V8 M17 3V8 M5 8H19V11A7 7 0 0 1 5 11Z M12 18V22"/>
    </g>
    <text x="110" y="250" className="major" fill="var(--background)">gVisor sandbox</text>
    <text x="506" y="250" textAnchor="end" fill="var(--background)">No direct network</text>
    <rect x="78" y="262" width="302" height="93" rx="5" fill="var(--primary)"/>
    <text x="90" y="284" className="agent">Your repo’s coding agent</text>
    <text x="368" y="284" textAnchor="end" className="agent-host">via Herdr</text>
    {agents.map(({ name, x, scale, d }) => <g key={name} transform={`translate(${x} 311)`}>
      <rect x="-17" y="-17" width="34" height="34" rx="7" fill="var(--background)"/>
      <path transform={`scale(${scale}) translate(-12 -12)`} d={d} fill="currentColor" fillRule="evenodd"/>
      <text y="34" textAnchor="middle" className="tool">{name}</text>
    </g>)}
    <Arrow d="M380 311H433" gold/>
    <text x="462" y="345" textAnchor="middle" className="major" fill="var(--background)">Relay</text>
    <path d="M491 311H538M160 355V373" stroke="var(--primary)" strokeWidth="2.4"/>
  </>
}

function ReviewJob() {
  return <>
    <Block x={36} y={88} width={705} height={340} depth={16} kind="review"/>
    <text x="60" y="121" className="job">Review job</text>
    <text x="717" y="120" textAnchor="end" fontWeight="600">CP3 design / GitHub Actions runner</text>
    <path d="M60 134H717" stroke="currentColor" strokeWidth="1.5"/>
    <g stroke="currentColor" strokeWidth="1.9">
      <path transform="translate(77 147) scale(1.2)" d="M2 7L12 2L22 7L12 12Z M2 12L12 17L22 12 M2 17L12 22L22 17"/>
      <path transform="translate(293 147) scale(1.2)" d="M2 5Q2 3 4 3H9L12 6H20Q22 6 22 8V19Q22 21 20 21H4Q2 21 2 19Z M2 10H22"/>
    </g>
    <text x="117" y="160" className="major">PR snapshot</text>
    <text x="117" y="181">Head SHA</text>
    <text x="333" y="160" className="major">Repository rules</text>
    <text x="333" y="181">Trusted SHA</text>
    <Sandbox/>
    <Arrow d="M160 188V204"/>
    <Arrow d="M390 188V204"/>
    <Arrow d="M538 311H563Q575 311 575 299V261Q575 249 587 249H623"/>
    <path transform="translate(638 235) scale(1.2)" d="M12 2L21 6V11Q21 18 12 22Q3 18 3 11V6Z M8 12L11 15L16 9" stroke="currentColor" strokeWidth="1.9"/>
    <text x="652" y="289" textAnchor="middle" className="major">Broker</text>
    <Arrow d="M652 301V330"/>
    <text x="652" y="357" textAnchor="middle" className="major">CLIProxyAPI</text>
    <Arrow d="M652 369V459"/>
    <g transform="translate(615 483)" stroke="currentColor" strokeWidth="2.5">
      {Array.from({ length: 12 }, (_, i) => <path key={i} transform={`rotate(${i * 30})`} d="M5 0H13"/>)}
    </g>
    <text x="640" y="490" className="major">Claude</text>
    <Arrow d="M160 373V389"/>
    <g stroke="currentColor" strokeWidth="2">
      <path transform="translate(76 391) scale(1.15)" d="M5 2H14L20 8V22H5Z M14 2V8H20 M9 13H16 M9 17H14"/>
      <path transform="translate(456 391) scale(1.15)" d="M5 2H19Q21 2 21 4V20Q21 22 19 22H5Q3 22 3 20V4Q3 2 5 2Z M7 8H17 M7 12H13 M7 16H15"/>
    </g>
    <text x="110" y="411" className="major">report.json</text>
    <Arrow d="M226 405H258"/>
    <text x="338" y="411" textAnchor="middle" fontWeight="600">Validate &amp; merge</text>
    <Arrow d="M418 405H450"/>
    <text x="490" y="411" className="major">result.json</text>
  </>
}

function PublishJob() {
  return <>
    <Arrow d="M538 421V514"/>
    <Block x={506} y={533} width={235} height={216} depth={16} kind="publish"/>
    <text x="526" y="567" className="job">Publish job</text>
    <text x="526" y="590">No model credentials</text>
    <path d="M526 605H721" stroke="currentColor" strokeWidth="1.5"/>
    <g stroke="currentColor" strokeWidth="1.9">
      <path transform="translate(525 630) scale(1.1)" d="M21 12A9 9 0 1 1 12 3H15 M8 11L12 15L22 4"/>
      <path transform="translate(525 695) scale(1.1)" d="M4 3H20Q22 3 22 5V16Q22 18 20 18H9L3 22V18Q2 18 2 16V5Q2 3 4 3Z M7 8H17 M7 13H14"/>
    </g>
    <text x="564" y="649" fontWeight="600">Check PR revision</text>
    <Arrow d="M538 661V688"/>
    <text x="564" y="711" className="major">One comment</text>
    <text x="564" y="732">Post or update</text>
    <Arrow d="M506 708H479"/>
  </>
}

export function ReviewDiagram() {
  return <svg className="review-diagram" viewBox="0 0 794 784" role="img" aria-label="From a maintainer’s review request to the GitHub comment" strokeLinecap="round" strokeLinejoin="round" fill="none">
    <defs>
      <marker id="ink-tip" orient="auto" markerWidth="5" markerHeight="5" refX="3.8" refY="2.5">
        <path d="M0 .25L4.95 2.5L0 4.75Z" fill="currentColor"/>
      </marker>
      <marker id="gold-tip" orient="auto" markerWidth="5" markerHeight="5" refX="3.8" refY="2.5">
        <path d="M0 .25L4.95 2.5L0 4.75Z" fill="var(--primary)"/>
      </marker>
    </defs>
    <Block x={36} y={11} width={248} height={42} depth={12} kind="request"/>
    <g transform="translate(51 19) scale(1.1)" stroke="currentColor" strokeWidth="1.9">
      <path d="M5 7V17 M19 17V9Q19 5 15 5H11 M14 2L11 5L14 8"/>
      <circle cx="5" cy="5" r="2.3"/>
      <circle cx="5" cy="19" r="2.3"/>
      <circle cx="19" cy="19" r="2.3"/>
    </g>
    <text x="89" y="38" fontWeight="600">Maintainer</text>
    <text x="184" y="39" className="job">/review</text>
    <ReviewJob/>
    <Arrow d="M160 53V69"/>
    <PublishJob/>
  </svg>
}
