// Runs after Amplify's Next.js adapter. The adapter (1.1.1) lists every prerendered file in
// routing rules of up to 4,000 characters, but Amplify rejects rules that long ("rule(s) the
// edge would not serve"). This splits each one into shorter rules that match the same paths.
// Remove it once a plain adapter build deploys.
import { readFileSync, writeFileSync } from "node:fs"

const MANIFEST = ".amplify/deployment-manifest.json"
// Amplify doesn't document its limit: 402 characters passed and 2,434 failed
const MAX_LENGTH = 400
const PREFIX = "^/(?:"
const SUFFIX = ")/?$"

function split(route) {
  const { source } = route
  if (source.length <= MAX_LENGTH) return [route]
  if (!source.startsWith(PREFIX) || !source.endsWith(SUFFIX)) {
    throw new Error(`Can't split this long rule: ${source.slice(0, 120)}…`)
  }
  const room = MAX_LENGTH - PREFIX.length - SUFFIX.length
  const groups = [""]
  for (const path of source.slice(PREFIX.length, -SUFFIX.length).split("|")) {
    const last = groups[groups.length - 1]
    const joined = last ? `${last}|${path}` : path
    if (last && joined.length > room) groups.push(path)
    else groups[groups.length - 1] = joined
  }
  return groups.map((group) => ({
    ...route,
    source: PREFIX + group + SUFFIX,
  }))
}

const manifest = JSON.parse(readFileSync(MANIFEST, "utf8"))
const before = manifest.routes.length
manifest.routes = manifest.routes.flatMap(split)
writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2))
console.log(`Routing rules: ${before} before, ${manifest.routes.length} after`)
