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
    <h2>Nitpicking AI PRs tires maintainers out.</h2>
    <ul>
      {principles.map(({ title, text }) => <li key={title}>
        <strong>{title}</strong>
        <p>{text}</p>
      </li>)}
    </ul>
  </section>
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
      <figure className="review-comment">
        <div className="comment-frame">
          <Image src="/review-comment.png" width={416} height={294} alt="Comb review comment on a test pull request" unoptimized loading="eager"/>
        </div>
        <figcaption>Test PR review in Comb’s new format</figcaption>
      </figure>
    </section>

    <Principles/>
    <footer className="poster-footer">
      <strong>NYCU / AI in the Loop / Group 24</strong>
      <span>sohanksome / heyvrann / UGisBusy / stickerdaniel</span>
    </footer>
  </article>
}
