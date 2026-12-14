interface InvoiceJSON {
  invoice_number: string | null;
  supplier: {
    name: string | null;
    address?: string | null;
    city?: string | null;
    postal_code?: string | null;
    country?: string | null;
    tax_id?: string | null;
  } | null;
  payee: {
    name: string | null;
    address?: string | null;
    city?: string | null;
    postal_code?: string | null;
    country?: string | null;
    tax_id?: string | null;
  } | null;
  dates: {
    invoice_date: string | null;
    service_date?: string | null;
    service_date_start?: string | null;
    service_date_end?: string | null;
    due_date: string | null;
    received_date?: string | null;
  } | null;
  items: Array<{
    description: string | null;
    quantity: number | null;
    unit?: string | null;
    tax_rate: number | null;
    amount_without_tax: number | null;
    tax_amount: number | null;
  }> | null;
  amount_without_tax: number | null;
  tax_rate: number | null;
  tax_amount: number | null;
  total: number | null;
  currency?: string | null;
}

function escapeXML(str: string | null | undefined): string {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
    .replace(/\//g, '&#47;');
}

function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return new Date().toISOString().split('T')[0];

  // First, handle RFC3339/ISO 8601 datetime format (YYYY-MM-DDTHH:MM:SS or variations)
  // This includes formats like 2025-09-12T08:38:28, 2025-09-12T08:38:28Z, 2025-09-12T08:38:28+00:00
  if (/^\d{4}-\d{2}-\d{2}T/.test(dateStr)) {
    // Extract just the date part before the 'T'
    return dateStr.split('T')[0];
  }

  // Already in YYYY-MM-DD format
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return dateStr;
  }

  // Handle DD.MM.YY format (two-digit year)
  if (/^\d{1,2}\.\d{1,2}\.\d{2}$/.test(dateStr)) {
    const [day, month, yearShort] = dateStr.split('.');
    // Convert two-digit year to four-digit year
    // Years 00-49 become 2000-2049, years 50-99 become 1950-1999
    const yearNum = parseInt(yearShort, 10);
    const year = yearNum <= 49 ? 2000 + yearNum : 1900 + yearNum;
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  }

  // Handle DD.MM.YYYY format
  if (/^\d{2}\.\d{2}\.\d{4}$/.test(dateStr)) {
    const [day, month, year] = dateStr.split('.');
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  }

  // Handle D.M.YYYY format (single digit day/month)
  if (/^\d{1,2}\.\d{1,2}\.\d{4}$/.test(dateStr)) {
    const [day, month, year] = dateStr.split('.');
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  }

  // Handle DD/MM/YY format (two-digit year)
  if (/^\d{1,2}\/\d{1,2}\/\d{2}$/.test(dateStr)) {
    const [day, month, yearShort] = dateStr.split('/');
    // Convert two-digit year to four-digit year
    const yearNum = parseInt(yearShort, 10);
    const year = yearNum <= 49 ? 2000 + yearNum : 1900 + yearNum;
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  }

  // Handle DD/MM/YYYY format
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateStr)) {
    const [day, month, year] = dateStr.split('/');
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  }

  try {
    const date = new Date(dateStr);
    if (!Number.isNaN(date.getTime())) {
      return date.toISOString().split('T')[0];
    }
  } catch {
    // Fall through to return current date
  }

  return new Date().toISOString().split('T')[0];
}

function getCurrencyCode(currency: string | null | undefined): string {
  if (!currency) return 'EUR';

  const upperCurrency = currency.toUpperCase().trim();

  // First priority: Check if it's already a valid 3-letter ISO currency code
  if (/^[A-Z]{3}$/.test(upperCurrency)) {
    // Common ISO 4217 currency codes
    const validCurrencies = [
      'EUR',
      'USD',
      'GBP',
      'CHF',
      'JPY',
      'CNY',
      'CAD',
      'AUD',
      'NZD',
      'SEK',
      'NOK',
      'DKK',
      'PLN',
      'CZK',
      'HUF',
      'RON',
      'BGN',
      'HRK',
      'RSD',
      'TRY',
      'INR',
      'BRL',
      'MXN',
      'ZAR',
      'KRW',
      'SGD',
      'HKD',
      'THB',
      'MYR',
      'IDR',
      'PHP',
      'AED',
      'SAR',
      'ILS',
      'RUB',
    ];
    if (validCurrencies.includes(upperCurrency)) {
      return upperCurrency;
    }
  }

  // Second priority: Map currency symbols to codes
  const symbolMap: Record<string, string> = {
    '€': 'EUR',
    $: 'USD',
    '£': 'GBP',
    '¥': 'JPY',
    '₹': 'INR',
    '₽': 'RUB',
    Fr: 'CHF',
    kr: 'SEK',
  };

  if (symbolMap[currency]) {
    return symbolMap[currency];
  }

  // Default fallback
  return 'EUR';
}

