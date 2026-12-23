import type { JsonObject } from "@/lib/types"

// The API has no endpoint that lists job types, so this mirrors
// rapidq/src/rapidq/handlers/catalog.py. Update both together.

export const WORKER_TYPES = ["data", "documents", "images", "email"] as const
export type WorkerType = (typeof WORKER_TYPES)[number]

export const WORKER_LABELS: Record<WorkerType, string> = {
  data: "Data",
  documents: "Documents",
  images: "Images",
  email: "Email",
}

export interface PayloadField {
  name: string
  type: string
  required?: boolean
  note?: string
}

export interface JobType {
  name: string
  worker: WorkerType
  summary: string
  timeout: number
  maxTimeout: number
  /** Payload field that takes an uploaded file, and the file types it accepts */
  file?: { field: "input_key" | "template_key"; accept: string }
  fields: PayloadField[]
  sample: JsonObject
}

export const DEFAULT_MAX_ATTEMPTS = 3

const FILE_PLACEHOLDER = ""
const PDF = { field: "input_key", accept: ".pdf" } as const
const IMAGE = { field: "input_key", accept: "image/*" } as const

const inputKey: PayloadField = {
  name: "input_key",
  type: "file",
  required: true,
  note: "Upload a file to fill this in",
}
const tableChecks: PayloadField[] = [
  {
    name: "required_columns",
    type: "string[]",
    note: "Fail the check if missing",
  },
  {
    name: "column_types",
    type: "object",
    note: "integer, number, boolean, date or text per column",
  },
  { name: "max_errors", type: "1–1000", note: "Problems to list, default 100" },
]
const imageOptions: PayloadField[] = [
  { name: "quality", type: "1–100", note: "JPEG and WebP only" },
  { name: "keep_metadata", type: "boolean", note: "EXIF can include location" },
  { name: "background", type: "#RRGGBB", note: "Fills transparency in JPEG" },
]
const billingFields: PayloadField[] = [
  { name: "number", type: "string", required: true },
  { name: "issue_date", type: "date", required: true },
  { name: "currency", type: "ISO 4217", required: true, note: "EUR, GHS, USD" },
  { name: "seller", type: "party", required: true },
  { name: "buyer", type: "party", required: true },
  {
    name: "items",
    type: "line item[]",
    required: true,
    note: "Totals are calculated for you",
  },
  { name: "notes", type: "string" },
]
const blocksNote = "heading, paragraph, table or key_values"

const billingSample: JsonObject = {
  number: "INV-0042",
  issue_date: "2026-12-23",
  currency: "GHS",
  seller: {
    name: "Harbour Print Co.",
    address_lines: ["12 Ring Road", "Accra"],
  },
  buyer: { name: "Mensah Interiors", email: "accounts@example.com" },
  items: [
    {
      description: "A3 poster, matte",
      quantity: 40,
      unit_price: 18.5,
      tax_rate_percent: 15,
    },
    { description: "Delivery", quantity: 1, unit_price: 60 },
  ],
}

