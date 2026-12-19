import { jsPDF } from 'jspdf';
import { Product, CompanyInfo } from '../types';

const DEFAULT_WHATSAPP_NUMBER = '918999323908';

const normalizeWaNumber = (rawPhone?: string): string => {
  const digits = String(rawPhone || '').replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  if (digits.length >= 11) return digits;
  return DEFAULT_WHATSAPP_NUMBER;
};

const toSafePdfText = (value: string): string =>
  String(value || '')
    .replace(/₹/g, 'Rs. ')
    .replace(/™/g, '(TM)')
    .replace(/[^\x20-\x7E\n]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** Builds a clean, consistent WhatsApp inquiry URL for a veterinary product. */
export const getProductWhatsAppUrl = (product: Product, packSize?: string, companyPhone?: string): string => {
  const packLine = packSize ? `\n- Pack Size: ${packSize}` : '';
  const skuLine = product.sku ? `\n- SKU: ${product.sku}` : '';
  const message = `Hello ANIMEX Health Care,\n\nI want price quote & product details for:\n- Product: ${product.title}${skuLine}${packLine}`;
  return `https://wa.me/${normalizeWaNumber(companyPhone)}?text=${encodeURIComponent(message)}`;
};

const drawPdfHeader = (doc: jsPDF, companyInfo?: Partial<CompanyInfo>) => {
  const pageWidth = doc.internal.pageSize.getWidth();
  doc.setFillColor(15, 76, 129); // Medical Deep Blue
  doc.rect(0, 0, pageWidth, 26, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text(toSafePdfText(companyInfo?.name || 'ANIMEX ANIMAL HEALTH CARE PRIVATE LIMITED'), 14, 11);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text('ISO 9001:2015 & GMP Certified Veterinary Formulations | Livestock Nutrition', 14, 18);

  doc.setFillColor(16, 185, 129);
  doc.roundedRect(pageWidth - 48, 7, 36, 11, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text('VET USE ONLY', pageWidth - 30, 14, { align: 'center' });
};

const drawPdfFooter = (doc: jsPDF, companyInfo?: Partial<CompanyInfo>) => {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  doc.setDrawColor(203, 213, 225);
  doc.line(14, pageHeight - 20, pageWidth - 14, pageHeight - 20);

  doc.setTextColor(71, 85, 105);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  const addr = toSafePdfText(
    companyInfo?.address || '0208/RVN Bahadurpur, Kopargaon, Dist. Ahmednagar - 423605, Maharashtra, India'
  );
  const phone = (companyInfo?.phone || '8999323908').replace(/^\+?91\s*/, '');
  const email = companyInfo?.email || 'animexanimalhealthcare@gmail.com';
  const cin = companyInfo?.cin || 'U46497PN2026PTC256177';
  const gstin = companyInfo?.gstin ? ` | GSTIN: ${companyInfo.gstin}` : '';

  doc.text(`Reg. Office: ${addr}`, pageWidth / 2, pageHeight - 14.5, { align: 'center' });
  doc.text(`CIN: ${cin}${gstin} | Helpline: +91 ${phone} | Email: ${email}`, pageWidth / 2, pageHeight - 9.5, {
    align: 'center',
  });
};

/** Generates and directly downloads a genuine branded PDF brochure for a single veterinary product. */
export const downloadProductBrochure = (product: Product, companyInfo?: Partial<CompanyInfo>): 'download' => {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const maxTextWidth = pageWidth - 28;

  drawPdfHeader(doc, companyInfo);

  let y = 35;

  // SKU & Category tag
  doc.setFillColor(241, 245, 249);
  doc.roundedRect(14, y - 4, maxTextWidth, 8, 2, 2, 'F');
  doc.setTextColor(51, 65, 85);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text(`SKU: ${toSafePdfText(product.sku)}  |  CATEGORY: ${toSafePdfText(product.category)}`, 17, y + 1);
  y += 11;

  // Product Title
  doc.setTextColor(15, 76, 129);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  const titleLines = doc.splitTextToSize(toSafePdfText(product.title), maxTextWidth);
  doc.text(titleLines, 14, y);
  y += titleLines.length * 6.5 + 2;

  // Summary / Description
  doc.setTextColor(51, 65, 85);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  const descLines = doc.splitTextToSize(toSafePdfText(product.description || product.summary), maxTextWidth);
  doc.text(descLines, 14, y);
  y += descLines.length * 4.5 + 4;

  // Metadata Box (Animals, Packs, MRP)
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, y, maxTextWidth, 21, 2, 2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text(`Target Livestock: ${toSafePdfText((product.targetAnimals || []).join(', ') || 'Livestock')}`, 18, y + 6);
  doc.text(`Pack Sizes: ${toSafePdfText((product.variants || []).join(', ') || 'Standard Pack')}`, 18, y + 12);
  doc.setTextColor(5, 150, 105);
  const safePrice = String(product.mrp || 'Contact Dealer / WhatsApp for Quote').replace(/Pack-wise MRP/gi, 'Pack-wise Price').replace(/\bMRP\b/gi, 'Price');
  doc.text(`Product Price: ${toSafePdfText(safePrice)}`, 18, y + 18);
  y += 27;

  // Key Benefits
  if (product.benefits && product.benefits.length > 0) {
    doc.setTextColor(15, 76, 129);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.text('KEY CLINICAL BENEFITS', 14, y);
    y += 5.5;
    doc.setTextColor(51, 65, 85);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    for (const b of product.benefits.slice(0, 8)) {
      const cleanB = toSafePdfText(b);
      if (!cleanB) continue;
      const lines = doc.splitTextToSize(`- ${cleanB}`, maxTextWidth - 4);
      if (y + lines.length * 4.2 > 265) break;
      doc.text(lines, 16, y);
      y += lines.length * 4.2 + 1;
    }
    y += 3;
  }

  // Composition Table
  if (product.ingredients && product.ingredients.length > 0 && y < 235) {
    doc.setTextColor(15, 76, 129);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.text('ACTIVE COMPOSITION', 14, y);
    y += 4.5;

    doc.setFillColor(15, 76, 129);
    doc.rect(14, y, maxTextWidth, 6.5, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(8.2);
    doc.text('Ingredient / Active Nutrient', 17, y + 4.5);
    doc.text('Potency / Quantity', pageWidth - 65, y + 4.5);
    y += 6.5;

    doc.setFont('helvetica', 'normal');
    for (const ing of product.ingredients.slice(0, 10)) {
      if (y > 245) break;
      doc.setDrawColor(226, 232, 240);
      doc.line(14, y + 5.5, pageWidth - 14, y + 5.5);
      doc.setTextColor(30, 41, 59);
      doc.text(toSafePdfText(ing.name).slice(0, 58), 17, y + 4);
      doc.setFont('helvetica', 'bold');
      doc.text(toSafePdfText(ing.quantity).slice(0, 28), pageWidth - 65, y + 4);
      doc.setFont('helvetica', 'normal');
      y += 6;
    }
    y += 4;
  }

  // Dosage & Storage
  if (y < 252) {
    doc.setFillColor(239, 246, 255);
    doc.roundedRect(14, y, maxTextWidth, 16, 2, 2, 'F');
    doc.setTextColor(15, 76, 129);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text('RECOMMENDED DOSAGE & STORAGE', 17, y + 5);
    doc.setTextColor(30, 58, 138);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    const dosageLines = doc.splitTextToSize(
      toSafePdfText(product.dosage || 'As directed by Registered Veterinarian.'),
      maxTextWidth - 6
    );
    doc.text(dosageLines.slice(0, 2), 17, y + 10);
    y += 19;
  }

  if (y < 268) {
    doc.setTextColor(100, 116, 139);
    doc.setFontSize(7.8);
    const storageText = toSafePdfText(
      product.storageInfo || 'Store in a cool, dry place away from direct sunlight. Veterinary Feed Supplement - Not for Human Use.'
    );
    doc.text(doc.splitTextToSize(`Storage & Caution: ${storageText}`, maxTextWidth), 14, y);
  }

  drawPdfFooter(doc, companyInfo);

  const slugName = (product.slug || product.title || 'product')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  doc.save(`animex-${slugName}-brochure.pdf`);
  return 'download';
};

/** Downloads a complete multi-product PDF catalog of all ANIMEX formulations. */
export const downloadFullCatalogPdf = (products: Product[], companyInfo?: Partial<CompanyInfo>) => {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const maxWidth = pageWidth - 28;

  drawPdfHeader(doc, companyInfo);
  let y = 36;

  doc.setTextColor(15, 76, 129);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(`Official Veterinary Product Catalog (${products.length} Formulations)`, 14, y);
  y += 8;

  for (const prod of products) {
    if (y > 250) {
      drawPdfFooter(doc, companyInfo);
      doc.addPage();
      drawPdfHeader(doc, companyInfo);
      y = 36;
    }

    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(14, y, maxWidth, 30, 2, 2, 'FD');

    doc.setTextColor(15, 76, 129);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.text(`${toSafePdfText(prod.title)}`, 18, y + 6.5);

    doc.setTextColor(234, 88, 12);
    doc.setFontSize(8);
    doc.text(`SKU: ${toSafePdfText(prod.sku)} | ${toSafePdfText(prod.category)}`, 18, y + 11.5);

    doc.setTextColor(51, 65, 85);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    const sumLines = doc.splitTextToSize(toSafePdfText(prod.summary), maxWidth - 8);
    doc.text(sumLines.slice(0, 2), 18, y + 16.5);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(5, 150, 105);
    const catalogSafePrice = String(prod.mrp || 'On Request').replace(/Pack-wise MRP/gi, 'Pack-wise Price').replace(/\bMRP\b/gi, 'Price');
    doc.text(
      `Packs: ${toSafePdfText((prod.variants || []).join(', '))}   |   Price: ${toSafePdfText(catalogSafePrice)}`,
      18,
      y + 26.5
    );

    y += 35;
  }

  drawPdfFooter(doc, companyInfo);
  doc.save('ANIMEX-Official-Veterinary-Catalog.pdf');
};
