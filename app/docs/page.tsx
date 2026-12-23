import type { Metadata } from "next"

import { CodeBlock, CodeTabs } from "@/components/docs/code"
import {
  Bullets,
  C,
  Callout,
  DocsArticle,
  DocsLink,
  DocsTable,
  P,
  Section,
} from "@/components/docs/page"
import { FILES, QUICKSTART as page } from "@/lib/docs/nav"
import { submitJob, WAIT_FOR_JOB } from "@/lib/docs/samples"

export const metadata: Metadata = {
  title: { absolute: `${page.title} · rapidq docs` },
  description: page.description,
}

const API_ADDRESS = process.env.NEXT_PUBLIC_API_URL ?? "https://YOUR-API"

const ACCEPTED = {
  message: "Job accepted and queued. Poll GET /v1/jobs/{id} for its status.",
  data: {
    id: "51dc9625-f479-4541-9e9d-0aff1b576ac1",
    type: "echo",
    status: "queued",
    attempts: 0,
    max_attempts: 3,
    result: null,
  },
}
const FINISHED = {
  id: "51dc9625-f479-4541-9e9d-0aff1b576ac1",
  type: "echo",
  status: "completed",
  attempts: 1,
  max_attempts: 3,
  created_at: "2026-12-23T12:32:51.092338Z",
  completed_at: "2026-12-23T12:32:54.061962Z",
  result: { message: "hello rapidq", steps: 1, slept_seconds: 2 },
}

export default function Page() {
  return (
    <DocsArticle page={page}>
      <P className="mt-8">
        You send rapidq a job over HTTP and get an ID back straight away. A
        worker runs the job, retries it if it fails, and keeps the result for
        you to collect.
      </P>

      <Section page={page} id="get-a-key">
        <P>
          <DocsLink href="/register">Create an account</DocsLink>, make a
          project, then open <b>API keys</b> and create one. Copy it straight
          away, because it&apos;s only shown once.
        </P>
        <P>Put the key and the API&apos;s address in your environment:</P>
        <CodeBlock
          title="Terminal"
          language="curl"
          code={`export RAPIDQ_URL="${API_ADDRESS}"\nexport RAPIDQ_KEY="rq_..."`}
        />
        <Callout>
          Keep the key on your server. Anyone who has it can submit jobs and
          read results in your project, so never put it in a website or a mobile
          app.
        </Callout>
      </Section>

      <Section page={page} id="submit">
        <P>
          An <C>echo</C> job waits two seconds and returns your message. It uses
          the same path as every other job, so it&apos;s a good first test.
        </P>
        <CodeTabs
          samples={submitJob({
            type: "echo",
            payload: { message: "hello rapidq", sleep_seconds: 2 },
          })}
        />
        <P>
          The reply is a <C>202</C>: the job is saved and will run, but it
          hasn&apos;t finished. Keep the <C>id</C>.
        </P>
        <CodeBlock
          title="Response, shortened"
          code={JSON.stringify(ACCEPTED, null, 2)}
        />
      </Section>

      <Section page={page} id="result">
        <P>
          Ask for the job by its ID until it finishes. Every two seconds is
          plenty, and reading jobs doesn&apos;t count towards your rate limit.
          There are no webhooks yet.
        </P>
        <CodeTabs samples={WAIT_FOR_JOB} />
        <P>
          When <C>status</C> is <C>completed</C>, your answer is in{" "}
          <C>result</C>:
        </P>
        <CodeBlock
          title="Finished job, shortened"
          code={JSON.stringify(FINISHED, null, 2)}
        />
        <P>
          The job is also in your dashboard, with every attempt and its error.
        </P>
      </Section>

      <Section page={page} id="options">
        <P>
          Only <C>type</C> and its <C>payload</C> are needed. These are
          optional:
        </P>
        <DocsTable
          head={["Field", "Value", "What it does"]}
          rows={[
            [
              <C key="f">priority</C>,
              "low, normal, high or critical",
              "High and critical jobs use a separate, faster queue. The default is normal.",
            ],
            [
              <C key="f">run_at</C>,
              "Date and time with a timezone",
              "The earliest time to run, up to 30 days ahead. A time in the past runs now.",
            ],
            [
              <C key="f">max_attempts</C>,
              "1 to 10",
              "How many times to try before giving up. The default is 3.",
            ],
            [
              <C key="f">timeout_seconds</C>,
              "Depends on the job type",
              "Stops an attempt that runs too long. Each job type page lists its default and maximum.",
            ],
          ]}
        />
        <CodeBlock
          title="A high priority job that runs later"
          code={JSON.stringify(
            {
              type: "echo",
              payload: { message: "good morning" },
              priority: "high",
              run_at: "2027-01-04T08:00:00+00:00",
              max_attempts: 5,
            },
            null,
            2
          )}
        />
      </Section>

      <Section page={page} id="production">
        <Bullets
          items={[
            "Store the job ID next to the order, user or upload it belongs to.",
            "Handle failed and dead jobs as well as completed ones.",
            <>
              Wait and try again when you get a <C>429</C>.{" "}
              <DocsLink href="/docs/errors#rate-limit">
                See how to handle it
              </DocsLink>
              .
            </>,
            <>
              Copy any file you want to keep. Files are deleted after 7 days.{" "}
              <DocsLink href={`${FILES.href}#rules`}>
                Read the file rules
              </DocsLink>
              .
            </>,
          ]}
        />
      </Section>
    </DocsArticle>
  )
}
