// Code samples are generated from one request, so the three languages can't drift apart.

export const LANGUAGES = [
  { value: "curl", label: "cURL" },
  { value: "javascript", label: "JavaScript" },
  { value: "python", label: "Python" },
] as const
export type Language = (typeof LANGUAGES)[number]["value"]
export type Samples = Record<Language, string>

/** Stands in for a real storage key in samples that need an uploaded file. */
export const FILE_KEY = "YOUR_FILE_KEY"

const MAX_INLINE = 60

/** Writes a JSON value the way someone would type it in that language. */
function literal(value: unknown, language: Language, indent: number): string {
  const python = language === "python"
  if (value === null) return python ? "None" : "null"
  if (typeof value === "boolean" && python) return value ? "True" : "False"
  if (typeof value !== "object") return JSON.stringify(value)

  const isArray = Array.isArray(value)
  const [open, close] = isArray ? "[]" : "{}"
  const parts = isArray
    ? value.map((item) => literal(item, language, indent + 1))
    : Object.entries(value).map(([key, item]) => {
        const bare = language === "javascript" && /^[A-Za-z_]\w*$/.test(key)
        return `${bare ? key : JSON.stringify(key)}: ${literal(item, language, indent + 1)}`
      })
  if (parts.length === 0) return open + close

  const inline = parts.join(", ")
  if (!inline.includes("\n") && inline.length <= MAX_INLINE) {
    if (isArray) return `[${inline}]`
    return python ? `{${inline}}` : `{ ${inline} }`
  }
  const step = python ? "    " : "  "
  const pad = step.repeat(indent + 1)
  const last = language === "curl" ? "" : ","
  return `${open}\n${pad}${parts.join(`,\n${pad}`)}${last}\n${step.repeat(indent)}${close}`
}

/** POST /v1/jobs in every language. */
export function submitJob(body: Record<string, unknown>): Samples {
  // A single quote would end the shell string, so it's sent as a JSON escape
  const json = literal(body, "curl", 1).replaceAll("'", "\\u0027")
  return {
    curl: `curl "$RAPIDQ_URL/v1/jobs" \\
  -H "X-API-Key: $RAPIDQ_KEY" \\
  -H "Content-Type: application/json" \\
  -d '${json}'`,
    javascript: `const response = await fetch(\`\${process.env.RAPIDQ_URL}/v1/jobs\`, {
  method: "POST",
  headers: {
    "X-API-Key": process.env.RAPIDQ_KEY,
    "Content-Type": "application/json",
  },
  body: JSON.stringify(${literal(body, "javascript", 1)}),
})

const { data: job } = await response.json()
console.log(job.id, job.status)`,
    python: `import os
import httpx

response = httpx.post(
    f"{os.environ['RAPIDQ_URL']}/v1/jobs",
    headers={"X-API-Key": os.environ["RAPIDQ_KEY"]},
    json=${literal(body, "python", 1)},
)

job = response.json()["data"]
print(job["id"], job["status"])`,
  }
}

export const WAIT_FOR_JOB: Samples = {
  curl: `curl "$RAPIDQ_URL/v1/jobs/$JOB_ID" \\
  -H "X-API-Key: $RAPIDQ_KEY"`,
  javascript: `const FINISHED = ["completed", "failed", "dead", "cancelled"]

async function waitForJob(id) {
  while (true) {
    const response = await fetch(\`\${process.env.RAPIDQ_URL}/v1/jobs/\${id}\`, {
      headers: { "X-API-Key": process.env.RAPIDQ_KEY },
    })
    if (!response.ok) throw new Error(await response.text())
    const job = await response.json()
    if (FINISHED.includes(job.status)) return job
    await new Promise((resolve) => setTimeout(resolve, 2000))
  }
}

const job = await waitForJob(process.env.JOB_ID)
console.log(job.status, job.result)`,
  python: `import os
import time
import httpx

FINISHED = {"completed", "failed", "dead", "cancelled"}


def wait_for_job(job_id):
    while True:
        response = httpx.get(
            f"{os.environ['RAPIDQ_URL']}/v1/jobs/{job_id}",
            headers={"X-API-Key": os.environ["RAPIDQ_KEY"]},
        )
        response.raise_for_status()
        job = response.json()
        if job["status"] in FINISHED:
            return job
        time.sleep(2)


job = wait_for_job(os.environ["JOB_ID"])
print(job["status"], job["result"])`,
}

