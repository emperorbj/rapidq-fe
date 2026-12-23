import type { JobType, PayloadField, WorkerType } from "@/lib/catalog"

/** What a value inside a payload looks like, for fields that aren't plain values. */
interface Shape {
  title: string
  intro?: string
  fields: PayloadField[]
}

const BLOCK: Shape = {
  title: "Block",
  intro: "Each block has a type and the fields listed for it.",
  fields: [
    { name: "heading", type: "text, level", note: "level is 1 to 3" },
    { name: "paragraph", type: "text", note: "Up to 20,000 characters" },
    {
      name: "table",
      type: "columns, rows",
      note: "Up to 30 columns and 5,000 rows",
    },
    {
      name: "key_values",
      type: "items",
      note: "Each item has a label and a value",
    },
  ],
}
const PARTY: Shape = {
  title: "Party",
  intro: "The seller or the buyer.",
  fields: [
    { name: "name", type: "string", required: true },
    { name: "address_lines", type: "string[]", note: "Up to 6" },
    { name: "email", type: "string" },
    { name: "phone", type: "string" },
    { name: "tax_id", type: "string" },
  ],
}
const LINE_ITEM: Shape = {
  title: "Line item",
  fields: [
    { name: "description", type: "string", required: true },
    { name: "quantity", type: "number", required: true, note: "Above 0" },
    { name: "unit_price", type: "number", required: true },
    { name: "tax_rate_percent", type: "0–100", note: "0 when omitted" },
  ],
}
const SHEET: Shape = {
  title: "Sheet",
  fields: [
    {
      name: "name",
      type: "string",
      required: true,
      note: "Up to 31 characters",
    },
    { name: "columns", type: "string[]", required: true, note: "Up to 100" },
    {
      name: "rows",
      type: "array[]",
      required: true,
      note: "Up to 5,000, one value per column",
    },
    { name: "totals", type: "string[]", note: "Columns to add up" },
    { name: "chart", type: "chart" },
  ],
}
const CHART: Shape = {
  title: "Chart",
  fields: [
    { name: "type", type: "bar | line", required: true },
    { name: "category_column", type: "string", required: true },
    {
      name: "value_columns",
      type: "string[]",
      required: true,
      note: "Up to 5",
    },
    { name: "title", type: "string" },
  ],
}
const SALARY: Shape = {
  title: "Salary",
  fields: [
    { name: "amount", type: "number", required: true },
    { name: "currency", type: "ISO 4217", required: true, note: "Such as GHS" },
    {
      name: "period",
      type: "year | month | hour",
      note: "year when omitted",
    },
  ],
}
const RECIPIENT: Shape = {
  title: "Recipient",
  fields: [
    { name: "email", type: "email", required: true, note: "Listed only once" },
    { name: "name", type: "string", note: "Available as {{name}}" },
    { name: "fields", type: "object", note: "Values for other placeholders" },
  ],
}

export function shapesFor(job: JobType): Shape[] {
  const has = (type: string) => job.fields.some((field) => field.type === type)
  return [
    ...(has("block[]") ? [BLOCK] : []),
    ...(has("party") ? [PARTY] : []),
    ...(has("line item[]") ? [LINE_ITEM] : []),
    ...(has("sheet[]") ? [SHEET, CHART] : []),
    ...(job.fields.some((field) => field.name === "salary") ? [SALARY] : []),
    ...(has("recipient[]") ? [RECIPIENT] : []),
  ]
}

const TABLE_NOTES = [
  "Files can have up to 1,000,000 rows and 500 columns.",
  "Text files must be UTF-8.",
]
const CHECK_NOTE =
  "Bad data doesn't fail the job. It completes with valid set to false and lists the problems in errors."
const IMAGE_NOTES = [
  "Reads JPEG, PNG, WebP, GIF, BMP and TIFF, up to 40 million pixels.",
  "Photo metadata, which can include a location, is removed unless you set keep_metadata.",
]
const TEMPLATE_NOTE =
  "The job fails if your template has a placeholder with no value. The error names the missing ones."
const EMAIL_NOTES = [
  "Each project can send 100 emails a day, counted in UTC.",
  "Every placeholder needs a value. A missing one is rejected when you submit.",
]

const NOTES: Record<string, string[]> = {
  echo: ["Set fail to true to watch retries happen."],
  process_csv: [CHECK_NOTE, ...TABLE_NOTES],
  process_excel: [CHECK_NOTE, TABLE_NOTES[0], "Only .xlsx files work."],
  detect_missing_values: [
    "output_key is null unless clean is drop_rows or fill.",
    ...TABLE_NOTES,
  ],
  extract_document_text: [
    "Scanned pages have no text to extract. They're listed in pages_without_text.",
    "One job reads up to 1,000 pages. Use first_page and last_page for longer files.",
    "The full text is in the output file. preview is only the start.",
  ],
  extract_document_metadata: [
    "A PDF that needs a password returns encrypted: true and readable: false.",
  ],
  generate_invoice: [
    "Leave totals out: subtotal, tax and total are worked out for you.",
  ],
  generate_receipt: [
    "Leave totals out: subtotal, tax and total are worked out for you.",
  ],
  generate_csv_report: [
    "Each row needs one value per column: a string, number, boolean or null.",
  ],
  generate_excel_report: [
    "Each row needs one value per column: a string, number, boolean or null.",
  ],
  generate_word_document: [
    "Send either blocks or template_key, not both.",
    TEMPLATE_NOTE,
  ],
  generate_offer_letter: [TEMPLATE_NOTE],
  generate_employment_contract: [
    "The built-in contract is a sample, not legal advice. Have a lawyer review it.",
    TEMPLATE_NOTE,
  ],
  send_email: [
    ...EMAIL_NOTES,
    "A retry never emails someone who already got the message.",
    "Over the daily limit, the job fails. Submit a new job the next day, because retrying the old one won't send it.",
  ],
  send_bulk_email: [
    ...EMAIL_NOTES,
    "Recipients over the daily limit get the status skipped, and the job still completes.",
    "unknown means the email provider never answered, so the message may have been sent. It isn't sent again.",
  ],
}

export const notesFor = (job: JobType) =>
  NOTES[job.name] ?? (job.worker === "images" ? IMAGE_NOTES : [])

export const WORKER_INTRO: Record<WorkerType, string> = {
  data: "Check and clean spreadsheets.",
  documents: "Make and read PDF, Word, Excel and CSV files.",
  images: "Resize, compress and convert pictures.",
  email: "Send personalised messages.",
}
