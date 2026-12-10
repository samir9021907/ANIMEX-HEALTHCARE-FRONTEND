import { Product } from '../types';

const WHATSAPP_NUMBER = '918999323908';

const escapeHtml = (value: string): string =>
  String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

/** Builds a clean, consistent WhatsApp inquiry URL for a veterinary product. */
export const getProductWhatsAppUrl = (product: Product, packSize?: string): string => {
  const packLine = packSize ? `\n- Pack Size: ${packSize}` : '';
  const skuLine = product.sku ? `\n- SKU: ${product.sku}` : '';
  const message = `Hello ANIMEX Health Care,\n\nI want price quote & product details for:\n- Product: ${product.title}${skuLine}${packLine}`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
};

/** Opens a print-ready official PDF brochure window, falling back to a direct HTML file download if popups are blocked. */
export const downloadProductBrochure = (product: Product): 'popup' | 'download' => {
  const rawImg = product.image || '/images/calcimex-gold.jpg';
  const imgUrl = rawImg.startsWith('http') || rawImg.startsWith('data:')
    ? rawImg
    : `${window.location.origin}${rawImg.startsWith('/') ? rawImg : `/${rawImg}`}`;

  const animalsText = (product.targetAnimals || []).join(', ') || 'All Livestock';
  const variantsText = (product.variants || []).join(', ') || 'Standard Pack';
  const benefitsHtml = (product.benefits || [])
    .map((b) => `<li>${escapeHtml(b)}</li>`)
    .join('');
  const ingredientsHtml = (product.ingredients || [])
    .map((ing) => `<tr><td>${escapeHtml(ing.name)}</td><td><strong>${escapeHtml(ing.quantity)}</strong></td></tr>`)
    .join('');

  const htmlContent = `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>ANIMEX Official Brochure - ${escapeHtml(product.title)}</title>
    <style>
      body { font-family: 'Segoe UI', Arial, sans-serif; color: #1e293b; margin: 0; padding: 28px; background: #fff; line-height: 1.5; }
      .toolbar { display: flex; justify-content: flex-end; gap: 10px; margin-bottom: 16px; }
      .btn-print { background: #0F4C81; color: #fff; border: none; padding: 8px 16px; border-radius: 8px; font-weight: 700; font-size: 12px; cursor: pointer; }
      .header { border-bottom: 3px solid #0F4C81; padding-bottom: 16px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: center; gap: 12px; }
      .brand-title { color: #0F4C81; font-size: 24px; font-weight: 900; margin: 0; }
      .brand-sub { color: #F97316; font-size: 13px; font-weight: 700; margin-top: 4px; }
      .badge { background: #f0fdf4; color: #166534; border: 1px solid #bbf7d0; padding: 6px 14px; font-size: 11px; font-weight: 800; border-radius: 20px; white-space: nowrap; }
      .grid { display: flex; gap: 24px; margin-bottom: 24px; }
      .image-box { width: 220px; height: 220px; border-radius: 16px; border: 1px solid #cbd5e1; overflow: hidden; background: #f8fafc; display: flex; align-items: center; justify-content: center; flex-shrink: 0; padding: 8px; }
      .image-box img { max-width: 100%; max-height: 100%; object-fit: contain; }
      .details { flex-grow: 1; }
      .prod-title { font-size: 22px; font-weight: 900; color: #0F4C81; margin: 0 0 8px 0; }
      .sku-tag { font-size: 11px; font-weight: 700; color: #64748b; background: #f1f5f9; padding: 3px 8px; border-radius: 6px; display: inline-block; margin-bottom: 12px; }
      .summary { font-size: 13px; color: #334155; line-height: 1.6; margin-bottom: 16px; }
      .section-title { font-size: 14px; font-weight: 800; color: #0F4C81; border-bottom: 2px solid #e2e8f0; padding-bottom: 6px; margin: 20px 0 12px 0; text-transform: uppercase; letter-spacing: 0.5px; }
      ul { margin: 0; padding-left: 20px; font-size: 12px; line-height: 1.8; color: #334155; }
      table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 12px; }
      th { background: #0F4C81; color: white; text-align: left; padding: 8px 12px; }
      td { border-bottom: 1px solid #e2e8f0; padding: 8px 12px; }
      .dosage-box { background: #eff6ff; border-left: 4px solid #0284c7; padding: 12px 16px; border-radius: 8px; margin-top: 16px; font-size: 12px; color: #1e3a8a; }
      .footer { border-top: 2px solid #e2e8f0; margin-top: 32px; padding-top: 16px; font-size: 11px; color: #64748b; text-align: center; line-height: 1.6; }
      @media print {
        body { padding: 0; }
        .no-print { display: none; }
      }
    </style>
  </head>
  <body>
    <div class="toolbar no-print">
      <button class="btn-print" onclick="window.print()">Print / Save as PDF</button>
    </div>

    <div class="header">
      <div>
        <h1 class="brand-title">ANIMEX ANIMAL HEALTH CARE PVT. LTD.</h1>
        <div class="brand-sub">GMP Certified Veterinary Formulations &amp; Livestock Nutrition</div>
      </div>
      <div class="badge">ISO 9001:2015 &amp; GMP CERTIFIED</div>
    </div>

    <div class="grid">
      <div class="image-box">
        <img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(product.title)}" />
      </div>
      <div class="details">
        <span class="sku-tag">SKU: ${escapeHtml(product.sku)} | CATEGORY: ${escapeHtml(product.category)}</span>
        <h2 class="prod-title">${escapeHtml(product.title)}</h2>
        <p class="summary">${escapeHtml(product.description || product.summary)}</p>
        <div style="font-size: 12px; font-weight: 700; color: #475569; line-height: 1.8;">
          Target Livestock: <span style="color: #F97316;">${escapeHtml(animalsText)}</span><br/>
          Available Pack Sizes: <span style="color: #0F4C81;">${escapeHtml(variantsText)}</span>
        </div>
      </div>
    </div>

    ${benefitsHtml ? `<div class="section-title">KEY CLINICAL BENEFITS &amp; ADVANTAGES</div><ul>${benefitsHtml}</ul>` : ''}

    ${ingredientsHtml ? `<div class="section-title">COMPOSITION &amp; INGREDIENTS</div><table><thead><tr><th>Active Ingredient / Compound</th><th>Potency / Quantity</th></tr></thead><tbody>${ingredientsHtml}</tbody></table>` : ''}

    <div class="section-title">RECOMMENDED DOSAGE &amp; ADMINISTRATION</div>
    <div class="dosage-box">
      <strong>Dosage Directions:</strong> ${escapeHtml(product.dosage || 'As directed by Veterinarian.')}
    </div>

    <div class="footer">
      <strong>Manufactured for: ANIMEX ANIMAL HEALTH CARE PRIVATE LIMITED</strong><br/>
      0208/RVN Bahadurpur, Kopargaon, Dist. Ahmednagar - 423605, Maharashtra, India<br/>
      Helpline / WhatsApp: +91 8999323908 / 9307990811 | Email: animexanimalhealthcare@gmail.com
    </div>
  </body>
</html>`;

  const slugName = (product.slug || product.title || 'product')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const printWin = window.open('', '_blank', 'width=900,height=1000');
  if (printWin) {
    printWin.document.open();
    printWin.document.write(htmlContent);
    printWin.document.close();
    try {
      printWin.focus();
    } catch {}
    return 'popup';
  }

  // Fallback when browser blocks popups: download printable HTML brochure file directly (never freezes tab)
  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `animex-${slugName}-brochure.html`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  return 'download';
};
