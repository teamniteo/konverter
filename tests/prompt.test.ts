import { describe, expect, it } from 'vitest';
import {
  buildInvoiceExtractionRequest,
  INVOICE_EXTRACTION_MODEL,
  INVOICE_JSON_SCHEMA,
} from '../src/prompt';

describe('inline invoice extraction prompt', () => {
  it('builds an inline Responses API request without a stored prompt reference', () => {
    const request = buildInvoiceExtractionRequest({
      documentDataUrl: 'data:image/png;base64,aW52b2ljZQ==',
      fileName: 'invoice.png',
      fileType: 'image/png',
      possiblePayee: 'Example Buyer',
    });

    expect(request.model).toBe(INVOICE_EXTRACTION_MODEL);
    expect(request).not.toHaveProperty('prompt');
    expect(request.instructions).toContain('Extract EVERY individual invoice line item');
    expect(request.input[0].content).toEqual([
      {
        type: 'input_text',
        text: 'Extract the invoice from this document. Possible payee name: Example Buyer',
      },
      {
        type: 'input_image',
        image_url: 'data:image/png;base64,aW52b2ljZQ==',
        detail: 'high',
      },
    ]);
    expect(request.text).toMatchObject({
      format: {
        type: 'json_schema',
        name: 'invoice',
        strict: true,
      },
      verbosity: 'low',
    });
  });

  it('sends an original PDF as a file input', () => {
    const request = buildInvoiceExtractionRequest({
      documentDataUrl: 'data:application/pdf;base64,aW52b2ljZQ==',
      fileName: 'invoice.pdf',
      fileType: 'application/pdf',
    });

    expect(request.input[0].content[1]).toEqual({
      type: 'input_file',
      file_data: 'data:application/pdf;base64,aW52b2ljZQ==',
      filename: 'invoice.pdf',
      detail: 'high',
    });
  });

  it('requires every line-item field while allowing unreadable values to remain null', () => {
    const itemSchema = INVOICE_JSON_SCHEMA.properties.items.items;

    expect(itemSchema.required).toEqual([
      'description',
      'quantity',
      'unit',
      'tax_rate',
      'amount_without_tax',
      'tax_amount',
    ]);
    expect(itemSchema.additionalProperties).toBe(false);
    expect(itemSchema.properties.description.type).toEqual(['string', 'null']);
    expect(itemSchema.properties.quantity.type).toEqual(['number', 'null']);
  });
});
