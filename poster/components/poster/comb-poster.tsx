import Image from "next/image"
import { ReviewDiagram } from "./review-diagram"
import "./poster.css"

const principles = [
  { title: "Bad cop", text: "Comb pushes back on AI PRs. The maintainer steps in after." },
  { title: "No new tool", text: "Your agent reviews with your repo’s rules and hooks." },
  { title: "Your subscription", text: "Reviews run on your existing agent plan." },
] as const

function Principles() {
  return <section className="principles">
    <h2>Reviewing the volume of AI PRs wears maintainers down.</h2>
    <ul>
      {principles.map(({ title, text }) => <li key={title}>
        <strong>{title}</strong>
        <p>{text}</p>
      </li>)}
    </ul>
  </section>
}

function RepoLink() {
  return <div className="repo-link">
    <span className="star-badge">
      <Image src="/github.svg" width={18} height={18} alt="" unoptimized loading="eager"/>
      Star on GitHub
      <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.751.751 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Z"/></svg>
    </span>
    <span className="repo-url">golink.onl/comb</span>
    <Image className="repo-qr" src="/comb-qr.svg" width={62} height={62} alt="QR code for golink.onl/comb" unoptimized loading="eager"/>
  </div>
}

export function CombPoster() {
  return <article className="poster-sheet" aria-label="Comb poster">
    <header className="poster-header">
      <div>
        <h1>Inside a Comb review</h1>
        <p>Comb runs your repo’s coding agent on a pull request.<br/>
          <strong>Your instructions set its job.</strong>
        </p>
      </div>
      <Image className="bee-mark" src="/comb-bee.svg" width={250} height={258} alt="Comb, a stern honeybee with folded arms" unoptimized loading="eager"/>
    </header>

    <section className="architecture">
      <ReviewDiagram/>
      <RepoLink/>
      <figure className="review-comment">
        <div className="comment-frame">
          <Image src="/review-comment.png" width={416} height={294} alt="Comb review comment on a test pull request" unoptimized loading="eager"/>
        </div>
        <figcaption>A Comb review on a test PR</figcaption>
      </figure>
    </section>

    <Principles/>
    <footer className="poster-footer">
      <strong>NYCU / AI in the Loop / Group 24</strong>
      <span>sohanksome / heyvrann / UGisBusy / stickerdaniel</span>
    </footer>
  </article>
}
