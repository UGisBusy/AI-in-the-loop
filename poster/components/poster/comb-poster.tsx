import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import "./poster.css"

function Hex({ filled = false }: { filled?: boolean }) {
  return <svg className="hex" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 1.5 21 6.75v10.5L12 22.5 3 17.25V6.75Z" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8"/>
  </svg>
}

// A single bold brand illustration. Each cell and the bee remain vector artwork.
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

function Arrow() {
  return <svg className="flow-arrow" aria-hidden="true" viewBox="0 0 24 24"><path d="M4 12h15m-6-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
}

function Finding({ priority, label, children, optional = false }: {
  priority: string; label: string; children: React.ReactNode; optional?: boolean
}) {
  return <div className={optional ? "finding optional" : "finding"}>
    <Hex filled={!optional}/>
    <div className="finding-copy">
      <div className="finding-heading"><Badge variant={optional ? "outline" : "secondary"}>{priority}</Badge><strong>{label}</strong></div>
      <p>{children}</p>
    </div>
  </div>
}

export function CombPoster() {
  return <article className="poster-sheet" aria-label="Comb poster draft">
    <header className="poster-header">
      <div className="eyebrow">NYCU / AI IN THE LOOP / GROUP 24</div>
      <div className="hero">
        <div>
          <h1>Contributors push code.<br/><span>Comb pushes back.</span></h1>
          <p>AI-assisted pull request reviews that ask contributors to fix what is missing.</p>
        </div>
        <BeeMark/>
      </div>
    </header>

    <section className="problem">
      <div className="problem-stat">
        <strong>29<span>/53</span></strong>
        <p>merged contributor PRs had maintainer commits.</p>
        <span className="caption">linkedin-mcp-server / 24 Sep 2026</span>
      </div>
      <div className="problem-copy">
        <h2>The maintainer bottleneck</h2>
        <p>Busy open-source maintainers often finish incomplete PRs themselves. Contributors lose a chance to learn, and other PRs wait.</p>
      </div>
    </section>

    <section className="approach">
      <h2>How Comb works</h2>
      <div className="flow">
        <div><strong>Maintainer</strong><p>Sets rules, requests a review</p></div>
        <Arrow/>
        <div className="comb-step"><strong>Comb</strong><p>Script checks + AI judgment</p></div>
        <Arrow/>
        <div><strong>Contributor</strong><p>Revises the PR</p></div>
      </div>
      <p className="human-note">Comb handles tough feedback. Maintainers welcome contributors and decide when to merge.</p>
    </section>

    <section className="review">
      <div className="section-heading"><h2>Actionable stings</h2><span className="caption">Illustrative review</span></div>
      <Card className="review-card">
        <CardContent>
          <Finding priority="P1" label="Fix first">The summary claims pagination works, but both pages return the same results.</Finding>
          <Separator/>
          <Finding priority="P2" label="Before merge">Show the item IDs returned on pages 1 and 2 in Verification.</Finding>
          <Separator/>
          <Finding priority="Nitpick" label="Optional polish" optional>Shorten “Pagination functionality” to “Pagination”.</Finding>
        </CardContent>
      </Card>
    </section>

    <section className="evidence">
      <h2>Offline evaluation</h2>
      <div className="evidence-row">
        <strong>88<span>/90</span></strong>
        <div>
          <p>AI-judged criteria matched team expectations across 10 saved PRs.</p>
          <span className="caption">CP2 / 29 Nov 2026 / one repository</span>
        </div>
      </div>
      <p className="caption evidence-note">Live contributor outcomes have not yet been measured.</p>
    </section>

    <footer className="poster-footer">
      <span className="team-label">Team</span>
      <span>sohanksome / heyvrann / UGisBusy / stickerdaniel</span>
    </footer>
  </article>
}
