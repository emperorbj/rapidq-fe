import type { Metadata } from "next"

import { CodeBlock, CodeTabs } from "@/components/docs/code"
import {
  C,
  DocsArticle,
  DocsLink,
  DocsTable,
  P,
  Section,
} from "@/components/docs/page"
import { ERRORS as page, STATUSES } from "@/lib/docs/nav"
import { HANDLE_ERRORS } from "@/lib/docs/samples"

export const metadata: Metadata = {
  title: page.title,
  description: page.description,
}

const INVALID = {
  detail: [
    {
      type: "value_error",
      loc: ["body"],
      msg: "Value error, payload.width: Input should be greater than or equal to 1",
    },
  ],
}

export default function Page() {
  return (
    <DocsArticle page={page}>
      <P className="mt-8">
        These are errors from a request. A job that was accepted and then went
        wrong is different: see{" "}
        <DocsLink href={`${STATUSES.href}#failed-or-dead`}>
          failed or dead jobs
        </DocsLink>
        .
      </P>

      <Section page={page} id="format">
        <P>
          Every error has a <C>detail</C>. It&apos;s usually a sentence:
        </P>
        <CodeBlock
          title="404"
          code={JSON.stringify({ detail: "Job not found" }, null, 2)}
        />
        <P>
          When a request isn&apos;t valid, <C>detail</C> is a list instead. Read{" "}
          <C>msg</C>, which names the field:
        </P>
        <CodeBlock
          title="422, shortened"
          code={JSON.stringify(INVALID, null, 2)}
        />
      </Section>

      <Section page={page} id="codes">
        <DocsTable
          head={["Code", "What happened", "What to do"]}
          rows={[
            [
              "401",
              "The X-API-Key header is missing, or the key is wrong or revoked.",
              "Check the header and the key. Create a new key if you've lost it.",
            ],
            [
              "404",
              "No job or file with that ID or key in this project.",
              "Check you're using the key of the project that made it.",
            ],
            [
              "409",
              "The job's status doesn't allow it, such as cancelling a completed job.",
              "Read the job again to see its status.",
            ],
            [
              "422",
              "The request isn't valid: an unknown job type, a missing or misspelled field, or a value out of range.",
              "Fix what msg describes. Sending it again unchanged won't work.",
            ],
            [
              "429",
              "You've submitted too many jobs this minute.",
              "Wait for the number of seconds in the Retry-After header.",
            ],
            [
              "5xx",
              "Something went wrong on our side.",
              <>
                Try again in a few seconds, but{" "}
                <DocsLink href={`${STATUSES.href}#duplicates`}>
                  check for a duplicate
                </DocsLink>{" "}
                first.
              </>,
            ],
          ]}
        />
      </Section>

      <Section page={page} id="rate-limit">
        <P>
          A project can submit 60 jobs a minute. After that you get a <C>429</C>
          , and the job isn&apos;t saved. The count starts again each minute.
        </P>
        <CodeTabs samples={HANDLE_ERRORS} />
        <P>
          Sending a mailing? One <C>send_bulk_email</C> job covers up to 1,000
          people and counts once.
        </P>
      </Section>

      <Section page={page} id="limits">
        <DocsTable
          head={["Limit", "Value", "When you reach it"]}
          rows={[
            [
              "Submissions",
              "60 a minute for each project",
              "The request gets a 429.",
            ],
            [
              "Jobs running at once",
              "5 for each project",
              "Extra jobs wait their turn. Waiting doesn't use an attempt.",
            ],
            [
              "Emails",
              "100 a day for each project",
              "send_email fails. send_bulk_email skips the rest.",
            ],
            ["Payload", "256 KB", "The request gets a 422."],
            [
              "Files",
              "25 MB each, kept for 7 days",
              "Storage rejects the upload.",
            ],
            ["Scheduling", "30 days ahead", "The request gets a 422."],
          ]}
        />
      </Section>
    </DocsArticle>
  )
}