function extractVATId(vatId: string | null | undefined): string {
  if (!vatId) return '';
  // Remove common prefixes and clean up
  return vatId
    .replace(/^(SI|AT|DE|IT|HR|HU|CZ|SK|PL|FR|ES|NL|BE|LU|DK|SE|FI|PT|GR|IE|EE|LV|LT|MT|CY|BG|RO)/i, '')
    .trim();
}

function countryNameToCode(country: string | null | undefined): string | null {
  if (!country) return null;

  const countryUpper = country.toUpperCase().trim();
  const countryMap: Record<string, string> = {
    SLOVENIA: 'SI',
    SLOVENIJA: 'SI',
    AUSTRIA: 'AT',
    ÖSTERREICH: 'AT',
    GERMANY: 'DE',
    DEUTSCHLAND: 'DE',
    ITALY: 'IT',
    ITALIA: 'IT',
    CROATIA: 'HR',
    HRVATSKA: 'HR',
    HUNGARY: 'HU',
    MAGYARORSZÁG: 'HU',
    'CZECH REPUBLIC': 'CZ',
    CZECHIA: 'CZ',
    'ČESKÁ REPUBLIKA': 'CZ',
    SLOVAKIA: 'SK',
    SLOVENSKO: 'SK',
    POLAND: 'PL',
    POLSKA: 'PL',
    FRANCE: 'FR',
    SPAIN: 'ES',
    ESPAÑA: 'ES',
    NETHERLANDS: 'NL',
    NEDERLAND: 'NL',
    BELGIUM: 'BE',
    BELGIË: 'BE',
    BELGIQUE: 'BE',
    LUXEMBOURG: 'LU',
    DENMARK: 'DK',
    DANMARK: 'DK',
    SWEDEN: 'SE',
    SVERIGE: 'SE',
    FINLAND: 'FI',
    SUOMI: 'FI',
    PORTUGAL: 'PT',
    GREECE: 'GR',
    ΕΛΛΆΔΑ: 'GR',
    IRELAND: 'IE',
    ESTONIA: 'EE',
    EESTI: 'EE',
    LATVIA: 'LV',
    LATVIJA: 'LV',
    LITHUANIA: 'LT',
    LIETUVA: 'LT',
    MALTA: 'MT',
    CYPRUS: 'CY',
    ΚΎΠΡΟΣ: 'CY',
    BULGARIA: 'BG',
    БЪЛГАРИЯ: 'BG',
    ROMANIA: 'RO',
    ROMÂNIA: 'RO',
    'UNITED STATES': 'US',
    'UNITED STATES OF AMERICA': 'US',
    USA: 'US',
    'UNITED KINGDOM': 'GB',
    UK: 'GB',
    'GREAT BRITAIN': 'GB',
    CANADA: 'CA',
    AUSTRALIA: 'AU',
    'NEW ZEALAND': 'NZ',
    JAPAN: 'JP',
    CHINA: 'CN',
    INDIA: 'IN',
    BRAZIL: 'BR',
    MEXICO: 'MX',
    SWITZERLAND: 'CH',
    SCHWEIZ: 'CH',
    SUISSE: 'CH',
    SVIZZERA: 'CH',
    NORWAY: 'NO',
    NORGE: 'NO',
  };

  // Check if it's already a country code
  if (countryUpper.length === 2 && /^[A-Z]{2}$/.test(countryUpper)) {
    return countryUpper;
  }

  return countryMap[countryUpper] || null;
}

