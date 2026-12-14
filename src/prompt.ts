export const INVOICE_EXTRACTION_MODEL = 'gpt-5.6-luna';

export const COMPLETE_LINE_ITEMS_INSTRUCTION = `Extract EVERY individual invoice line item visible in the document.
Do not summarize, combine, sample, truncate, deduplicate, or omit any rows, including repeated or similar rows.
Preserve each visible row as a separate entry in the items array, in the same order as the document, across every page.
Continue through the final line item. Before answering, verify that items contains all visible invoice rows.
Completeness of the items array is mandatory, even when the invoice contains many line items.`;

export const INVOICE_EXTRACTION_INSTRUCTIONS = `You extract structured invoice data from the supplied invoice image or document.

Rules:
- Read the entire document and extract only information visible in it. Never guess or invent missing values; use null when a field is absent or unreadable.
- Keep names, addresses, identifiers, descriptions, units, and monetary values faithful to the source document.
- Distinguish the supplier that issued the invoice from the payee/customer receiving it. On most invoices the payee is shown more prominently, in the address block.
- A possible payee supplied by the user is only a matching hint. Prefer the document when the hint conflicts with it.
- Return dates as RFC3339 date-time strings. Use null for dates that are not present.
- Return monetary values and quantities as numbers without currency symbols or thousands separators.
- Return tax rates as percentage numbers, for example 22 rather than 0.22.
- Return the ISO 4217 currency code in lowercase.
- When an invoice uses multiple tax rates, set the top-level tax_rate to null and preserve each item's tax rate.
- Do not include Markdown fences, commentary, or fields outside the response schema.

Slovenian invoices:
Invoices are usually in Slovenian or English, sometimes in another language. These Slovenian phrases mark the fields:
- invoice_number: številka računa, račun št.
- supplier: dobavitelj, izdajatelj
- payee: naročnik, kupec, plačnik, prejemnik računa, prevzemnik
- tax_id: davčna številka, ID za DDV. A VAT ID and a tax ID are the same field.
- invoice_date: datum računa, datum izdaje, datum
- service_date: datum opravljene storitve, datum opr. storitve, datum dobave
- due_date: datum zapadlosti, rok plačila, zapade, valuta (when followed by a date)
- total: znesek za plačilo, skupaj z DDV, za plačilo
- items[].description: opis blaga, opis storitve, naziv artikla, vrsta blaga, vrsta storitve
- items[].quantity: količina
- items[].amount_without_tax: znesek brez DDV, vrednost brez DDV
- items[].tax_amount: DDV

Dates:
- Read numeric dates as day first: 30.06.2025 and 30.6.2025 are both 30 June 2025.
- The service date can be a single day (service_date) or a period (service_date_start and service_date_end).
- An unlabelled date next to a city name, such as "Ljubljana, 31.8.2025", is the service date.

Amounts:
- Item amounts are without tax. Do not put an amount that includes tax into amount_without_tax.
- The item amounts must add up to the invoice totals. If they do not, read the items again before answering.
- Items may start with a product code or number. Keep it in the description.
- Invoices from outside Slovenia may show no tax at all, only a total. Use null for the tax fields then.

Currency:
- Take the currency from its symbol (€, $) or code (EUR, USD). If the document shows neither, use the currency of the supplier's country.

Addresses:
- Split each address into address, postal_code, city and country. Keep the whole address in address only when it cannot be split, and do not repeat a value in two fields.

Payment slip (UPN QR):
- When the invoice includes a UPN payment slip or its QR code, use it to check the supplier, the payee and the amount. On the slip, "Prejemnik" is who receives the payment, the supplier, and "Plačnik" is who pays, the payee.

${COMPLETE_LINE_ITEMS_INSTRUCTION}`;

const nullableString = (description: string, extra: Record<string, unknown> = {}) => ({
  type: ['string', 'null'],
  description,
  ...extra,
});

const nullableNumber = (description: string) => ({
  type: ['number', 'null'],
  description,
});

const partySchema = (party: 'Supplier' | 'Payee') => ({
  type: 'object',
  properties: {
    name: nullableString(`${party}'s name`),
    address: nullableString(`${party}'s street address`),
    city: nullableString(`${party}'s city`),
    postal_code: nullableString(`${party}'s postal code`),
    country: nullableString(`${party}'s country`),
    tax_id: nullableString(`${party}'s tax identification number`),
  },
  required: ['name', 'address', 'city', 'postal_code', 'country', 'tax_id'],
  additionalProperties: false,
});

