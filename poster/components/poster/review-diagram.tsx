import type { ReactNode } from "react"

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

type Box = readonly [x: number, y: number, width: number, height: number]

function Logo({ box: [x, y, width, height], size, children }: { box: Box, size: number, children: ReactNode }) {
  return <g transform={`scale(${size / Math.max(width, height)}) translate(${-x - width / 2} ${-y - height / 2})`}>{children}</g>
}

const geminiBlurs = [
  { region: [-69, -46, 464, 390], deviation: 18, shape: <ellipse cx="163" cy="149" fill="#3689FF" rx="196" ry="159"/> },
  { region: [-99, 6, 265, 273], deviation: 32, shape: <ellipse cx="33.5" cy="142.5" fill="#F6C013" rx="68.5" ry="72.5"/> },
  { region: [-113, 12, 265, 273], deviation: 32, shape: <ellipse cx="19.5" cy="148.5" fill="#F6C013" rx="68.5" ry="72.5"/> },
  { region: [-41.5, -130, 299.5, 329], deviation: 32, shape: <path fill="#FA4340" d="M194 10.5C172 82.5 65.5 134.333 22.5 135L144-66l50 76.5Z"/> },
  { region: [-45, -153, 299.5, 329], deviation: 32, shape: <path fill="#FA4340" d="M190.5-12.5C168.5 59.5 62 111.333 19 112L140.5-89l50 76.5Z"/> },
  { region: [-41, 91, 299.5, 329], deviation: 32, shape: <path fill="#14BB69" d="M194.5 279.5C172.5 207.5 66 155.667 23 155l121.5 201 50-76.5Z"/> },
  { region: [-39, 132, 299.5, 329], deviation: 32, shape: <path fill="#14BB69" d="M196.5 320.5C174.5 248.5 68 196.667 25 196l121.5 201 50-76.5Z"/> },
] as const

function GeminiMark() {
  return <>
    <defs>
      <mask id="gemini-mask" x="0" y="0" width="296" height="298" maskUnits="userSpaceOnUse" style={{ maskType: "alpha" }}>
        <path fill="#3186FF" d="M141.201 4.886c2.282-6.17 11.042-6.071 13.184.148l5.985 17.37a184.004 184.004 0 0 0 111.257 113.049l19.304 6.997c6.143 2.227 6.156 10.91.02 13.155l-19.35 7.082a184.001 184.001 0 0 0-109.495 109.385l-7.573 20.629c-2.241 6.105-10.869 6.121-13.133.025l-7.908-21.296a184 184 0 0 0-109.02-108.658l-19.698-7.239c-6.102-2.243-6.118-10.867-.025-13.132l20.083-7.467A183.998 183.998 0 0 0 133.291 26.28l7.91-21.394Z"/>
      </mask>
      {geminiBlurs.map(({ region: [x, y, width, height], deviation }, i) =>
        <filter key={i} id={`gemini-blur-${i}`} x={x} y={y} width={width} height={height} colorInterpolationFilters="sRGB" filterUnits="userSpaceOnUse">
          <feFlood floodOpacity="0" result="BackgroundImageFix"/>
          <feBlend in="SourceGraphic" in2="BackgroundImageFix" result="shape"/>
          <feGaussianBlur result="effect1_foregroundBlur_69_17998" stdDeviation={deviation}/>
        </filter>)}
    </defs>
    <g mask="url(#gemini-mask)">
      {geminiBlurs.map(({ shape }, i) => <g key={i} filter={`url(#gemini-blur-${i})`}>{shape}</g>)}
    </g>
  </>
}