function extractCountryCode(vatId: string | null | undefined, address: string | null | undefined): string {
  if (vatId) {
    const match = vatId.match(/^(SI|AT|DE|IT|HR|HU|CZ|SK|PL|FR|ES|NL|BE|LU|DK|SE|FI|PT|GR|IE|EE|LV|LT|MT|CY|BG|RO)/i);
    if (match) return match[1].toUpperCase();
  }

  // Try to extract from address (very basic)
  if (address) {
    const addressUpper = address.toUpperCase();
    if (addressUpper.includes('SLOVENIA') || addressUpper.includes('SLOVENIJA')) return 'SI';
    if (addressUpper.includes('AUSTRIA')) return 'AT';
    if (addressUpper.includes('GERMANY') || addressUpper.includes('DEUTSCHLAND')) return 'DE';
    if (addressUpper.includes('ITALY') || addressUpper.includes('ITALIA')) return 'IT';
    if (addressUpper.includes('CROATIA') || addressUpper.includes('HRVATSKA')) return 'HR';
    // Add more as needed
  }

  return 'SI'; // Default to Slovenia
}

function extractPostalCode(address: string | null | undefined): string {
  if (!address) return '';
  // Try to find a postal code pattern (4-5 digits)
  const match = address.match(/\b\d{4,5}\b/);
  return match ? match[0] : '';
}

function extractCity(address: string | null | undefined, postalCode: string): string {
  if (!address) return '';

  // If we found a postal code, try to get the city after it
  if (postalCode) {
    const parts = address.split(postalCode);
    if (parts.length > 1) {
      const cityPart = parts[1].trim();
      // Take the first part after postal code (before any comma or newline)
      const city = cityPart.split(/[,\n]/)[0].trim();
      if (city) return city;
    }
  }

  // Fallback: try to extract from address lines
  const lines = address.split(/[\n,]/);
  if (lines.length > 1) {
    // Often city is in the second line
    return lines[1].trim();
  }

  return '';
}

function extractStreetAddress(address: string | null | undefined, city: string, postalCode: string): string {
  if (!address) return '';

  // Remove city and postal code from address to get street
  let street = address;
  if (city) street = street.replace(city, '');
  if (postalCode) street = street.replace(postalCode, '');

  // Clean up and take first line
  street = street.trim();
  const lines = street.split(/[\n,]/);
  return lines[0].trim();
}

