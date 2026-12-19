import { Product } from '../types';

const DEFAULT_VARIANT_MRPS: Record<string, Record<string, string>> = {
  'prod-1': {
    '1 Litre Bottle': '₹195',
    '2 Litre Can': '₹365',
    '5 Litre Can': '₹820',
    '10 Litre Can': '₹1,450',
  },
  'prod-2': {
    '300 ml Single Dose Tube': '₹280',
  },
  'prod-3': {
    '300 ml Bottle': '₹210',
    '1 Litre Bottle': '₹590',
  },
  'prod-4': {
    '500 ml': '₹145',
    '1 Litre Bottle': '₹265',
    '5 Litre Can': '₹1,050',
  },
  'prod-5': {
    '500 ml. Bottle': '₹220',
    '500 ml Bottle': '₹220',
  },
  'prod-6': {
    '1 kg Pack': '₹230',
    '5 kg Bucket': '₹950',
    '10 kg Bucket': '₹1,800',
    '25 kg Pack / Bucket': '₹4,200',
  },
};

const formatInr = (amount: number): string => {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
};

const parseRangeNumbers = (mrpText: string): [number, number] | null => {
  const matches = mrpText.replace(/,/g, '').match(/\d+(?:\.\d+)?/g);
  if (!matches || matches.length < 2) return null;
  const first = Number(matches[0]);
  const second = Number(matches[1]);
  if (!Number.isFinite(first) || !Number.isFinite(second) || second <= first) return null;
  return [first, second];
};

const normalizeVariantKey = (val: string): string => val.trim().toLowerCase().replace(/\./g, '');

const sanitizePriceString = (text: string): string =>
  text
    .replace(/Pack-wise MRP/gi, 'Pack-wise Price')
    .replace(/Indicative\s+Veterinary\s+MRP/gi, 'Product Price')
    .replace(/Indicative\s+MRP/gi, 'Product Price')
    .replace(/\bMRP\b/gi, 'Price')
    .trim();

export const cleanPriceText = (rawPrice?: string): string => {
  if (!rawPrice) return '';
  return sanitizePriceString(String(rawPrice));
};

export const getPackPriceOnly = (product: Product, packName?: string): string => {
  const variants = Array.isArray(product.variants) ? product.variants : [];
  const activePack = packName || variants[0] || '';
  const normPack = normalizeVariantKey(activePack);

  const lookupMap = product.variantMrps || DEFAULT_VARIANT_MRPS[product.id];
  if (lookupMap && activePack) {
    if (lookupMap[activePack]) return sanitizePriceString(lookupMap[activePack]);
    const foundEntry = Object.entries(lookupMap).find(([k]) => normalizeVariantKey(k) === normPack);
    if (foundEntry) return sanitizePriceString(foundEntry[1]);
  }

  const rawMrp = String(product.mrp || '').trim();
  if (!rawMrp) return '';

  // If price is a range like "₹195 – ₹1,450 (Pack-wise Price)", derive pack-wise price cleanly
  const range = parseRangeNumbers(rawMrp);
  if (range) {
    const [minPrice, maxPrice] = range;
    const idx = Math.max(0, variants.findIndex((v) => normalizeVariantKey(v) === normPack));
    if (variants.length <= 1 || idx === 0) return formatInr(minPrice);
    if (idx === variants.length - 1) return formatInr(maxPrice);
    const ratio = idx / (variants.length - 1);
    return formatInr(minPrice + (maxPrice - minPrice) * ratio);
  }

  // Single price like "₹280 / 300 ml Tube" -> extract "₹280"
  const singleMatch = rawMrp.match(/₹\s*[\d,]+/);
  return singleMatch ? singleMatch[0].replace(/\s+/g, '') : sanitizePriceString(rawMrp);
};

export const getPackMrpDisplay = (product: Product, packName?: string): string => {
  const variants = Array.isArray(product.variants) ? product.variants : [];
  const activePack = packName || variants[0] || '';
  const price = getPackPriceOnly(product, activePack);
  if (!price) return '';
  return activePack ? `${price} (${activePack})` : price;
};