const agents = [
  { name: "Claude Code", x: 135, box: [0, 5, 24, 15], logo: <path fill="#D97757" fillRule="evenodd" clipRule="evenodd" d="M20.998 10.949H24v3.102h-3v3.028h-1.487V20H18v-2.921h-1.487V20H15v-2.921H9V20H7.488v-2.921H6V20H4.487v-2.921H3V14.05H0V10.95h3V5h17.998v5.949zM6 10.949h1.488V8.102H6v2.847zm10.51 0H18V8.102h-1.49v2.847z"/> },
  { name: "Codex", x: 233, box: [0, 0, 24, 24], logo: <path fill="#111" fillRule="evenodd" clipRule="evenodd" d="M8.086.457a6.105 6.105 0 013.046-.415c1.333.153 2.521.72 3.564 1.7a.117.117 0 00.107.029c1.408-.346 2.762-.224 4.061.366l.063.03.154.076c1.357.703 2.33 1.77 2.918 3.198.278.679.418 1.388.421 2.126a5.655 5.655 0 01-.18 1.631.167.167 0 00.04.155 5.982 5.982 0 011.578 2.891c.385 1.901-.01 3.615-1.183 5.14l-.182.22a6.063 6.063 0 01-2.934 1.851.162.162 0 00-.108.102c-.255.736-.511 1.364-.987 1.992-1.199 1.582-2.962 2.462-4.948 2.451-1.583-.008-2.986-.587-4.21-1.736a.145.145 0 00-.14-.032c-.518.167-1.04.191-1.604.185a5.924 5.924 0 01-2.595-.622 6.058 6.058 0 01-2.146-1.781c-.203-.269-.404-.522-.551-.821a7.74 7.74 0 01-.495-1.283 6.11 6.11 0 01-.017-3.064.166.166 0 00.008-.074.115.115 0 00-.037-.064 5.958 5.958 0 01-1.38-2.202 5.196 5.196 0 01-.333-1.589 6.915 6.915 0 01.188-2.132c.45-1.484 1.309-2.648 2.577-3.493.282-.188.55-.334.802-.438.286-.12.573-.22.861-.304a.129.129 0 00.087-.087A6.016 6.016 0 015.635 2.31C6.315 1.464 7.132.846 8.086.457zm-.804 7.85a.848.848 0 00-1.473.842l1.694 2.965-1.688 2.848a.849.849 0 001.46.864l1.94-3.272a.849.849 0 00.007-.854l-1.94-3.393zm5.446 6.24a.849.849 0 000 1.695h4.848a.849.849 0 000-1.696h-4.848z"/> },
  { name: "Gemini CLI", x: 331, box: [.188, .314, 295.357, 296.975], logo: <GeminiMark/> },
] satisfies { name: string, x: number, box: Box, logo: ReactNode }[]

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
    {agents.map(({ name, x, box, logo }) => <g key={name} transform={`translate(${x} 311)`}>
      <rect x="-17" y="-17" width="34" height="34" rx="7" fill="var(--background)"/>
      <Logo box={box} size={24}>{logo}</Logo>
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
    <g transform="translate(615 483)">
      <Logo box={[0, 0, 256, 256.194]} size={28.5}><path fill="#D97757" d="m50.228 170.321 50.357-28.257.843-2.463-.843-1.361h-2.462l-8.426-.518-28.775-.778-24.952-1.037-24.175-1.296-6.092-1.297L0 125.796l.583-3.759 5.12-3.434 7.324.648 16.202 1.101 24.304 1.685 17.629 1.037 26.118 2.722h4.148l.583-1.685-1.426-1.037-1.101-1.037-25.147-17.045-27.22-18.017-14.258-10.37-7.713-5.25-3.888-4.925-1.685-10.758 7-7.713 9.397.649 2.398.648 9.527 7.323 20.35 15.75L94.817 91.9l3.889 3.24 1.555-1.102.195-.777-1.75-2.917-14.453-26.118-15.425-26.572-6.87-11.018-1.814-6.61c-.648-2.723-1.102-4.991-1.102-7.778l7.972-10.823L71.42 0 82.05 1.426l4.472 3.888 6.61 15.101 10.694 23.786 16.591 32.34 4.861 9.592 2.592 8.879.973 2.722h1.685v-1.556l1.36-18.211 2.528-22.36 2.463-28.776.843-8.1 4.018-9.722 7.971-5.25 6.222 2.981 5.12 7.324-.713 4.73-3.046 19.768-5.962 30.98-3.889 20.739h2.268l2.593-2.593 10.499-13.934 17.628-22.036 7.778-8.749 9.073-9.657 5.833-4.601h11.018l8.1 12.055-3.628 12.443-11.342 14.388-9.398 12.184-13.48 18.147-8.426 14.518.778 1.166 2.01-.194 30.46-6.481 16.462-2.982 19.637-3.37 8.88 4.148.971 4.213-3.5 8.62-20.998 5.184-24.628 4.926-36.682 8.685-.454.324.519.648 16.526 1.555 7.065.389h17.304l32.21 2.398 8.426 5.574 5.055 6.805-.843 5.184-12.962 6.611-17.498-4.148-40.83-9.721-14-3.5h-1.944v1.167l11.666 11.406 21.387 19.314 26.767 24.887 1.36 6.157-3.434 4.86-3.63-.518-23.526-17.693-9.073-7.972-20.545-17.304h-1.36v1.814l4.73 6.935 25.017 37.59 1.296 11.536-1.814 3.76-6.481 2.268-7.13-1.297-14.647-20.544-15.1-23.138-12.185-20.739-1.49.843-7.194 77.448-3.37 3.953-7.778 2.981-6.48-4.925-3.436-7.972 3.435-15.749 4.148-20.544 3.37-16.333 3.046-20.285 1.815-6.74-.13-.454-1.49.194-15.295 20.999-23.267 31.433-18.406 19.702-4.407 1.75-7.648-3.954.713-7.064 4.277-6.286 25.47-32.405 15.36-20.092 9.917-11.6-.065-1.686h-.583L44.07 198.125l-12.055 1.555-5.185-4.86.648-7.972 2.463-2.593 20.35-13.999-.064.065Z"/></Logo>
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
