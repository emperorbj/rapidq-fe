"use client"

import * as React from "react"

import { CopyButton } from "@/components/copy-button"
import { Segmented } from "@/components/segmented"

const SAMPLES = {
  curl: `curl "$RAPIDQ_URL/v1/jobs" \\
  -H "X-API-Key: $RAPIDQ_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "type": "generate_thumbnail",
    "payload": { "input_key": "...", "sizes": [128, 512] },
    "priority": "high"
  }'`,
  javascript: `const response = await fetch(\`\${process.env.RAPIDQ_URL}/v1/jobs\`, {
  method: "POST",
  headers: {
    "X-API-Key": process.env.RAPIDQ_KEY,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    type: "generate_thumbnail",
    payload: { input_key: file.key, sizes: [128, 512] },
    priority: "high",
  }),
})

const { data: job } = await response.json()`,
  python: `import os
import httpx

response = httpx.post(
    f"{os.environ['RAPIDQ_URL']}/v1/jobs",
    headers={"X-API-Key": os.environ["RAPIDQ_KEY"]},
    json={
        "type": "generate_thumbnail",
        "payload": {"input_key": file_key, "sizes": [128, 512]},
        "priority": "high",
    },
)

job = response.json()["data"]`,
}

type Language = keyof typeof SAMPLES
const LANGUAGES: { value: Language; label: string }[] = [
  { value: "curl", label: "cURL" },
  { value: "javascript", label: "JavaScript" },
  { value: "python", label: "Python" },
]

export function CodeSample() {
  const [language, setLanguage] = React.useState<Language>("javascript")
  const lines = SAMPLES[language].split("\n")

  return (
    <div className="overflow-hidden panel">
      <div className="flex items-center justify-between border-b p-2">
        <Segmented
          label="Language"
          options={LANGUAGES}
          value={language}
          onChange={setLanguage}
          className="border-transparent bg-transparent p-0"
        />
        <CopyButton value={SAMPLES[language]} label="Copy code" />
      </div>
      <pre
        tabIndex={0}
        className="min-h-[25rem] overflow-x-auto p-5 font-data leading-6"
      >
        {lines.map((line, index) => (
          <div key={index} className="flex">
            <span
              aria-hidden
              className="w-9 shrink-0 text-muted-foreground/50 select-none"
            >
              {index + 1}
            </span>
            <code>{line || " "}</code>
          </div>
        ))}
      </pre>
    </div>
  )
}