export function convertJSONToESLOGXML(jsonData: InvoiceJSON | string): string {
  // Parse JSON if it's a string
  let invoice: InvoiceJSON;
  if (typeof jsonData === 'string') {
    try {
      invoice = JSON.parse(jsonData);
    } catch (error) {
      console.error('Failed to parse JSON:', error);
      throw new Error('Invalid JSON data provided');
    }
  } else {
    invoice = jsonData;
  }

  // Extract and format data
  const invoiceNumber = invoice.invoice_number || `INV-${Date.now()}`;
  const invoiceDate = formatDate(invoice.dates?.invoice_date);
  const serviceDate = invoice.dates?.service_date ? formatDate(invoice.dates.service_date) : invoiceDate;
  const dueDate = formatDate(invoice.dates?.due_date || invoice.dates?.invoice_date);
  const receivedDate = formatDate(invoice.dates?.received_date) || new Date().toISOString().split('T')[0];
  const currency = getCurrencyCode(invoice.currency);

  // Supplier (Seller) details
  const supplierVatId = extractVATId(invoice.supplier?.tax_id);
  const supplierCountry =
    countryNameToCode(invoice.supplier?.country) ||
    extractCountryCode(invoice.supplier?.tax_id, invoice.supplier?.address);
  const supplierPostalCode = invoice.supplier?.postal_code || extractPostalCode(invoice.supplier?.address);
  const supplierCity = invoice.supplier?.city || extractCity(invoice.supplier?.address, supplierPostalCode);
  const supplierStreet = extractStreetAddress(invoice.supplier?.address, supplierCity, supplierPostalCode);

  // Payee (Buyer) details
  const payeeVatId = extractVATId(invoice.payee?.tax_id);
  const payeeCountry =
    countryNameToCode(invoice.payee?.country) || extractCountryCode(invoice.payee?.tax_id, invoice.payee?.address);
  const payeePostalCode = invoice.payee?.postal_code || extractPostalCode(invoice.payee?.address);
  const payeeCity = invoice.payee?.city || extractCity(invoice.payee?.address, payeePostalCode);
  const payeeStreet = extractStreetAddress(invoice.payee?.address, payeeCity, payeePostalCode);

  // Calculate totals
  const subtotal = invoice.amount_without_tax || 0;
  const taxAmount = invoice.tax_amount || 0;
  const total = invoice.total || subtotal + taxAmount;
  const taxRate = invoice.tax_rate || 0;

  // Determine tax category based on rate
  let taxCategory = 'S'; // Standard rate
  if (taxRate === 0) {
    taxCategory = 'E'; // Exempt
  } else if (taxRate < 10) {
    taxCategory = 'AA'; // Lower rate
  }

  // Build the XML
  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<Invoice xmlns="urn:eslog:2.00" xmlns:ds="http://www.w3.org/2000/09/xmldsig#" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="urn:eslog:2.00 eSLOG20_INVOIC_v200.xsd">
 <M_INVOIC Id="data">
  <S_UNH>
   <D_0062>${escapeXML(invoiceNumber)}</D_0062>
   <C_S009>
    <D_0065>INVOIC</D_0065>
    <D_0052>D</D_0052>
    <D_0054>01B</D_0054>
    <D_0051>UN</D_0051>
   </C_S009>
  </S_UNH>
  <S_BGM>
   <C_C002>
    <!-- BT-3 Invoice type code -->
    <D_1001>380</D_1001>
   </C_C002>
   <C_C106>
    <!-- BT-1 Invoice number -->
    <D_1004>${escapeXML(invoiceNumber)}</D_1004>
   </C_C106>
  </S_BGM>
  <S_DTM>
   <C_C507>
    <D_2005>137</D_2005>
    <!-- BT-2 Invoice issue date -->
    <D_2380>${invoiceDate}</D_2380>
   </C_C507>
  </S_DTM>
  <S_DTM>
   <C_C507>
    <D_2005>131</D_2005>
    <!-- Tax point date -->
    <D_2380>${serviceDate}</D_2380>
   </C_C507>
  </S_DTM>
  <S_DTM>
   <C_C507>
    <D_2005>3</D_2005>
    <!-- Invoice date -->
    <D_2380>${invoiceDate}</D_2380>
   </C_C507>
  </S_DTM>`;

  // Add service/invoice period if available
  if (invoice.dates?.service_date_start) {
    xml += `
  <S_DTM>
   <C_C507>
    <D_2005>167</D_2005>
    <!-- Invoice period start -->
    <D_2380>${formatDate(invoice.dates.service_date_start)}</D_2380>
   </C_C507>
  </S_DTM>`;
  }

  if (invoice.dates?.service_date_end) {
    xml += `
  <S_DTM>
   <C_C507>
    <D_2005>168</D_2005>
    <!-- Invoice period end -->
    <D_2380>${formatDate(invoice.dates.service_date_end)}</D_2380>
   </C_C507>
  </S_DTM>`;
  }

  // Add received date (always required, use today's date if not provided)
  xml += `
  <S_DTM>
   <C_C507>
    <D_2005>50</D_2005>
    <!-- Date received -->
    <D_2380>${receivedDate}</D_2380>
   </C_C507>
  </S_DTM>`;

  // Add free text fields (removed terms field in new structure)

  // Add document type
  xml += `
  <S_FTX>
   <D_4451>DOC</D_4451>
   <C_C108>
    <D_4440>urn:cen.eu:en16931:2017</D_4440>
   </C_C108>
  </S_FTX>`;

  // Add references
  xml += `
  <G_SG1>
   <S_RFF>
    <C_C506>
     <D_1153>PQ</D_1153>
     <!-- Invoice reference -->
     <D_1154>${escapeXML(invoiceNumber)}</D_1154>
    </C_C506>
   </S_RFF>
  </G_SG1>`;

  // Buyer (BY) information - using payee
  if (invoice.payee) {
    xml += `
  <G_SG2>
   <S_NAD>
    <D_3035>BY</D_3035>`;

    if (payeeVatId) {
      xml += `
    <C_C082>
     <D_3039>${escapeXML(payeeVatId)}</D_3039>
     <D_1131>0088</D_1131>
    </C_C082>`;
    }

    xml += `
    <C_C080>
     <D_3036>${escapeXML(invoice.payee.name)}</D_3036>
    </C_C080>`;

    if (payeeStreet) {
      xml += `
    <C_C059>
     <D_3042>${escapeXML(payeeStreet)}</D_3042>
    </C_C059>`;
    }

    if (payeeCity) {
      xml += `
    <D_3164>${escapeXML(payeeCity)}</D_3164>`;
    }

    if (payeePostalCode) {
      xml += `
    <D_3251>${escapeXML(payeePostalCode)}</D_3251>`;
    }

    xml += `
    <D_3207>${payeeCountry}</D_3207>
   </S_NAD>`;

    if (invoice.payee.tax_id) {
      xml += `
   <G_SG3>
    <S_RFF>
     <C_C506>
      <D_1153>VA</D_1153>
      <D_1154>${escapeXML(invoice.payee.tax_id)}</D_1154>
     </C_C506>
    </S_RFF>
   </G_SG3>`;
    }

    xml += `
  </G_SG2>`;
  }

  // Seller (SE) information - using supplier
  if (invoice.supplier) {
    xml += `
  <G_SG2>
   <S_NAD>
    <D_3035>SE</D_3035>`;

    if (supplierVatId) {
      xml += `
    <C_C082>
     <D_3039>${escapeXML(supplierVatId)}</D_3039>
     <D_1131>0088</D_1131>
    </C_C082>`;
    }

    xml += `
    <C_C080>
     <D_3036>${escapeXML(invoice.supplier.name)}</D_3036>
    </C_C080>`;

    if (supplierStreet) {
      xml += `
    <C_C059>
     <D_3042>${escapeXML(supplierStreet)}</D_3042>
    </C_C059>`;
    }

    if (supplierCity) {
      xml += `
    <D_3164>${escapeXML(supplierCity)}</D_3164>`;
    }

    if (supplierPostalCode) {
      xml += `
    <D_3251>${escapeXML(supplierPostalCode)}</D_3251>`;
    }

    xml += `
    <D_3207>${supplierCountry}</D_3207>
   </S_NAD>`;

    if (invoice.supplier.tax_id) {
      xml += `
   <G_SG3>
    <S_RFF>
     <C_C506>
      <D_1153>VA</D_1153>
      <D_1154>${escapeXML(invoice.supplier.tax_id)}</D_1154>
     </C_C506>
    </S_RFF>
   </G_SG3>`;
    }

    xml += `
  </G_SG2>`;
  }

  // Currency
  xml += `
  <G_SG7>
   <S_CUX>
    <C_C504>
     <D_6347>2</D_6347>
     <D_6345>${currency}</D_6345>
    </C_C504>
   </S_CUX>
  </G_SG7>`;

  // Payment terms
  xml += `
  <G_SG8>
   <S_PAT>
    <D_4279>1</D_4279>
   </S_PAT>
   <S_DTM>
    <C_C507>
     <D_2005>13</D_2005>
     <D_2380>${dueDate}</D_2380>
    </C_C507>
   </S_DTM>
   <S_PAI>
    <C_C534>
     <D_4461>30</D_4461>
    </C_C534>
   </S_PAI>
  </G_SG8>`;

  // Line items
  if (invoice.items && invoice.items.length > 0) {
    invoice.items.forEach((item, index) => {
      const lineNumber = index + 1;
      const quantity = item.quantity || 1;
      const unit = item.unit || 'EA';
      const lineSubtotal = item.amount_without_tax || 0;
      const unitPrice = quantity > 0 ? lineSubtotal / quantity : 0;
      const lineTaxRate = item.tax_rate || taxRate;
      const lineTaxAmount = item.tax_amount || 0;
      const lineTotal = lineSubtotal + lineTaxAmount;

      xml += `
  <G_SG26>
   <S_LIN>
    <D_1082>${lineNumber}</D_1082>
   </S_LIN>
   <S_IMD>
    <D_7077>F</D_7077>
    <C_C273>
     <D_7008>${escapeXML(item.description)}</D_7008>
    </C_C273>
   </S_IMD>
   <S_QTY>
    <C_C186>
     <D_6063>47</D_6063>
     <D_6060>${quantity}</D_6060>
     <D_6411>${escapeXML(unit.toUpperCase())}</D_6411>
    </C_C186>
   </S_QTY>
   <G_SG27>
    <S_MOA>
     <C_C516>
      <D_5025>203</D_5025>
      <D_5004>${lineSubtotal.toFixed(2)}</D_5004>
     </C_C516>
    </S_MOA>
   </G_SG27>
   <G_SG27>
    <S_MOA>
     <C_C516>
      <D_5025>38</D_5025>
      <D_5004>${lineTotal.toFixed(2)}</D_5004>
     </C_C516>
    </S_MOA>
   </G_SG27>
   <G_SG29>
    <S_PRI>
     <C_C509>
      <D_5125>AAA</D_5125>
      <D_5118>${unitPrice.toFixed(2)}</D_5118>
      <D_5284>1</D_5284>
      <D_6411>${escapeXML(unit.toUpperCase())}</D_6411>
     </C_C509>
    </S_PRI>
   </G_SG29>
   <G_SG34>
    <S_TAX>
     <D_5283>7</D_5283>
     <C_C241>
      <D_5153>VAT</D_5153>
     </C_C241>
     <C_C243>
      <D_5278>${lineTaxRate.toFixed(1)}</D_5278>
     </C_C243>
     <D_5305>${lineTaxRate === 0 ? 'E' : 'S'}</D_5305>
    </S_TAX>
    <S_MOA>
     <C_C516>
      <D_5025>125</D_5025>
      <D_5004>${lineSubtotal.toFixed(2)}</D_5004>
     </C_C516>
    </S_MOA>
    <S_MOA>
     <C_C516>
      <D_5025>124</D_5025>
      <D_5004>${lineTaxAmount.toFixed(2)}</D_5004>
     </C_C516>
    </S_MOA>
   </G_SG34>
  </G_SG26>`;
    });
  }

  // Summary section
  xml += `
  <S_UNS>
   <D_0081>D</D_0081>
  </S_UNS>
  <G_SG50>
   <S_MOA>
    <C_C516>
     <D_5025>79</D_5025>
     <D_5004>${subtotal.toFixed(2)}</D_5004>
    </C_C516>
   </S_MOA>
  </G_SG50>
  <G_SG50>
   <S_MOA>
    <C_C516>
     <D_5025>389</D_5025>
     <D_5004>${subtotal.toFixed(2)}</D_5004>
    </C_C516>
   </S_MOA>
  </G_SG50>
  <G_SG50>
   <S_MOA>
    <C_C516>
     <D_5025>388</D_5025>
     <D_5004>${total.toFixed(2)}</D_5004>
    </C_C516>
   </S_MOA>
  </G_SG50>
  <G_SG50>
   <S_MOA>
    <C_C516>
     <D_5025>9</D_5025>
     <D_5004>${total.toFixed(2)}</D_5004>
    </C_C516>
   </S_MOA>
  </G_SG50>
  <G_SG50>
   <S_MOA>
    <C_C516>
     <D_5025>176</D_5025>
     <D_5004>${taxAmount.toFixed(2)}</D_5004>
    </C_C516>
   </S_MOA>
  </G_SG50>
  <G_SG52>
   <S_TAX>
    <D_5283>7</D_5283>
    <C_C241>
     <D_5153>VAT</D_5153>
    </C_C241>
    <C_C243>
     <D_5278>${taxRate.toFixed(1)}</D_5278>
    </C_C243>
    <D_5305>${taxCategory}</D_5305>
   </S_TAX>
   <S_MOA>
    <C_C516>
     <D_5025>125</D_5025>
     <D_5004>${subtotal.toFixed(2)}</D_5004>
    </C_C516>
   </S_MOA>
   <S_MOA>
    <C_C516>
     <D_5025>124</D_5025>
     <D_5004>${taxAmount.toFixed(2)}</D_5004>
    </C_C516>
   </S_MOA>
  </G_SG52>
 </M_INVOIC>
</Invoice>`;

  return xml;
}

// Tests moved to separate files:
// - eslog-converter-simple.test.ts
// - eslog-converter-null-values.test.ts
// - eslog-converter-json-string.test.ts
// - eslog-converter-vat-exempt.test.ts
// - eslog-converter-multiple-items.test.ts
// - eslog-converter-country-codes.test.ts
// - eslog-converter-invoice-period.test.ts
// - eslog-converter-xml-escape.test.ts
// - eslog-converter-received-date.test.ts
// - eslog-converter-real-invoice.test.ts
// - eslog-converter-full-address.test.ts
// - eslog-converter-openai.test.ts
// - eslog-converter-a1.test.ts
