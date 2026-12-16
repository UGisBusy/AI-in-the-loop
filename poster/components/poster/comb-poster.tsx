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
  return <ol className="timeline" aria-label="Design timeline">
    <li>
      <strong>CP2 / November</strong>
      <p>Python → Claude API<br/>Key in repo secret<br/>88/90 offline judgments matched our labels.<br/>≈ US$0.31/review</p>
    </li>
    <li>
      <strong>28 Nov</strong>
      <p>Two outside testers asked for concrete results the bot had not required.</p>
    </li>
    <li>
      <strong>9 Dec</strong>
      <p>Reuse repo settings.<br/>Herdr for TUI features<br/>CLIProxyAPI for subscriptions</p>
    </li>
    <li>
      <strong>11 Dec</strong>
      <p>gVisor isolates PRs.<br/>TypeScript on Bun<br/>Effect for cleanup</p>
    </li>
  </ol>
}

export function CombPoster() {
  return <article className="poster-sheet" aria-label="Comb poster">
    <header className="poster-header">
      <div>
        <h1>Inside a Comb review</h1>
        <p>Does the PR description match the code?</p>
      </div>
      <BeeMark/>
    </header>

    <section className="architecture">
      <p>Maintainers fix incomplete PRs while<br/>other PRs wait. Comb asks first.</p>
      <h2>CP3 design<span>GitHub Actions</span></h2>
      <ReviewDiagram/>
      <figure className="review-comment">
        <div className="comment-frame">
          <Image src="/review-comment.png" width={416} height={258} alt="Comb review comment on a test pull request" unoptimized loading="eager"/>
        </div>
        <figcaption>Real review of a test PR in the new comment design</figcaption>
      </figure>
    </section>

    <Timeline/>
    <footer className="poster-footer">
      <strong>NYCU / AI in the Loop / Group 24</strong>
      <span>sohanksome / heyvrann / UGisBusy / stickerdaniel</span>
    </footer>
  </article>
}
