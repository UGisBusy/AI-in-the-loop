import Image from "next/image"
import { ReviewDiagram } from "./review-diagram"
import "./poster.css"

function BeeMark() {
  const cells = [
    {x:106,y:39,fill:"var(--accent)"}, {x:174,y:39,fill:"var(--chart-1)"},
    {x:208,y:98,fill:"var(--primary)"}, {x:140,y:98,fill:"var(--chart-1)"},
    {x:174,y:157,fill:"var(--accent)"}, {x:106,y:157,fill:"var(--primary)"},
    {x:208,y:216,fill:"var(--chart-1)"},
  ]
  return <svg className="bee-mark" viewBox="0 0 250 258" role="img" aria-label="A golden bee in front of a honeycomb">
    {cells.map(({x,y,fill})=><path key={x+":"+y} transform={`translate(${x} ${y})`} d="M0-37 32-18.5V18.5L0 37-32 18.5V-18.5Z" fill={fill} stroke="var(--background)" strokeWidth="4" strokeLinejoin="round"/>)}
    <g transform="translate(4 72) rotate(-24 76 77)" stroke="var(--foreground)" strokeWidth="3.5" strokeLinejoin="round">
      <path d="M59 69C27 61 11 39 18 22c9-21 40 0 53 35M77 57C68 25 85 2 104 12c19 10 7 40-13 56" fill="var(--background)"/>
      <path d="M43 49Q26 28 28 24M93 44Q100 25 101 21" fill="none" stroke="#d8d9dd" strokeWidth="2.5" strokeLinecap="round"/>
      <path d="m27 85-19 8 20 10" fill="var(--foreground)"/>
      <ellipse cx="74" cy="90" rx="47" ry="30" fill="var(--primary)"/>
      <path d="M47 66Q37 90 48 115M69 61Q59 90 72 119M92 65Q83 90 94 115" fill="none" strokeWidth="12"/>
      <circle cx="117" cy="78" r="24" fill="var(--foreground)"/>
      <circle cx="123" cy="72" r="4.5" fill="var(--background)" stroke="none"/>
      <path d="M114 55q-3-17-15-20M125 56q9-17 20-15" fill="none" strokeLinecap="round"/>
      <circle cx="99" cy="35" r="3" fill="var(--foreground)"/>
      <circle cx="145" cy="41" r="3" fill="var(--foreground)"/>
    </g>
  </svg>
}

function Timeline() {
  return <ol className="timeline" aria-label="Tests and design decisions">
    <li>
      <strong>28 Nov</strong>
      <p>Two testers requested results the bot didn’t require.</p>
    </li>
    <li>
      <strong>29 Nov / CP2</strong>
      <p><b>88/90</b> offline judgments matched our labels.<br/>≈ US$0.31/review</p>
    </li>
    <li>
      <strong>9 Dec</strong>
      <p>Herdr preserves terminal features.</p>
    </li>
    <li>
      <strong>11 Dec</strong>
      <p>Model credentials stay outside gVisor.</p>
    </li>
  </ol>
}

export function CombPoster() {
  return <article className="poster-sheet" aria-label="Comb poster">
    <header className="poster-header">
      <div>
        <h1>Inside a <span>Comb</span> review</h1>
        <p>Maintainers fix incomplete pull requests while other PRs wait.<br/>
          Comb flags descriptions that don’t match the code.</p>
      </div>
      <BeeMark/>
    </header>

    <section className="architecture" aria-label="CP3 design">
      <div className="steps">
        <section>
          <h2><span>1</span>Request</h2>
          <p>A maintainer posts <b>/review</b> on GitHub.</p>
        </section>
        <section>
          <h2><span>2</span>Your coding agent</h2>
          <p>Comb reuses your repo’s settings and skills.</p>
          <dl>
            <div><dt>Included profile</dt><dd>Claude Code</dd></div>
            <div><dt>Needs a profile</dt><dd>Codex</dd></div>
          </dl>
        </section>
        <section>
          <h2><span>3</span>Publish job</h2>
          <p>One comment per PR.</p>
          <dl>
            <div><dt>Summary</dt><dd>README edit</dd></div>
            <div><dt>Diff</dt><dd>New Python file</dd></div>
          </dl>
        </section>
      </div>
      <div className="example">
        <div className="diagram-caption">GitHub Actions <span>CP3 design</span></div>
        <ReviewDiagram/>
        <figure className="review-comment">
          <Image src="/review-comment.png" width={416} height={258} alt="Changes requested. Rewrite the summary for demo/feature_d.py or make the README change it describes." unoptimized loading="eager"/>
          <figcaption>Test PR / Redesigned comment</figcaption>
        </figure>
      </div>
    </section>

    <Timeline/>
    <footer className="poster-footer">
      <strong>NYCU / AI in the Loop / Group 24</strong>
      <span>sohanksome / heyvrann / UGisBusy / stickerdaniel</span>
    </footer>
  </article>
}
