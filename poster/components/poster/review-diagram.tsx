type BlockProps = {
  x: number
  y: number
  width: number
  height: number
  depth: number
  tone?: "honey" | "charcoal" | "paper"
}

function Block({ x, y, width, height, depth, tone = "honey" }: BlockProps) {
  const rise = Math.round(depth * .7)
  return <g transform={`translate(${x} ${y})`} className={tone} stroke="currentColor" strokeWidth="2.3">
    <path d={`M0 0l${depth} -${rise}h${width}v${height}l-${depth} ${rise}Z`} fill="var(--side)"/>
    <path d={`M0 0l${depth} -${rise}h${width}l-${depth} ${rise}Z`} fill="var(--top)"/>
    <rect width={width} height={height} fill="var(--face)"/>
  </g>
}

function Arrow({ d, gold = false }: { d: string, gold?: boolean }) {
  return <path d={d} stroke={gold ? "var(--primary)" : "currentColor"} strokeWidth="2.6"
    markerEnd={gold ? "url(#gold-tip)" : "url(#ink-tip)"}/>
}

function Sandbox() {
  return <>
    <Block x={65} y={234} width={432} height={128} depth={16} tone="charcoal"/>
    <g stroke="var(--primary)" strokeWidth="2">
      <path transform="translate(81 242)" d="M7 10V7A5 5 0 0 1 17 7V10 M6 10H18Q20 10 20 12V20Q20 22 18 22H6Q4 22 4 20V12Q4 10 6 10Z M12 15V17"/>
      <path transform="translate(407 283) scale(1.2)" d="M7 3V8 M17 3V8 M5 8H19V11A7 7 0 0 1 5 11Z M12 18V22"/>
    </g>
    <text x="113" y="261" className="major" fill="var(--primary)">gVisor sandbox</text>
    <text x="477" y="260" textAnchor="end" fill="var(--background)">No direct network</text>
    <rect x="83" y="275" width="251" height="69" rx="6" fill="var(--background)"/>
    <path d="M100 301l9 9-9 9m13 0h11" stroke="currentColor" strokeWidth="2.5"/>
    <text x="140" y="305" className="major">Claude Code</text>
    <text x="140" y="329">Terminal via Herdr</text>
    <Arrow d="M334 302H385" gold/>
    <text x="421" y="335" textAnchor="middle" className="major" fill="var(--background)">Relay</text>
    <path d="M458 302H513M175 344V362" stroke="var(--primary)" strokeWidth="2.6"/>
  </>
}

function ReviewJob() {
  return <>
    <Block x={36} y={103} width={695} height={330} depth={26}/>
    <text x="61" y="136" className="job">Review job</text>
    <text x="706" y="135" textAnchor="end" className="major">Runner</text>
    <path d="M61 148H706" stroke="currentColor" strokeWidth="1.6"/>
    <g stroke="currentColor" strokeWidth="1.9">
      <path transform="translate(65 161) scale(1.3)" d="M2 7L12 2L22 7L12 12Z M2 12L12 17L22 12 M2 17L12 22L22 17"/>
      <path transform="translate(334 161) scale(1.3)" d="M2 5Q2 3 4 3H9L12 6H20Q22 6 22 8V19Q22 21 20 21H4Q2 21 2 19Z M2 10H22"/>
    </g>
    <text x="108" y="174" className="major">PR snapshot</text>
    <text x="108" y="195">Head SHA</text>
    <text x="377" y="174" className="major">Repository rules</text>
    <text x="377" y="195">Trusted SHA</text>
    <Sandbox/>
    <Arrow d="M175 201V216"/>
    <Arrow d="M412 201V216"/>
    <Arrow d="M513 302H540Q552 302 552 290V251H594"/>
    <path transform="translate(609 237) scale(1.2)" d="M12 2L21 6V11Q21 18 12 22Q3 18 3 11V6Z M8 12L11 15L16 9" stroke="currentColor" strokeWidth="1.9"/>
    <text x="623" y="287" textAnchor="middle" className="major">Broker</text>
    <Arrow d="M623 298V321"/>
    <text x="623" y="349" textAnchor="middle" className="major">CLIProxyAPI</text>
    <Arrow d="M175 362V386"/>
    <g stroke="currentColor" strokeWidth="2">
      <path transform="translate(66 388) scale(1.15)" d="M5 2H14L20 8V22H5Z M14 2V8H20 M9 13H16 M9 17H14"/>
      <path transform="translate(440 388) scale(1.15)" d="M5 2H19Q21 2 21 4V20Q21 22 19 22H5Q3 22 3 20V4Q3 2 5 2Z M7 8H17 M7 12H13 M7 16H15"/>
    </g>
    <text x="101" y="409" className="major">report.json</text>
    <Arrow d="M218 402H249"/>
    <text x="333" y="408" textAnchor="middle" fontWeight="700">Validate &amp; merge</text>
    <Arrow d="M412 402H433"/>
    <text x="475" y="409" className="major">result.json</text>
  </>
}

