import type { ReactNode } from "react"

import type { Language } from "@/lib/docs/samples"

const STRING = String.raw`"(?:\\.|[^"\\])*"`
const NUMBER = String.raw`\b\d+(?:\.\d+)?\b`
const words = (list: string) => String.raw`\b(?:${list})\b`

// One pattern per language, with the groups in this order: comment, string, keyword, number
const PATTERNS: Record<Language | "json", RegExp> = {
  json: new RegExp(
    `((?!))|(${STRING})|(${words("true|false|null")})|(${NUMBER})`,
    "g"
  ),
  curl: new RegExp(
    `(^#.*)|(${STRING})|(${words("curl|jq|while|do|done|export|read")})|(${NUMBER})`,
    "gm"
  ),
  javascript: new RegExp(
    String.raw`(//.*)|(${STRING}|${"`"}[^${"`"}]*${"`"})|(${words(
      "const|await|async|function|return|if|for|of|import|from|new|while|throw|continue|true|false|null"
    )})|(${NUMBER})`,
    "g"
  ),
  python: new RegExp(
    String.raw`(#.*)|(f?${STRING}|'[^']*')|(${words(
      "import|def|return|if|in|with|as|while|for|raise|continue|True|False|None"
    )})|(${NUMBER})`,
    "g"
  ),
}
const COLOURS = [
  "text-muted-foreground",
  "text-completed",
  "text-active",
  "text-retrying",
]

export function highlight(source: string, language: Language | "json") {
  const nodes: ReactNode[] = []
  let last = 0
  for (const match of source.matchAll(PATTERNS[language])) {
    const end = match.index + match[0].length
    // In JSON a string before a colon is a key, which stays in the main ink
    const isKey = language === "json" && source[end] === ":"
    nodes.push(source.slice(last, match.index))
    nodes.push(
      isKey ? (
        match[0]
      ) : (
        <span
          key={match.index}
          className={COLOURS[match.slice(1).findIndex((g) => g !== undefined)]}
        >
          {match[0]}
        </span>
      )
    )
    last = end
  }
  nodes.push(source.slice(last))
  return nodes
}
