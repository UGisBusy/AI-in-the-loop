import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import "./poster.css"

// All copy and illustration are editable. The review is an example from issue #37,
// not a screenshot of a real bot result. The CP2 numbers are from the team report.
function Hex({ filled = false }: { filled?: boolean }) {
  return <svg className="hex" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 1.5 21 6.75v10.5L12 22.5 3 17.25V6.75Z" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2"/>
  </svg>
}

function BeeMark() {
  return <svg className="bee-mark" viewBox="0 0 224 178" role="img" aria-label="A bee flying around a honeycomb">
    <g fill="none" stroke="#d6a744" strokeWidth="2.5" strokeLinejoin="round">
      <path d="m151 12 26 15v30l-26 15-26-15V27Z"/>
      <path d="m203 12 18 10v40l-18 10-26-15V27Z"/>
      <path d="m177 57 26 15v30l-26 15-26-15V72Z" fill="#f5d780"/>
      <path d="m151 102 26 15v30l-26 15-26-15v-30Z"/>
    </g>
    <path d="M21 137C2 156 34 171 70 156s23-26 9-23" stroke="#8c570b" strokeWidth="2" strokeDasharray="4 6" strokeLinecap="round" fill="none"/>
    <g transform="translate(13 35) rotate(-22 58 59)" stroke="#251c12" strokeWidth="3" strokeLinejoin="round">
      <path d="M56 47C30 40 15 15 32 8c16-7 38 13 42 35M70 45c-5-28 10-47 27-38 13 8 5 30-9 45" fill="#fffdf5"/>
      <path d="M19 75C23 49 44 36 72 39c29 2 45 22 37 43-7 21-33 29-59 19L8 87Z" fill="#eab84c"/>
      <path d="M39 44c-7 18-4 40 5 55M63 39c-7 21-4 45 7 63" fill="none" strokeWidth="10"/>
      <path d="m19 75-11 12 19 3" fill="#251c12"/>
      <circle cx="102" cy="62" r="21" fill="#251c12"/>
      <circle cx="110" cy="57" r="3.7" fill="#fffdf5" stroke="none"/>
      <path d="M105 42q1-13 11-18M95 42q-7-12-2-20" fill="none" strokeLinecap="round"/>
    </g>
  </svg>
}

function Finding({ priority, label, children, optional = false }: {
  priority: string; label: string; children: React.ReactNode; optional?: boolean
}) {
  return <div className="finding">
    <div className="finding-heading"><Hex filled={!optional}/><Badge variant={optional ? "outline" : "secondary"}>{priority}</Badge><strong>{label}</strong></div>
    <p>{children}</p>
  </div>
}

export function CombPoster() {
  return <article className="poster-sheet" aria-label="Comb poster draft">
    <header className="poster-header">
      <div className="eyebrow"><span>COMB / NAME PROPOSAL</span><span>NYCU · AI IN THE LOOP · GROUP 24</span></div>
      <div className="hero">
        <div><h1>Contributors push code.<br/><span>Comb pushes back.</span></h1>
          <p>AI-assisted pull request feedback for contributors. Maintainers set the quality bar and decide when to merge.</p>
        </div>
        <BeeMark/>
      </div>
    </header>

    <section className="problem">
      <div className="problem-stat">
        <strong>29<span>/53</span></strong>
        <p>merged contributor PRs had maintainer commits.</p>
        <span className="caption">linkedin-mcp-server · 24 Sep 2026</span>
      </div>
      <div className="problem-copy">
        <h2>Review work adds up.</h2>
        <p>Busy open-source maintainers often fix missing pieces themselves. Contributors lose a chance to learn, and other PRs wait.</p>
      </div>
    </section>

    <section className="approach">
      <h2>A firm reviewer. A human decision.</h2>
      <div className="flow">
        <div><strong>Maintainer</strong><p>Requests a review</p></div>
        <svg className="flow-arrow" aria-hidden="true" viewBox="0 0 24 24"><path d="M4 12h15m-6-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
        <div className="comb-step"><strong>Comb</strong><p>Code checks + AI judgment</p></div>
        <svg className="flow-arrow" aria-hidden="true" viewBox="0 0 24 24"><path d="M4 12h15m-6-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
        <div><strong>Contributor</strong><p>Owns the fixes</p></div>
      </div>
      <p className="human-note"><strong>Maintainer:</strong> welcomes contributors, discusses ideas and retains the final merge decision.</p>
    </section>

    <section className="review">
      <div className="section-heading"><h2>Actionable stings</h2><span className="caption">Illustrative comment · issue #37</span></div>
      <Card className="review-card">
        <CardContent>
                    <Finding priority="P1" label="Fix first">Pagination returns the same results on both pages.</Finding>
          <Finding priority="P2" label="Before merge">Compare item IDs on pages 1 and 2 in Verification.</Finding>
          <Separator/><Finding priority="Nitpick" label="Optional" optional>Shorten “Pagination functionality” to “Pagination”.</Finding>
          <div className="review-legend"><span><Hex filled/> Required change</span><span><Hex/> Optional polish</span></div>
        </CardContent>
      </Card>
    </section>

    <section className="evidence">
      <div className="section-heading"><h2>What we measured</h2><span className="caption">CP2 · 29 Nov 2026 · offline</span></div>
      <div className="evidence-grid">
        <div><strong>88<span>/90</span></strong><p>AI-judged points matched expected results across 10 saved PRs.</p></div>
        <div><strong>35<span>/36</span></strong><p>Points stayed consistent across three runs of four saved PRs.</p></div>
      </div>
      <p className="caption evidence-note">Team-labeled expectations; one repository. Live contributor outcomes are not yet measured.</p>
    </section>

    <footer className="poster-footer">
      <div><strong>Group 24</strong><span>sohanksome · heyvrann · UGisBusy · stickerdaniel</span></div>
      <div className="source-links"><a href="https://github.com/sohanksome/PR-message-quality-assurance-bot">Project repository</a><a href="https://github.com/sohanksome/PR-message-quality-assurance-bot/blob/main/docs/interim_evaluation.md">Evaluation details</a></div>
    </footer>
  </article>
}
