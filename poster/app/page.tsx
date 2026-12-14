import { CombPoster } from "@/components/poster/comb-poster"
import { PreviewFrame } from "@/components/poster/preview-frame"

export default function Home() {
  return <main className="preview-page">
    <div className="preview-note">Comb · A4 proof · <a href="/poster/export" className="underline">Print layout</a></div>
    <PreviewFrame><CombPoster/></PreviewFrame>
  </main>
}
