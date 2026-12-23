import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { CodeBlock, CodeTabs } from "@/components/docs/code"
import {
  Bullets,
  C,
  DocsArticle,
  DocsLink,
  DocsTable,
  P,
  Section,
} from "@/components/docs/page"
import {
  CATALOG,
  DEFAULT_MAX_ATTEMPTS,
  findJobType,
  type PayloadField,
} from "@/lib/catalog"
import { notesFor, shapesFor } from "@/lib/docs/job-types"
import { FILES, jobTypeHref } from "@/lib/docs/nav"
import results from "@/lib/docs/results.json"
import { FILE_KEY, submitJob } from "@/lib/docs/samples"

type Params = { params: Promise<{ type: string }> }

// Every job type is known at build time, so any other name is a 404
export const dynamicParams = false
export const generateStaticParams = () =>
  CATALOG.map((job) => ({ type: job.name }))

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const job = findJobType((await params).type)
  return { title: job?.name, description: job?.summary }
}

function FieldsTable({ fields }: { fields: PayloadField[] }) {
  return (
    <DocsTable
      head={["Field", "Type", "Details"]}
      rows={fields.map((field) => [
        <C key="name">{field.name}</C>,
        <span key="type" className="text-muted-foreground">
          {field.type}
        </span>,
        <span key="note">
          {field.required && <b className="font-semibold">Required. </b>}
          {field.note}
        </span>,
      ])}
    />
  )
}

export default async function Page({ params }: Params) {
  const job = findJobType((await params).type)
  if (!job) notFound()

  const shapes = shapesFor(job)
  const notes = notesFor(job)
  const result = (results as Record<string, unknown>)[job.name]
  const usesFile = Object.values(job.sample).includes("")
  const payload = Object.fromEntries(
    Object.entries(job.sample).map(([name, value]) => [
      name,
      value === "" ? FILE_KEY : value,
    ])
  )
  const page = {
    href: jobTypeHref(job.name),
    title: job.name,
    description: job.summary,
    sections: [
      { id: "example", title: "Example" },
      { id: "payload", title: "Payload" },
      { id: "result", title: "Result" },
      ...(notes.length ? [{ id: "notes", title: "Good to know" }] : []),
    ],
  }

  return (
    <DocsArticle page={page}>
      <Section page={page} id="example">
        {usesFile && (
          <P>
            <DocsLink href={`${FILES.href}#upload`}>Upload your file</DocsLink>{" "}
            first, then swap <C>{FILE_KEY}</C> for the key you get back.
          </P>
        )}
        <CodeTabs samples={submitJob({ type: job.name, payload })} />
        <P>
          <DocsLink href={`/projects`}>Open the dashboard</DocsLink> to try it
          without writing code: choose <b>New job</b>, then <C>{job.name}</C>.
        </P>
      </Section>

      <Section page={page} id="payload">
        <FieldsTable fields={job.fields} />
        {shapes.map((shape) => (
          <div key={shape.title} className="pt-4">
            <h3 className="font-semibold">{shape.title}</h3>
            {shape.intro && (
              <p className="mt-1 text-muted-foreground">{shape.intro}</p>
            )}
            <FieldsTable fields={shape.fields} />
          </div>
        ))}
        <P>
          An attempt can run for {job.timeout} seconds, or up to{" "}
          {job.maxTimeout} if you set <C>timeout_seconds</C>. It&apos;s tried{" "}
          {DEFAULT_MAX_ATTEMPTS} times unless you set <C>max_attempts</C>.
        </P>
      </Section>

      <Section page={page} id="result">
        <P>
          A completed job has this in <C>result</C>. The values depend on what
          you send.
        </P>
        <CodeBlock title="Result" code={JSON.stringify(result, null, 2)} />
        {JSON.stringify(result).includes("PROJECT_ID/") && (
          <P>
            <C>output_key</C> is the finished file.{" "}
            <DocsLink href={`${FILES.href}#download`}>
              Get a download link for it
            </DocsLink>{" "}
            within 7 days, before it&apos;s deleted.
          </P>
        )}
      </Section>

      {notes.length > 0 && (
        <Section page={page} id="notes">
          <Bullets items={notes} />
        </Section>
      )}
    </DocsArticle>
  )
}
