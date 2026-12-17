import { main } from "../eval/frozen.ts"
import { doubles } from "./doubles.ts"

process.exit(await main(process.argv.slice(2), doubles))