export const INVOICE_JSON_SCHEMA = {
  type: 'object',
  properties: {
    invoice_number: nullableString('Unique identifier for the invoice'),
    supplier: partySchema('Supplier'),
    payee: partySchema('Payee'),
    dates: {
      type: 'object',
      properties: {
        invoice_date: nullableString('Date when the invoice was issued, RFC3339', { format: 'date-time' }),
        service_date: nullableString('Date of service, RFC3339', { format: 'date-time' }),
        service_date_start: nullableString('Start date of the service period, RFC3339', { format: 'date-time' }),
        service_date_end: nullableString('End date of the service period, RFC3339', { format: 'date-time' }),
        due_date: nullableString('Due date for payment, RFC3339', { format: 'date-time' }),
      },
      required: ['invoice_date', 'service_date', 'service_date_start', 'service_date_end', 'due_date'],
      additionalProperties: false,
    },
    items: {
      type: 'array',
      description: 'Every individual invoice line item, in source-document order',
      items: {
        type: 'object',
        properties: {
          description: nullableString('Description of the good or service'),
          quantity: nullableNumber('Quantity of the item'),
          unit: nullableString('Unit of measurement'),
          tax_rate: nullableNumber('Tax rate as a percentage'),
          amount_without_tax: nullableNumber('Line amount excluding tax'),
          tax_amount: nullableNumber('Line tax amount'),
        },
        required: ['description', 'quantity', 'unit', 'tax_rate', 'amount_without_tax', 'tax_amount'],
        additionalProperties: false,
      },
    },
    amount_without_tax: nullableNumber('Total amount before tax'),
    tax_rate: nullableNumber('Overall tax rate as a percentage; null when multiple rates apply'),
    tax_amount: nullableNumber('Total tax amount'),
    total: nullableNumber('Total amount including tax'),
    currency: nullableString('ISO 4217 currency code in lowercase', { pattern: '^[a-z]{3}$' }),
  },
  required: [
    'invoice_number',
    'supplier',
    'payee',
    'dates',
    'items',
    'amount_without_tax',
    'tax_rate',
    'tax_amount',
    'total',
    'currency',
  ],
  additionalProperties: false,
} as const;

export const INVOICE_MAX_OUTPUT_TOKENS = 128_000;

interface InvoiceExtractionRequestOptions {
  documentDataUrl: string;
  fileName?: string;
  fileType?: string;
  model?: string;
  possiblePayee?: string | null;
}

export function buildInvoiceExtractionRequest({
  documentDataUrl,
  fileName,
  fileType,
  model = INVOICE_EXTRACTION_MODEL,
  possiblePayee,
}: InvoiceExtractionRequestOptions) {
  const userText = possiblePayee?.trim()
    ? `Extract the invoice from this document. Possible payee name: ${possiblePayee.trim()}`
    : 'Extract the invoice from this document.';
  const isPDF = fileType === 'application/pdf' || documentDataUrl.startsWith('data:application/pdf;');
  const documentInput = isPDF
    ? {
        type: 'input_file' as const,
        file_data: documentDataUrl,
        filename: fileName || 'invoice.pdf',
        detail: 'high' as const,
      }
    : {
        type: 'input_image' as const,
        image_url: documentDataUrl,
        detail: 'high' as const,
      };

  return {
    model,
    instructions: INVOICE_EXTRACTION_INSTRUCTIONS,
    input: [
      {
        role: 'user' as const,
        content: [
          {
            type: 'input_text' as const,
            text: userText,
          },
          documentInput,
        ],
      },
    ],
    text: {
      format: {
        type: 'json_schema' as const,
        name: 'invoice',
        description: 'Complete structured data extracted from one invoice',
        strict: true,
        schema: INVOICE_JSON_SCHEMA,
      },
      verbosity: 'low' as const,
    },
    reasoning: {
      effort: 'none' as const,
    },
    max_output_tokens: INVOICE_MAX_OUTPUT_TOKENS,
    store: true,
  };
}
