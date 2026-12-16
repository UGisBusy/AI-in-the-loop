import Image from "next/image"
import { ReviewDiagram } from "./review-diagram"
import "./poster.css"

function Timeline() {
  return <ol className="timeline" aria-label="Design timeline">
    <li>
      <strong>28 Nov</strong>
      <p>Two outside testers asked for concrete results the bot had not required.</p>
    </li>
    <li>
      <strong>29 Nov / CP2</strong>
      <p><b>88/90</b> offline judgments matched our labels.<br/>≈ US$0.31 per review</p>
    </li>
    <li>
      <strong>9 Dec</strong>
      <p>Comb reuses the repo’s settings, skills and hooks.</p>
    </li>
    <li>
      <strong>11 Dec</strong>
      <p>Model credentials stay outside the gVisor sandbox.</p>
    </li>
  </ol>
}

export function CombPoster() {
  return <article className="poster-sheet" aria-label="Comb poster">
    <header className="poster-header">
      <div>
        <h1>Inside a Comb review</h1>
        <p>Comb runs your repo’s coding agent on a pull request.<br/>
          <strong>Your instructions set its job.<br/>Ours: catch LinkedIn checks that read button text.</strong>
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

    <Timeline/>
    <footer className="poster-footer">
      <strong>NYCU / AI in the Loop / Group 24</strong>
      <span>sohanksome / heyvrann / UGisBusy / stickerdaniel</span>
    </footer>
  </article>
}