export const CATALOG: JobType[] = [
  {
    name: "echo",
    worker: "data",
    summary: "Waits, then returns your message. Use it to try the pipeline.",
    timeout: 30,
    maxTimeout: 120,
    fields: [
      { name: "message", type: "string", required: true },
      { name: "sleep_seconds", type: "0–60", note: "Wait per step" },
      {
        name: "steps",
        type: "1–100",
        note: "Long runs resume from a checkpoint",
      },
      { name: "fail", type: "boolean", note: "Exercise retries on purpose" },
    ],
    sample: { message: "hello rapidq", sleep_seconds: 2, fail: false },
  },
  {
    name: "process_csv",
    worker: "data",
    summary:
      "Profiles every column of a CSV and checks required columns and types.",
    timeout: 120,
    maxTimeout: 150,
    file: { field: "input_key", accept: ".csv,text/csv" },
    fields: [
      inputKey,
      ...tableChecks,
      { name: "delimiter", type: "char", note: "Detected when omitted" },
    ],
    sample: {
      input_key: FILE_PLACEHOLDER,
      required_columns: ["email"],
      column_types: { signed_up: "date" },
    },
  },
  {
    name: "process_excel",
    worker: "data",
    summary: "The same checks as process_csv, for one sheet of a workbook.",
    timeout: 120,
    maxTimeout: 150,
    file: { field: "input_key", accept: ".xlsx" },
    fields: [
      inputKey,
      { name: "sheet", type: "string", note: "First sheet when omitted" },
      ...tableChecks,
    ],
    sample: { input_key: FILE_PLACEHOLDER, required_columns: ["sku", "price"] },
  },
  {
    name: "detect_missing_values",
    worker: "data",
    summary: "Finds blanks per column and row, and can write a cleaned CSV.",
    timeout: 120,
    maxTimeout: 150,
    file: { field: "input_key", accept: ".csv,.xlsx" },
    fields: [
      inputKey,
      { name: "clean", type: "none | drop_rows | fill" },
      {
        name: "fill_value",
        type: "string",
        note: "Required when clean is fill",
      },
      { name: "columns", type: "string[]", note: "All columns when omitted" },
      { name: "sheet", type: "string", note: "For .xlsx files" },
      { name: "max_rows_listed", type: "0–1000", note: "Default 100" },
    ],
    sample: { input_key: FILE_PLACEHOLDER, clean: "fill", fill_value: "n/a" },
  },
  {
    name: "extract_document_text",
    worker: "documents",
    summary: "Pulls the text out of a digital PDF, page by page.",
    timeout: 120,
    maxTimeout: 270,
    file: PDF,
    fields: [
      inputKey,
      { name: "first_page", type: "integer", note: "Starts at 1" },
      { name: "last_page", type: "integer", note: "Included in the output" },
      { name: "layout", type: "boolean", note: "Keep columns and spacing" },
    ],
    sample: { input_key: FILE_PLACEHOLDER, layout: false },
  },
  {
    name: "extract_document_metadata",
    worker: "documents",
    summary: "Reads page count, author, dates, producer and page size.",
    timeout: 30,
    maxTimeout: 270,
    file: PDF,
    fields: [inputKey],
    sample: { input_key: FILE_PLACEHOLDER },
  },
  {
    name: "generate_pdf_report",
    worker: "documents",
    summary:
      "Builds a PDF from headings, paragraphs, tables and key-value blocks.",
    timeout: 60,
    maxTimeout: 270,
    fields: [
      { name: "title", type: "string", required: true },
      { name: "blocks", type: "block[]", required: true, note: blocksNote },
      { name: "subtitle", type: "string" },
      { name: "author", type: "string" },
      { name: "page_size", type: "A4 | letter" },
      { name: "orientation", type: "portrait | landscape" },
    ],
    sample: {
      title: "Stock count, week 51",
      blocks: [
        { type: "heading", text: "Summary" },
        { type: "paragraph", text: "Two lines are below their reorder level." },
        {
          type: "table",
          columns: ["Item", "On hand", "Reorder at"],
          rows: [
            ["Matte A3", 120, 200],
            ["Gloss A4", 80, 150],
          ],
        },
      ],
    },
  },
  {
    name: "generate_invoice",
    worker: "documents",
    summary: "Builds an invoice PDF and works out subtotal, tax and total.",
    timeout: 60,
    maxTimeout: 270,
    fields: [
      ...billingFields,
      { name: "due_date", type: "date" },
      { name: "payment_details", type: "string" },
    ],
    sample: { ...billingSample, due_date: "2027-01-22" },
  },
  {
    name: "generate_receipt",
    worker: "documents",
    summary: "Builds a payment receipt PDF from the same line items.",
    timeout: 60,
    maxTimeout: 270,
    fields: [
      ...billingFields,
      { name: "paid_at", type: "date", required: true },
      { name: "payment_method", type: "string", required: true },
    ],
    sample: {
      ...billingSample,
      number: "RCT-0042",
      paid_at: "2026-12-23",
      payment_method: "Mobile money",
    },
  },
  {
    name: "generate_excel_report",
    worker: "documents",
    summary: "Builds a formatted workbook with totals rows and charts.",
    timeout: 60,
    maxTimeout: 270,
    fields: [
      { name: "sheets", type: "sheet[]", required: true, note: "Up to 10" },
      { name: "title", type: "string" },
    ],
    sample: {
      sheets: [
        {
          name: "Sales",
          columns: ["Month", "Revenue"],
          rows: [
            ["Oct", 18200],
            ["Nov", 21450],
            ["Dec", 26900],
          ],
          totals: ["Revenue"],
          chart: {
            type: "bar",
            category_column: "Month",
            value_columns: ["Revenue"],
          },
        },
      ],
    },
  },
  {
    name: "generate_csv_report",
    worker: "documents",
    summary: "Writes rows to CSV and escapes cells that would run as formulas.",
    timeout: 30,
    maxTimeout: 270,
    fields: [
      { name: "columns", type: "string[]", required: true },
      { name: "rows", type: "array[]", required: true, note: "Up to 5,000" },
      { name: "delimiter", type: ", | ; | tab" },
      { name: "escape_formulas", type: "boolean", note: "On by default" },
    ],
    sample: {
      columns: ["order", "total"],
      rows: [
        ["A-1001", 240],
        ["A-1002", 95.5],
      ],
    },
  },
  {
    name: "generate_word_document",
    worker: "documents",
    summary: "Builds a .docx from blocks, or fills a template you uploaded.",
    timeout: 60,
    maxTimeout: 270,
    file: { field: "template_key", accept: ".docx" },
    fields: [
      { name: "blocks", type: "block[]", note: "Use this or template_key" },
      {
        name: "template_key",
        type: "file",
        note: ".docx with {{placeholders}}",
      },
      { name: "fields", type: "object", note: "Values for the template" },
      { name: "title", type: "string" },
      { name: "author", type: "string" },
    ],
    sample: {
      title: "Site visit notes",
      blocks: [
        { type: "heading", text: "Findings" },
        { type: "paragraph", text: "The loading bay door needs a new seal." },
      ],
    },
  },
  {
    name: "generate_offer_letter",
    worker: "documents",
    summary: "Fills the built-in offer letter, or your own template.",
    timeout: 60,
    maxTimeout: 270,
    file: { field: "template_key", accept: ".docx" },
    fields: [
      { name: "company_name", type: "string", required: true },
      { name: "candidate_name", type: "string", required: true },
      { name: "job_title", type: "string", required: true },
      { name: "start_date", type: "date", required: true },
      {
        name: "salary",
        type: "object",
        required: true,
        note: "amount, currency, period",
      },
      { name: "signatory_name", type: "string", required: true },
      { name: "signatory_title", type: "string", required: true },
      { name: "company_address", type: "string" },
      { name: "candidate_address", type: "string" },
      { name: "department", type: "string" },
      {
        name: "employment_type",
        type: "full-time | part-time | fixed-term | contract",
      },
      { name: "work_location", type: "string" },
      { name: "reporting_to", type: "string" },
      { name: "benefits", type: "string[]" },
      { name: "offer_expires_on", type: "date" },
      { name: "template_key", type: "file", note: "Your own .docx" },
      { name: "letter_date", type: "date", note: "Today when omitted" },
      {
        name: "extra_fields",
        type: "object",
        note: "More values for your template",
      },
    ],
    sample: {
      company_name: "Harbour Print Co.",
      candidate_name: "Ama Boateng",
      job_title: "Production Manager",
      start_date: "2027-02-01",
      salary: { amount: 96000, currency: "GHS", period: "year" },
      signatory_name: "Kofi Asante",
      signatory_title: "Managing Director",
      benefits: ["Private health cover"],
    },
  },
  {
    name: "generate_employment_contract",
    worker: "documents",
    summary: "Fills a sample contract. Have a lawyer review it before use.",
    timeout: 60,
    maxTimeout: 270,
    file: { field: "template_key", accept: ".docx" },
    fields: [
      { name: "employer_name", type: "string", required: true },
      { name: "employee_name", type: "string", required: true },
      { name: "job_title", type: "string", required: true },
      { name: "start_date", type: "date", required: true },
      { name: "work_location", type: "string", required: true },
      { name: "hours_per_week", type: "number", required: true },
      {
        name: "salary",
        type: "object",
        required: true,
        note: "amount, currency, period",
      },
      { name: "annual_leave_days", type: "integer", required: true },
      { name: "notice_period", type: "string", required: true },
      { name: "signatory_name", type: "string", required: true },
      { name: "signatory_title", type: "string", required: true },
      { name: "employer_address", type: "string" },
      { name: "employee_address", type: "string" },
      { name: "duties", type: "string[]", note: "Up to 30" },
      {
        name: "employment_type",
        type: "full-time | part-time | fixed-term | contract",
      },
      { name: "end_date", type: "date", note: "Required for fixed-term" },
      { name: "probation_months", type: "0–12" },
      { name: "pay_frequency", type: "weekly | fortnightly | monthly" },
      {
        name: "governing_law",
        type: "string",
        note: "Such as the laws of Ghana",
      },
      { name: "template_key", type: "file", note: "Your own .docx" },
      { name: "letter_date", type: "date", note: "Today when omitted" },
      {
        name: "extra_fields",
        type: "object",
        note: "More values for your template",
      },
    ],
    sample: {
      employer_name: "Harbour Print Co.",
      employee_name: "Ama Boateng",
      job_title: "Production Manager",
      start_date: "2027-02-01",
      work_location: "Accra",
      hours_per_week: 40,
      salary: { amount: 96000, currency: "GHS", period: "year" },
      annual_leave_days: 21,
      notice_period: "one month",
      signatory_name: "Kofi Asante",
      signatory_title: "Managing Director",
    },
  },
  {
    name: "resize_image",
    worker: "images",
    summary: "Fits an image inside a box, or crops it to fill one exactly.",
    timeout: 60,
    maxTimeout: 100,
    file: IMAGE,
    fields: [
      inputKey,
      { name: "width", type: "1–10000", note: "Width, height or both" },
      { name: "height", type: "1–10000" },
      { name: "mode", type: "fit | fill", note: "fill needs both sides" },
      { name: "allow_upscale", type: "boolean" },
      { name: "format", type: "jpeg | png | webp" },
      ...imageOptions,
    ],
    sample: { input_key: FILE_PLACEHOLDER, width: 1200, mode: "fit" },
  },
  {
    name: "compress_image",
    worker: "images",
    summary: "Re-encodes an image at a lower quality and reports the saving.",
    timeout: 60,
    maxTimeout: 100,
    file: IMAGE,
    fields: [
      inputKey,
      {
        name: "max_dimension",
        type: "1–10000",
        note: "Shrink longest side first",
      },
      { name: "format", type: "jpeg | png | webp" },
      ...imageOptions,
    ],
    sample: { input_key: FILE_PLACEHOLDER, quality: 70 },
  },
  {
    name: "convert_image",
    worker: "images",
    summary: "Converts between JPEG, PNG and WebP.",
    timeout: 60,
    maxTimeout: 100,
    file: IMAGE,
    fields: [
      inputKey,
      { name: "format", type: "jpeg | png | webp", required: true },
      ...imageOptions,
    ],
    sample: { input_key: FILE_PLACEHOLDER, format: "webp" },
  },
  {
    name: "generate_thumbnail",
    worker: "images",
    summary: "Makes thumbnails at up to eight sizes in one job.",
    timeout: 60,
    maxTimeout: 100,
    file: IMAGE,
    fields: [
      inputKey,
      { name: "sizes", type: "integer[]", note: "16 to 2048 pixels" },
      { name: "square", type: "boolean", note: "Centre crop" },
      { name: "format", type: "jpeg | png | webp", note: "Default webp" },
      ...imageOptions,
    ],
    sample: {
      input_key: FILE_PLACEHOLDER,
      sizes: [128, 256, 512],
      square: true,
    },
  },
  {
    name: "send_email",
    worker: "email",
    summary: "Sends one email with {{placeholders}} filled in.",
    timeout: 30,
    maxTimeout: 60,
    fields: [
      { name: "to", type: "email", required: true },
      { name: "subject", type: "string", required: true },
      { name: "text", type: "string", required: true },
      { name: "name", type: "string", note: "Available as {{name}}" },
      { name: "html", type: "string" },
      { name: "reply_to", type: "email" },
      { name: "fields", type: "object", note: "Values for other placeholders" },
    ],
    sample: {
      to: "ama@example.com",
      name: "Ama",
      subject: "Your order is on its way",
      text: "Hi {{name}}, order {{order}} left our warehouse today.",
      fields: { order: "A-1001" },
    },
  },
  {
    name: "send_bulk_email",
    worker: "email",
    summary:
      "Personalised email to up to 1,000 people, with per-recipient status.",
    timeout: 240,
    maxTimeout: 270,
    fields: [
      {
        name: "recipients",
        type: "recipient[]",
        required: true,
        note: "email, name, fields",
      },
      { name: "subject", type: "string", required: true },
      { name: "text", type: "string", required: true },
      { name: "html", type: "string" },
      { name: "reply_to", type: "email" },
    ],
    sample: {
      subject: "We're closed on Friday",
      text: "Hi {{name}}, orders placed on Friday ship on Monday.",
      recipients: [
        { email: "ama@example.com", name: "Ama" },
        { email: "kofi@example.com", name: "Kofi" },
      ],
    },
  },
]

export const findJobType = (name: string) =>
  CATALOG.find((type) => type.name === name)
