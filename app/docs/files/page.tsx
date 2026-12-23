import type { Metadata } from "next"

import { CodeBlock, CodeTabs } from "@/components/docs/code"
import {
  C,
  Callout,
  DocsArticle,
  DocsLink,
  DocsTable,
  P,
  Section,
} from "@/components/docs/page"
import { FILES as page, jobTypeHref } from "@/lib/docs/nav"
import {
  DOWNLOAD_FILE,
  FILE_KEY,
  submitJob,
  UPLOAD_FILE,
} from "@/lib/docs/samples"

export const metadata: Metadata = {
  title: page.title,
  description: page.description,
}

const UPLOAD_REPLY = {
  data: {
    key: "PROJECT_ID/uploads/UPLOAD_ID/photo.jpg",
    upload_url: "https://...",
    upload_fields: { "Content-Type": "image/jpeg", key: "...", policy: "..." },
    max_size_bytes: 26214400,
    expires_in_seconds: 900,
  },
}
const DOWNLOAD_REPLY = {
  key: "PROJECT_ID/JOB_ID/resized.jpg",
  url: "https://...",
  expires_in_seconds: 900,
}

export default function Page() {
  return (
    <DocsArticle page={page}>
      <P className="mt-8">
        Files never travel inside a job&apos;s payload. You upload a file, get a{" "}
        <b>key</b> for it, and give the job that key. Jobs that make a file give
        you a key back.
      </P>

      <Section page={page} id="upload">
        <P>
          Ask <C>POST /v1/files</C> for an upload URL, then send the file
          straight to storage. The upload itself doesn&apos;t need your API key.
        </P>
        <CodeTabs samples={UPLOAD_FILE} />
        <CodeBlock
          title="Reply to step 1, shortened"
          code={JSON.stringify(UPLOAD_REPLY, null, 2)}
        />
        <P>
          Include every field from <C>upload_fields</C> as it is, and put the
          file last in a field called <C>file</C>. Storage rejects the upload
          otherwise.
        </P>
      </Section>

      <Section page={page} id="use">
        <P>
          Put the key in <C>input_key</C>, or <C>template_key</C> for Word
          templates. This one runs{" "}
          <DocsLink href={jobTypeHref("resize_image")}>resize_image</DocsLink>:
        </P>
        <CodeTabs
          samples={submitJob({
            type: "resize_image",
            payload: { input_key: FILE_KEY, width: 1200 },
          })}
        />
        <P>
          You can use one upload in as many jobs as you like until it expires. A
          key only works in the project that uploaded it.
        </P>
      </Section>

      <Section page={page} id="download">
        <P>
          When a job makes a file, its <C>result</C> has an <C>output_key</C>.
          Swap that for a download link. <C>generate_thumbnail</C> returns one
          key for each size.
        </P>
        <CodeTabs samples={DOWNLOAD_FILE} />
        <CodeBlock
          title="Reply"
          code={JSON.stringify(DOWNLOAD_REPLY, null, 2)}
        />
        <P>
          The link works for 15 minutes without an API key, so you can pass it
          to a customer&apos;s browser. Ask for a new link whenever you need
          one.
        </P>
      </Section>

      <Section page={page} id="rules">
        <Callout>
          <b>Files are deleted after 7 days</b>, both the ones you upload and
          the ones jobs make. Copy anything you want to keep to your own
          storage.
        </Callout>
        <DocsTable
          head={["Rule", "Limit"]}
          rows={[
            ["Largest file", "25 MB"],
            ["Upload URL works for", "15 minutes"],
            ["Download link works for", "15 minutes"],
            ["Files are kept for", "7 days"],
          ]}
        />
      </Section>
    </DocsArticle>
  )
}
