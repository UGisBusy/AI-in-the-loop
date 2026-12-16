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

function Sandbox() {
  return <>
    <Block x={60} y={222} width={464} height={146} depth={14} kind="sandbox"/>
    <g stroke="var(--background)" strokeWidth="2">
      <path transform="translate(76 231)" d="M7 10V7A5 5 0 0 1 17 7V10 M6 10H18Q20 10 20 12V20Q20 22 18 22H6Q4 22 4 20V12Q4 10 6 10Z M12 15V17"/>
      <path transform="translate(447 276) scale(1.2)" d="M7 3V8 M17 3V8 M5 8H19V11A7 7 0 0 1 5 11Z M12 18V22"/>
    </g>
    <text x="110" y="250" className="major" fill="var(--background)">gVisor sandbox</text>
    <text x="506" y="250" textAnchor="end" fill="var(--background)">No direct network</text>
    <rect x="78" y="264" width="302" height="86" rx="5" fill="var(--primary)"/>
    <path d="M94 278l8 8-8 8m12 0h10" stroke="currentColor" strokeWidth="2.4"/>
    <text x="128" y="292" className="agent">Your repo’s coding agent</text>
    <text x="128" y="316" fontWeight="600">Claude Code via Herdr</text>
    <text x="128" y="337" fontSize="14">Codex needs a profile</text>
    <Arrow d="M380 290H433" gold/>
    <text x="462" y="330" textAnchor="middle" className="major" fill="var(--background)">Relay</text>
    <path d="M491 290H538M160 350V368" stroke="var(--primary)" strokeWidth="2.4"/>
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
    <Arrow d="M538 290H563Q575 290 575 278V261Q575 249 587 249H623"/>
    <path transform="translate(638 235) scale(1.2)" d="M12 2L21 6V11Q21 18 12 22Q3 18 3 11V6Z M8 12L11 15L16 9" stroke="currentColor" strokeWidth="1.9"/>
    <text x="652" y="289" textAnchor="middle" className="major">Broker</text>
    <Arrow d="M652 301V330"/>
    <text x="652" y="357" textAnchor="middle" className="major">CLIProxyAPI</text>
    <Arrow d="M652 369V459"/>
    <g transform="translate(615 483)" stroke="currentColor" strokeWidth="2.5">
      {Array.from({ length: 12 }, (_, i) => <path key={i} transform={`rotate(${i * 30})`} d="M5 0H13"/>)}
    </g>
    <text x="640" y="490" className="major">Claude</text>
    <Arrow d="M160 368V387"/>
    <g stroke="currentColor" strokeWidth="2">
      <path transform="translate(76 389) scale(1.15)" d="M5 2H14L20 8V22H5Z M14 2V8H20 M9 13H16 M9 17H14"/>
      <path transform="translate(456 389) scale(1.15)" d="M5 2H19Q21 2 21 4V20Q21 22 19 22H5Q3 22 3 20V4Q3 2 5 2Z M7 8H17 M7 12H13 M7 16H15"/>
    </g>
    <text x="110" y="409" className="major">report.json</text>
    <Arrow d="M226 403H258"/>
    <text x="338" y="409" textAnchor="middle" fontWeight="600">Validate &amp; merge</text>
    <Arrow d="M418 403H450"/>
    <text x="490" y="409" className="major">result.json</text>
  </>
}

function PublishJob() {
  return <>
    <Arrow d="M538 419V514"/>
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