export const UPLOAD_FILE: Samples = {
  curl: `# 1. Ask for an upload URL (this script uses jq to read the reply)
UPLOAD=$(curl -s "$RAPIDQ_URL/v1/files" \\
  -H "X-API-Key: $RAPIDQ_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{ "filename": "photo.jpg", "content_type": "image/jpeg" }')

# 2. Send the file there, with every upload field and the file last
FIELDS=()
while IFS= read -r field; do
  FIELDS+=(--form-string "$field")
done < <(jq -r '.data.upload_fields | to_entries[] | "\\(.key)=\\(.value)"' <<< "$UPLOAD")
curl --fail "$(jq -r .data.upload_url <<< "$UPLOAD")" "\${FIELDS[@]}" -F "file=@photo.jpg"

# 3. Use this key in a job's payload
jq -r .data.key <<< "$UPLOAD"`,
  javascript: `import { readFile } from "node:fs/promises"

// 1. Ask for an upload URL
const response = await fetch(\`\${process.env.RAPIDQ_URL}/v1/files\`, {
  method: "POST",
  headers: {
    "X-API-Key": process.env.RAPIDQ_KEY,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ filename: "photo.jpg", content_type: "image/jpeg" }),
})
const { data: upload } = await response.json()

// 2. Send the file there, with every upload field and the file last
const form = new FormData()
for (const [name, value] of Object.entries(upload.upload_fields)) {
  form.append(name, value)
}
form.append("file", new Blob([await readFile("photo.jpg")]), "photo.jpg")
const stored = await fetch(upload.upload_url, { method: "POST", body: form })
if (!stored.ok) throw new Error(await stored.text())

// 3. Use this key in a job's payload
console.log(upload.key)`,
  python: `import os
import httpx

# 1. Ask for an upload URL
response = httpx.post(
    f"{os.environ['RAPIDQ_URL']}/v1/files",
    headers={"X-API-Key": os.environ["RAPIDQ_KEY"]},
    json={"filename": "photo.jpg", "content_type": "image/jpeg"},
)
upload = response.json()["data"]

# 2. Send the file there, with every upload field
with open("photo.jpg", "rb") as file:
    stored = httpx.post(
        upload["upload_url"],
        data=upload["upload_fields"],
        files={"file": file},
        timeout=60,
    )
stored.raise_for_status()

# 3. Use this key in a job's payload
print(upload["key"])`,
}

export const DOWNLOAD_FILE: Samples = {
  curl: `# The reply has a "url" you can open or download (this uses jq to read it)
URL=$(curl -s -G "$RAPIDQ_URL/v1/files/download" \\
  -H "X-API-Key: $RAPIDQ_KEY" \\
  --data-urlencode "key=$OUTPUT_KEY" | jq -r .url)

curl --fail -o result "$URL"`,
  javascript: `import { writeFile } from "node:fs/promises"

const query = new URLSearchParams({ key: process.env.OUTPUT_KEY })
const response = await fetch(
  \`\${process.env.RAPIDQ_URL}/v1/files/download?\${query}\`,
  { headers: { "X-API-Key": process.env.RAPIDQ_KEY } }
)
const { url } = await response.json()

// The link works on its own: no API key needed
const file = await fetch(url)
await writeFile("result", Buffer.from(await file.arrayBuffer()))`,
  python: `import os
import httpx

response = httpx.get(
    f"{os.environ['RAPIDQ_URL']}/v1/files/download",
    headers={"X-API-Key": os.environ["RAPIDQ_KEY"]},
    params={"key": os.environ["OUTPUT_KEY"]},
)
url = response.json()["url"]

# The link works on its own: no API key needed
with open("result", "wb") as file:
    file.write(httpx.get(url).content)`,
}

const jobAction = (action: "cancel" | "retry"): Samples => ({
  curl: `curl -X POST "$RAPIDQ_URL/v1/jobs/$JOB_ID/${action}" \\
  -H "X-API-Key: $RAPIDQ_KEY"`,
  javascript: `const response = await fetch(
  \`\${process.env.RAPIDQ_URL}/v1/jobs/\${process.env.JOB_ID}/${action}\`,
  { method: "POST", headers: { "X-API-Key": process.env.RAPIDQ_KEY } }
)
console.log(response.status, await response.json())`,
  python: `import os
import httpx

response = httpx.post(
    f"{os.environ['RAPIDQ_URL']}/v1/jobs/{os.environ['JOB_ID']}/${action}",
    headers={"X-API-Key": os.environ["RAPIDQ_KEY"]},
)
print(response.status_code, response.json())`,
})
export const CANCEL_JOB = jobAction("cancel")
export const RETRY_JOB = jobAction("retry")

export const HANDLE_ERRORS: Samples = {
  curl: `# -i prints the status and headers, including Retry-After on a 429
curl -i "$RAPIDQ_URL/v1/jobs" \\
  -H "X-API-Key: $RAPIDQ_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{ "type": "echo", "payload": { "message": "hello" } }'`,
  javascript: `async function submit(job) {
  while (true) {
    const response = await fetch(\`\${process.env.RAPIDQ_URL}/v1/jobs\`, {
      method: "POST",
      headers: {
        "X-API-Key": process.env.RAPIDQ_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(job),
    })
    if (response.status === 429) {
      const seconds = Number(response.headers.get("Retry-After"))
      await new Promise((resolve) => setTimeout(resolve, seconds * 1000))
      continue
    }
    const body = await response.json()
    if (!response.ok) throw new Error(JSON.stringify(body.detail))
    return body.data
  }
}

const job = await submit({ type: "echo", payload: { message: "hello" } })
console.log(job.id)`,
  python: `import os
import time
import httpx


def submit(job):
    while True:
        response = httpx.post(
            f"{os.environ['RAPIDQ_URL']}/v1/jobs",
            headers={"X-API-Key": os.environ["RAPIDQ_KEY"]},
            json=job,
        )
        if response.status_code == 429:
            time.sleep(int(response.headers["Retry-After"]))
            continue
        if response.is_error:
            raise RuntimeError(response.json()["detail"])
        return response.json()["data"]


job = submit({"type": "echo", "payload": {"message": "hello"}})
print(job["id"])`,
}
