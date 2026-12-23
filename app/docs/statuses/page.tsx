import type { Metadata } from "next"

import { CodeTabs } from "@/components/docs/code"
import {
  Bullets,
  C,
  Callout,
  DocsArticle,
  DocsTable,
  P,
  Section,
} from "@/components/docs/page"
import { StatusBadge } from "@/components/jobs/status"
import { STATUSES as page } from "@/lib/docs/nav"
import { CANCEL_JOB, RETRY_JOB } from "@/lib/docs/samples"
import type { JobStatus } from "@/lib/types"

export const metadata: Metadata = {
  title: page.title,
  description: page.description,
}

const STATUS_ROWS: [JobStatus, string, string][] = [
  ["queued", "Saved and waiting for a worker, or for its run_at time.", "No"],
  ["active", "A worker is running it now.", "No"],
  ["retrying", "An attempt failed. It will run again shortly.", "No"],
  ["completed", "It worked. The answer is in result.", "Yes"],
  ["failed", "It hit a problem that trying again can't fix.", "Yes"],
  ["dead", "Every attempt failed.", "Yes"],
  ["cancelled", "You stopped it.", "Yes"],
]

export default function Page() {
  return (
    <DocsArticle page={page}>
      <Section page={page} id="statuses">
        <DocsTable
          head={["Status", "Meaning", "Finished?"]}
          rows={STATUS_ROWS.map(([status, meaning, finished]) => [
            <StatusBadge key="status" status={status} />,
            meaning,
            finished,
          ])}
        />
        <P>
          The API returns these in lowercase, such as <C>completed</C>. Stop
          checking a job once it reaches one of the four finished statuses.
        </P>
      </Section>

      <Section page={page} id="retries">
        <P>
          When an attempt fails for a reason that might pass, such as a time
          limit or a service that didn&apos;t answer, rapidq waits and tries
          again. You don&apos;t need to do anything.
        </P>
        <P>
          The wait is random, so jobs that failed together don&apos;t all come
          back together. The longest possible wait doubles each time:
        </P>
        <DocsTable
          head={["After attempt", "Longest wait"]}
          rows={[
            ["1", "10 seconds"],
            ["2", "20 seconds"],
            ["3", "40 seconds"],
            ["4", "80 seconds"],
            ["5 to 9", "Keeps doubling, up to 15 minutes"],
          ]}
        />
        <P>
          A job gets 3 attempts unless you set <C>max_attempts</C>, from 1 to
          10. While it waits, <C>run_at</C> shows when the next attempt is due.
        </P>
      </Section>

      <Section page={page} id="failed-or-dead">
        <P>Both mean the job has stopped, but for different reasons:</P>
        <Bullets
          items={[
            <>
              <b>Failed</b> stops without trying again, because the same thing
              would happen again. The file was missing or damaged, or a template
              needed a value it didn&apos;t get. Fix the input and submit a new
              job.
            </>,
            <>
              <b>Dead</b> used every attempt on a problem that could have
              passed. Once the cause has cleared, retry the same job.
            </>,
          ]}
        />
        <P>
          To see what went wrong, read the <C>error</C> of the last entry in{" "}
          <C>attempt_history</C>, or open the job in the dashboard.
        </P>
      </Section>

      <Section page={page} id="retry">
        <P>
          You can retry a failed or dead job. It runs again with the same
          payload and a fresh set of attempts, and its earlier attempts stay in
          the history. Any other status returns a <C>409</C>.
        </P>
        <CodeTabs samples={RETRY_JOB} />
      </Section>

      <Section page={page} id="cancel">
        <P>
          A queued or retrying job is cancelled at once. An active job is asked
          to stop and does so at its next safe point, so it stays <C>active</C>{" "}
          for a moment and can still finish first. A job that&apos;s already
          finished returns a <C>409</C>.
        </P>
        <CodeTabs samples={CANCEL_JOB} />
      </Section>

      <Section page={page} id="duplicates">
        <Callout>
          <b>Submitting twice creates two jobs.</b> If your request times out,
          the job may still have been saved. List your latest jobs with{" "}
          <C>GET /v1/jobs</C> before you send it again.
        </Callout>
        <P>
          Retries are safe. A job that makes a file overwrites its own file
          instead of making a second one, and an email job never sends twice to
          the same person.
        </P>
      </Section>
    </DocsArticle>
  )
}
