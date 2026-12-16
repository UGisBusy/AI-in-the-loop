function Arrow({ d }: { d: string }) {
  return <path d={d} stroke="currentColor" strokeWidth="1.8" markerEnd="url(#tip)"/>
}

function Sandbox() {
  return <>
    <g stroke="currentColor" strokeWidth="2">
      <path d="M1 104l16-11h289v145l-16 11H1Z" fill="#e7a600"/>
      <path d="M1 104l16-11h289l-16 11Z" fill="var(--accent)"/>
      <rect x="1" y="104" width="289" height="145" fill="var(--primary)"/>
      <path transform="translate(17 118)" d="M7 10V7A5 5 0 0 1 17 7V10 M6 10H18Q20 10 20 12V20Q20 22 18 22H6Q4 22 4 20V12Q4 10 6 10Z M12 15V17"/>
    </g>
    <text x="49" y="138" className="major">gVisor sandbox</text>
    <rect x="17" y="152" width="172" height="54" rx="5" fill="currentColor"/>
    <path d="M30 171l8 8-8 8m12 0h9" stroke="var(--primary)" strokeWidth="2.5"/>
    <text x="63" y="175" className="label" fill="var(--background)">Claude Code</text>
    <text x="63" y="193" fill="var(--background)">via Herdr</text>
    <Arrow d="M189 179H215"/>
    <text x="226" y="185" className="label">Relay</text>
    <text x="17" y="233">No direct network</text>
  </>
}

export function ReviewDiagram() {
  return <svg className="review-diagram" viewBox="0 0 456 352" role="img" aria-label="The review job reads the PR and trusted repository rules in a sandbox. Model calls pass through a relay, broker and proxy. The runner validates the report and merges it with scripted checks." strokeLinecap="round" strokeLinejoin="round" fill="none">
    <defs>
      <marker id="tip" orient="auto" markerWidth="6" markerHeight="6" refX="5" refY="3">
        <path d="M0 0 5.5 3 0 6Z" fill="currentColor"/>
      </marker>
    </defs>
    <g stroke="currentColor" strokeWidth="2">
      <path transform="translate(63 8)" d="M2 7L12 2L22 7L12 12Z M2 12L12 17L22 12 M2 17L12 22L22 17"/>
      <path transform="translate(219 8)" d="M2 5Q2 3 4 3H9L12 6H20Q22 6 22 8V19Q22 21 20 21H4Q2 21 2 19Z M2 10H22"/>
    </g>
    <g textAnchor="middle" className="label">
      <text x="75" y="53">PR snapshot</text>
      <text x="231" y="53">Trusted rules</text>
    </g>
    <Arrow d="M75 64V86"/>
    <Arrow d="M231 64V86"/>
    <Sandbox/>
    <Arrow d="M279 179H317Q325 179 325 171V133Q325 125 333 125H354"/>
    <g textAnchor="middle" className="label">
      <text x="396" y="131">Broker</text>
      <Arrow d="M396 143V160"/>
      <text x="396" y="185">CLIProxyAPI</text>
      <Arrow d="M396 197V214"/>
      <text x="396" y="239">Claude</text>
    </g>
    <Arrow d="M103 249V280"/>
    <path transform="translate(12 287)" d="M5 2H14L20 8V22H5Z M14 2V8H20 M9 13H16 M9 17H14" stroke="currentColor" strokeWidth="1.8"/>
    <text x="48" y="305" className="label">report.json</text>
    <Arrow d="M155 299H180"/>
    <text x="192" y="305">Validate &amp; merge</text>
    <Arrow d="M320 299H345"/>
    <text x="357" y="305" className="label">result.json</text>
    <Arrow d="M401 317V348"/>
  </svg>
}