function PublishJob() {
  return <>
    <Arrow d="M623 360V372Q623 384 635 384H678Q690 384 690 396V456"/>
    <g transform="translate(690 480)" stroke="currentColor" strokeWidth="3">
      {Array.from({ length: 12 }, (_, i) => <path key={i} transform={`rotate(${i * 30})`} d="M6 0H16"/>)}
    </g>
    <text x="690" y="518" textAnchor="middle" className="job">Claude</text>
    <Arrow d="M532 418V538"/>
    <Block x={499} y={557} width={241} height={145} depth={17} tone="paper"/>
    <g stroke="currentColor" strokeWidth="1.9">
      <path transform="translate(514 573) scale(1.2)" d="M2 11L22 2L14 22L11 14Z M11 14L22 2"/>
      <path transform="translate(514 651) scale(1.2)" d="M4 3H20Q22 3 22 5V16Q22 18 20 18H9L3 22V18Q2 18 2 16V5Q2 3 4 3Z M7 8H17 M7 13H14"/>
    </g>
    <text x="555" y="585" className="job">Publish job</text>
    <text x="555" y="608">No model credentials</text>
    <Arrow d="M528 609V639"/>
    <text x="555" y="663" className="major">One comment</text>
    <text x="555" y="685">Post / update</text>
    <Arrow d="M499 666H461"/>
  </>
}

export function ReviewDiagram() {
  return <svg className="review-diagram" viewBox="0 0 794 744" role="img" aria-label="From a maintainer’s review request to the GitHub comment" strokeLinecap="round" strokeLinejoin="round" fill="none">
    <defs>
      <pattern id="dot-grid" width="18" height="18" patternUnits="userSpaceOnUse">
        <circle cx="9" cy="9" r="1" fill="#dedbce"/>
      </pattern>
      <marker id="ink-tip" orient="auto" markerWidth="5" markerHeight="5" refX="4" refY="2.5">
        <path d="M0 .35L4.5 2.5L0 4.65Z" fill="currentColor"/>
      </marker>
      <marker id="gold-tip" orient="auto" markerWidth="5" markerHeight="5" refX="4" refY="2.5">
        <path d="M0 .35L4.5 2.5L0 4.65Z" fill="var(--primary)"/>
      </marker>
    </defs>
    <rect width="794" height="712" fill="url(#dot-grid)"/>
    <Block x={36} y={16} width={194} height={58} depth={14}/>
    <g transform="translate(52 31) scale(1.25)" stroke="currentColor" strokeWidth="1.9">
      <path d="M5 7V17 M19 17V9Q19 5 15 5H11 M14 2L11 5L14 8"/>
      <circle cx="5" cy="5" r="2.3"/>
      <circle cx="5" cy="19" r="2.3"/>
      <circle cx="19" cy="19" r="2.3"/>
    </g>
    <text x="97" y="39">Maintainer</text>
    <text x="97" y="64" className="job">/review</text>
    <ReviewJob/>
    <Arrow d="M134 74V99"/>
    <PublishJob/>
  </svg>
}
