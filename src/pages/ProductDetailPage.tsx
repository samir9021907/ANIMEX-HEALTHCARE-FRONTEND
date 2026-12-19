import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  FileText,
  FlaskConical,
  Heart,
  Mail,
  MapPin,
  Maximize2,
  MessageSquare,
  Package,
  PhoneCall,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  X,
} from 'lucide-react';
import { CompanyInfo, Product } from '../types';
import { downloadProductBrochure, getProductWhatsAppUrl } from '../utils/brochure';
import {
  formatIndianPhone,
  hasMinLetters,
  isValidIndianPhone,
  sanitizeAlphaText,
  sanitizePhoneDigits,
} from '../utils/validation';
import { cleanPriceText, getPackMrpDisplay, getPackPriceOnly } from '../utils/productPricing';

interface ProductDetailPageProps {
  product: Product;
  allProducts: Product[];
  onSelectProduct: (product: Product) => void;
  onBack: () => void;
  onNavigateTab: (tab: string) => void;
  onSelectCategoryFilter: (cat: string) => void;
  isWishlisted: boolean;
  onToggleWishlist: (product: Product) => boolean;
  onSubmitEnquiry: (data: any) => Promise<void>;
  companyInfo?: CompanyInfo;
  onReviewAdded?: () => void;
}

const ANGLE_LABELS = [
  'Front View',
  'Left Side Profile',
  '3/4 Studio Angle',
  'Top Cap & Handle',
  'Back Label & Dosage',
  'Official Poster',
];

function getClinicalProfile(product: Product) {
  const titleLower = (product.title || '').toLowerCase();
  const catLower = (product.category || '').toLowerCase();
  const variantsText = (product.variants || []).join(' ').toLowerCase();
  const firstIngQty = (product.ingredients?.[0]?.quantity || '').toLowerCase();

  let formType = 'Oral Liquid Suspension';
  let route = 'Oral (Drench / Drinking Water)';
  let servingBasis = firstIngQty.includes('/ ml') ? 'Per 1 ml Suspension' : 'Per 100 ml Oral Liquid';
  let precautions =
    'Veterinary Feed Supplement — Not for Human Use. Shake bottle well before every oral administration. Keep out of reach of children.';

  if (catLower.includes('ectoparasite') || titleLower.includes('spray')) {
    formType = titleLower.includes('heal') ? 'Antiseptic Aerosol Spray' : 'Topical Herbal Spray';
    route = 'External / Topical Application Only';
    servingBasis = 'Standardized Active % (w/v)';
    precautions =
      'For External Veterinary Application Only — Do not administer orally. Avoid spraying into eyes or open flames. Wash udder before milking.';
  } else if (variantsText.includes('bolus') || titleLower.includes('bolus')) {
    formType = 'Sustained-Release Bolus';
    route = 'Oral Administration (Directly / Jaggery)';
    servingBasis = 'Per Scored Bolus';
    precautions =
      'Veterinary Nutritional Bolus — Not for Human Use. Administer intact orally with clean water or crushed with jaggery/feed. Keep blister strip sealed against moisture.';
  } else if (variantsText.includes('tube') || titleLower.includes('gel')) {
    formType = 'Concentrated Oral Gel';
    route = 'Oral Drench (Single-Dose Tube)';
    servingBasis = 'Per 300 ml Single-Dose Tube';
    precautions =
      'Concentrated Oral Veterinary Gel — Administer slowly onto the back of the tongue while animal holds head naturally. Ensure normal swallowing reflex during drenching.';
  } else if (
    variantsText.includes('kg') ||
    variantsText.includes('bucket') ||
    titleLower.includes('powder') ||
    titleLower.includes('mineral') ||
    titleLower.includes('granules')
  ) {
    formType = 'Granular / Mineral Feed Premix';
    route = 'Oral (Mix in Daily Concentrate Feed)';
    servingBasis = firstIngQty.includes('%') || titleLower.includes('mineral') ? 'Per 1 kg / Feed Premix' : 'Per 100 g / Serving';
    precautions =
      'Veterinary Feed Premix — Not for Human Use. Mix uniformly with daily concentrate ration or drinking water as directed. Reseal pack tightly to protect from humidity.';
  } else if (titleLower.includes('energex')) {
    servingBasis = 'Per 100 ml Oral Gluco-Liquid';
  }

  const isAnthelmintic =
    catLower.includes('dewormer') ||
    titleLower.includes('worm') ||
    titleLower.includes('flukemex');

  if (isAnthelmintic) {
    precautions =
      'Veterinary Anthelmintic Formulation — Shake vigorously before drenching. Follow strict body-weight dosing; consult veterinarian during early pregnancy and observe milk/meat withdrawal period.';
  }

  const withdrawalPeriod = isAnthelmintic
    ? 'Consult Vet (7–10 Days Milk / Meat)'
    : catLower.includes('ectoparasite')
    ? 'Nil (External Use — Wash Udder)'
    : 'Zero Days (Safe During Lactation)';

  const regulatoryStatus = isAnthelmintic
    ? 'Veterinary Anthelmintic Formulation'
    : 'Veterinary Feed Supplement (Non-Rx Nutraceutical)';

  return { formType, route, withdrawalPeriod, regulatoryStatus, servingBasis, precautions };
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  product,
  allProducts,
  onSelectProduct,
  onBack,
  onNavigateTab,
  onSelectCategoryFilter,
  isWishlisted,
  onToggleWishlist,
  onSubmitEnquiry,
  companyInfo,
}) => {
  const galleryImages = React.useMemo(() => {
    const raw = [
      product.image,
      ...(Array.isArray(product.images) ? product.images : []),
    ].filter((u): u is string => typeof u === 'string' && u.trim().length > 0);
    return Array.from(new Set(raw));
  }, [product.image, product.images]);

  const [activeImgIndex, setActiveImgIndex] = useState<number>(0);
  const [selectedPack, setSelectedPack] = useState<string>(product.variants?.[0] || '');
  const [fullImagePreview, setFullImagePreview] = useState<boolean>(false);
  const [copiedShare, setCopiedShare] = useState<boolean>(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Quick WhatsApp / Dealer Quotation form state
  const [inquiryName, setInquiryName] = useState('');
  const [inquiryPhone, setInquiryPhone] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [lastWaUrl, setLastWaUrl] = useState('');
  const [inquiryError, setInquiryError] = useState('');

  const relatedScrollRef = useRef<HTMLDivElement | null>(null);
  const inquirySectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setActiveImgIndex(0);
    setSelectedPack(product.variants?.[0] || '');
    setFullImagePreview(false);
    setSubmitted(false);
    setLastWaUrl('');
    setInquiryError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [product.id]);

  const currentImg = galleryImages[activeImgIndex] || product.image;
  const activePackMrp = getPackPriceOnly(product, selectedPack);
  const clinical = getClinicalProfile(product);

  // Related Products: SubCategory match first, then Category match, then complementary
  const relatedProducts = React.useMemo(() => {
    const others = allProducts.filter((p) => p.id !== product.id);
    const sameSub = others.filter(
      (p) => product.subCategory && p.subCategory && p.subCategory === product.subCategory
    );
    const sameCat = others.filter(
      (p) => p.category === product.category && !sameSub.some((s) => s.id === p.id)
    );
    const sameAnimal = others.filter(
      (p) =>
        !sameSub.some((s) => s.id === p.id) &&
        !sameCat.some((c) => c.id === p.id) &&
        (p.targetAnimals || []).some((a) => (product.targetAnimals || []).includes(a))
    );
    const rest = others.filter(
      (p) =>
        !sameSub.some((s) => s.id === p.id) &&
        !sameCat.some((c) => c.id === p.id) &&
        !sameAnimal.some((an) => an.id === p.id)
    );
    return [...sameSub, ...sameCat, ...sameAnimal, ...rest].slice(0, 10);
  }, [allProducts, product]);

  const handleShare = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedShare(true);
      setToastMsg('Product brochure link copied! Share directly on WhatsApp or email.');
      setTimeout(() => {
        setCopiedShare(false);
        setToastMsg(null);
      }, 2800);
    } catch {
      setToastMsg(url);
    }
  };

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInquiryError('');
    if (!hasMinLetters(inquiryName, 2)) {
      setInquiryError('Please enter your valid name (letters only, minimum 2 characters).');
      return;
    }
    if (!isValidIndianPhone(inquiryPhone)) {
      setInquiryError('Please enter a valid 10-digit Indian mobile number starting with 6-9.');
      return;
    }
    const formattedPhone = formatIndianPhone(inquiryPhone);
    const rawWaPhone = (companyInfo?.phone || '918999323908').replace(/\D/g, '');
    const waNum = rawWaPhone.length === 10 ? `91${rawWaPhone}` : rawWaPhone;
    const msg = encodeURIComponent(
      `Hello ANIMEX Health Care,\n\nI want product inquiry / quotation for:\n- *Product:* ${product.title}\n- *Presentation:* ${selectedPack || 'Standard Pack'}\n- *Name:* ${inquiryName.trim()}\n- *Phone:* ${formattedPhone}`
    );
    const waUrl = `https://wa.me/${waNum}?text=${msg}`;

    Promise.resolve(
      onSubmitEnquiry({
        name: inquiryName.trim(),
        phone: formattedPhone,
        subject: `Product Quote: ${product.title} (${selectedPack || 'Standard Pack'})`,
        message: `Requested Pack: ${selectedPack || 'Standard Pack'} | Price: ${activePackMrp || cleanPriceText(product.mrp) || 'On Request'} (SKU: ${product.sku})`,
        productId: product.id,
      })
    ).catch(() => {});

    setLastWaUrl(waUrl);
    setSubmitted(true);

    const popup = window.open(waUrl, '_blank', 'noopener,noreferrer');
    if (!popup) {
      const link = document.createElement('a');
      link.href = waUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const scrollRelated = (dir: 'left' | 'right') => {
    if (!relatedScrollRef.current) return;
    relatedScrollRef.current.scrollBy({
      left: dir === 'left' ? -320 : 320,
      behavior: 'smooth',
    });
  };

  const currentPackLabel = selectedPack || product.variants?.[0] || 'Standard Pack';
  const contactPhone = companyInfo?.phone || '+91 8999323908';
  const contactEmail = companyInfo?.email || 'animexanimalhealthcare@gmail.com';

  return (
    <div className="bg-slate-50 dark:bg-slate-950 min-h-screen pb-16">
      {toastMsg && (
        <div className="fixed top-20 right-4 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-xl border border-slate-700 text-xs font-bold flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-animex-orange-400" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Top Breadcrumb Bar */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400">
            <button
              onClick={onBack}
              className="inline-flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-white font-black px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-animex-blue-600" />
              <span>Back to Catalog</span>
            </button>
            <span className="hidden sm:inline text-slate-300">|</span>
            <button onClick={() => onNavigateTab('home')} className="hover:text-animex-blue-600">
              Home
            </button>
            <span>›</span>
            <button onClick={() => onNavigateTab('products')} className="hover:text-animex-blue-600">
              Products
            </button>
            <span>›</span>
            <button
              onClick={() => {
                onSelectCategoryFilter(product.category);
                onNavigateTab('products');
              }}
              className="hover:text-animex-blue-600"
            >
              {product.category}
            </button>
            {product.subCategory && (
              <>
                <span>›</span>
                <span className="text-slate-700 dark:text-slate-300 font-bold">{product.subCategory}</span>
              </>
            )}
            <span className="hidden md:inline">›</span>
            <span className="hidden md:inline text-animex-blue-700 dark:text-sky-400 font-black truncate max-w-[240px]">
              {product.title}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => downloadProductBrochure(product, companyInfo)}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-animex-blue-50 hover:text-animex-blue-700 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Product Leaflet PDF</span>
            </button>
            <button
              onClick={() => onToggleWishlist(product)}
              className={`inline-flex items-center gap-1.5 text-xs font-extrabold px-3 py-1.5 rounded-xl border transition-colors ${
                isWishlisted
                  ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 border-rose-200 dark:border-rose-800'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:text-rose-600'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
              <span>{isWishlisted ? 'Saved' : 'Save'}</span>
            </button>
            <button
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors"
              title="Copy link to share"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{copiedShare ? 'Copied!' : 'Share'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Two-Column Hero: Gallery + Veterinary Quick Overview */}
      <div className="max-w-7xl mx-auto px-4 pt-6 space-y-8">
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-sm p-4 sm:p-6 lg:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* LEFT GALLERY: Multi-Angle Product Images ONLY */}
            <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-4">
              <div className="flex flex-col-reverse sm:flex-row gap-3 sm:gap-4">
                {/* Vertical Thumbnails Strip (Desktop) / Horizontal (Mobile without ugly scrollbar) */}
                <div className="flex sm:flex-col gap-2.5 overflow-x-auto sm:overflow-visible no-scrollbar pb-1 sm:pb-0 sm:w-20 shrink-0">
                  {galleryImages.map((imgUrl, idx) => {
                    const isSelected = activeImgIndex === idx;
                    return (
                      <button
                        key={`${imgUrl}-${idx}`}
                        type="button"
                        onClick={() => setActiveImgIndex(idx)}
                        onMouseEnter={() => setActiveImgIndex(idx)}
                        className={`group relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-white p-1.5 border-2 transition-all shrink-0 flex items-center justify-center overflow-hidden ${
                          isSelected
                            ? 'border-animex-blue-600 ring-2 ring-animex-blue-600/20 shadow-sm'
                            : 'border-slate-200 hover:border-animex-orange-400'
                        }`}
                        title={ANGLE_LABELS[idx] || `Angle ${idx + 1}`}
                      >
                        <img
                          src={imgUrl}
                          alt={`${product.title} - ${ANGLE_LABELS[idx] || `View ${idx + 1}`}`}
                          className="max-w-full max-h-full object-contain"
                        />
                        <span className="absolute inset-x-0 bottom-0 bg-slate-900/75 text-white text-[8px] font-bold py-0.5 text-center opacity-0 group-hover:opacity-100 transition-opacity truncate px-1">
                          {ANGLE_LABELS[idx] || `View ${idx + 1}`}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Primary Studio White Image Stage */}
                <div className="flex-1">
                  <div
                    onClick={() => setFullImagePreview(true)}
                    className="group relative aspect-square w-full rounded-2xl bg-white border border-slate-200/90 p-6 sm:p-10 flex items-center justify-center cursor-zoom-in overflow-hidden shadow-inner"
                    title="Click to inspect full high-resolution view"
                  >
                    <img
                      src={currentImg}
                      alt={product.title}
                      className="max-w-full max-h-[420px] object-contain group-hover:scale-105 transition-transform duration-300"
                    />

                    <div className="absolute top-3 left-3 bg-slate-900/80 text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full">
                      {ANGLE_LABELS[activeImgIndex] || `View ${activeImgIndex + 1}`} ({activeImgIndex + 1}/{galleryImages.length})
                    </div>

                    <div className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 bg-slate-100 hover:bg-animex-blue-600 hover:text-white text-slate-700 text-[11px] font-bold px-3 py-1.5 rounded-full border border-slate-200 shadow-sm transition-colors">
                      <Maximize2 className="w-3.5 h-3.5" />
                      <span>Click for full view</span>
                    </div>
                  </div>

                  <p className="text-center text-[11px] text-slate-400 font-semibold mt-2.5">
                    Hover or tap thumbnails to inspect Front, Side, 3/4 Angle, Top Cap &amp; Back Composition Label
                  </p>
                </div>
              </div>

              {/* Quality & Veterinary Assurance Strip */}
              <div className="grid grid-cols-3 gap-2.5 pt-1">
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700 flex flex-col items-center text-center gap-1">
                  <ShieldCheck className="w-5 h-5 text-animex-blue-600" />
                  <span className="text-[10px] font-extrabold text-slate-700 dark:text-slate-200">ISO 9001:2015 Certified</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700 flex flex-col items-center text-center gap-1">
                  <FlaskConical className="w-5 h-5 text-emerald-600" />
                  <span className="text-[10px] font-extrabold text-slate-700 dark:text-slate-200">GMP Lab Assayed</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700 flex flex-col items-center text-center gap-1">
                  <Stethoscope className="w-5 h-5 text-animex-orange-500" />
                  <span className="text-[10px] font-extrabold text-slate-700 dark:text-slate-200">Vet Advisory Support</span>
                </div>
              </div>
            </div>

            {/* RIGHT OVERVIEW: Regulatory Status, Quick-Glance Clinical Matrix & Pack Presentations */}
            <div className="lg:col-span-6 space-y-5">
              <div className="space-y-2 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-black uppercase tracking-wider text-animex-orange-600 bg-animex-orange-50 border border-animex-orange-200 px-2.5 py-0.5 rounded-full">
                    {product.category}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {product.isBestSeller && (
                      <span className="bg-amber-500 text-white text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full">
                        Clinician Preferred
                      </span>
                    )}
                    <span className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full">
                      SKU: {product.sku}
                    </span>
                  </div>
                </div>

                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white leading-tight">
                  {product.title}
                </h1>

                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  {product.subCategory && (
                    <span>
                      Sub-Category: <strong className="text-animex-blue-600 dark:text-sky-400">{product.subCategory}</strong>
                    </span>
                  )}
                  <span>•</span>
                  <span className="text-emerald-700 dark:text-emerald-400 font-bold">
                    ✓ {clinical.regulatoryStatus}
                  </span>
                </div>
              </div>

              {/* Quick-Glance Veterinary Clinical Matrix (Intas / Virbac / Vetina Industry Layout) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700">
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Dosage Form / Presentation</div>
                  <div className="text-xs font-black text-slate-800 dark:text-slate-100 mt-0.5">{clinical.formType}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700">
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Administration Route</div>
                  <div className="text-xs font-black text-slate-800 dark:text-slate-100 mt-0.5">{clinical.route}</div>
                </div>
                <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/50">
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">Withdrawal Period (Milk / Meat)</div>
                  <div className="text-xs font-black text-emerald-900 dark:text-emerald-200 mt-0.5">{clinical.withdrawalPeriod}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700">
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Shelf Life &amp; Standard</div>
                  <div className="text-xs font-black text-slate-800 dark:text-slate-100 mt-0.5">24 Months • GMP Certified</div>
                </div>
              </div>

              {/* Commercial Pack Presentation & Price */}
              <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 space-y-1">
                <div className="flex flex-wrap items-baseline gap-3">
                  <span className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Price:
                  </span>
                  <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
                    {activePackMrp || cleanPriceText(product.mrp) || 'Price on Request'}
                  </span>
                  {selectedPack && (
                    <span className="text-xs font-extrabold text-animex-blue-700 dark:text-sky-300 bg-animex-blue-50 dark:bg-slate-800 border border-animex-blue-200 dark:border-slate-700 px-2.5 py-1 rounded-lg">
                      Pack: {selectedPack}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold">
                  Product Price ({selectedPack || 'Selected Pack'}). Contact nearest authorized veterinary medical store / stockist or corporate desk for institutional &amp; dealer rates.
                </p>
              </div>

              {/* Available Pack Presentations Selector */}
              {product.variants && product.variants.length > 0 && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-black uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                      <Package className="w-4 h-4 text-animex-orange-500" />
                      <span>Commercial Pack Presentations:</span>
                    </span>
                    <span className="font-extrabold text-animex-blue-600 dark:text-sky-400">{currentPackLabel}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {product.variants.map((v) => {
                      const vPrice = getPackPriceOnly(product, v);
                      const isSel = selectedPack === v;
                      return (
                        <button
                          key={v}
                          type="button"
                          onClick={() => setSelectedPack(v)}
                          className={`px-3.5 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                            isSel
                              ? 'bg-animex-blue-600 text-white border-animex-blue-600 shadow-md ring-2 ring-animex-blue-600/20'
                              : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-animex-orange-500'
                          }`}
                        >
                          <div className="text-xs font-extrabold">{v}</div>
                          {vPrice && (
                            <div className={`text-[10px] font-bold ${isSel ? 'text-sky-100' : 'text-emerald-700 dark:text-emerald-400'}`}>
                              Price {vPrice}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Target Species */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-extrabold uppercase text-slate-500 mr-1">Indicated Species:</span>
                {(product.targetAnimals || []).map((animal) => (
                  <span
                    key={animal}
                    className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-[10px] font-extrabold px-2.5 py-0.5 rounded-md uppercase"
                  >
                    {animal}
                  </span>
                ))}
              </div>

              {/* Clinical Overview */}
              <div className="space-y-1.5">
                <h2 className="text-xs font-black uppercase tracking-wider text-slate-500">Clinical Overview</h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {product.description || product.summary}
                </p>
              </div>

              {/* Primary Advisory, Call Now & Stockist CTAs */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                <a
                  href={`tel:${contactPhone.replace(/\s+/g, '').startsWith('+') ? contactPhone.replace(/\s+/g, '') : `+91${contactPhone.replace(/\D/g, '').slice(-10)}`}`}
                  className="bg-gradient-to-r from-animex-orange-500 to-amber-500 hover:from-animex-orange-600 hover:to-amber-600 text-white font-black text-xs sm:text-sm py-3.5 px-4 rounded-2xl shadow-lg flex items-center justify-center gap-2 transition-transform hover:-translate-y-0.5"
                >
                  <PhoneCall className="w-4 h-4 shrink-0" />
                  <span>Call Now</span>
                </a>
                <button
                  type="button"
                  onClick={() => inquirySectionRef.current?.scrollIntoView({ behavior: 'smooth' })}
                  className="bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 text-white font-black text-xs sm:text-sm py-3.5 px-4 rounded-2xl shadow-lg flex items-center justify-center gap-2 transition-transform hover:-translate-y-0.5 cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4 fill-current shrink-0" />
                  <span>Dealer / WhatsApp</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab('dealer-locator')}
                  className="bg-animex-blue-600 hover:bg-animex-blue-700 text-white font-black text-xs sm:text-sm py-3.5 px-4 rounded-2xl shadow-md flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <MapPin className="w-4 h-4 shrink-0" />
                  <span>Nearby Stockist</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Complete Veterinary Product Monograph (Composition, Indications, Dosage, Safety & Manufacturer) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left 7 Cols: Active Composition + Key Clinical Indications */}
          <div className="lg:col-span-7 space-y-6">
            {/* Active Composition Table */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                  <FlaskConical className="w-5 h-5 text-animex-blue-600" />
                  <span>Active Composition &amp; Nutritional Profile</span>
                </h2>
                <span className="text-[11px] font-bold text-slate-400">{clinical.servingBasis}</span>
              </div>
              <div className="border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden divide-y divide-slate-200 dark:divide-slate-700">
                {(product.ingredients || []).map((ing, i) => (
                  <div
                    key={i}
                    className={`px-4 py-3 flex items-center justify-between gap-3 text-xs ${
                      i % 2 === 0 ? 'bg-slate-50/70 dark:bg-slate-800/40' : 'bg-white dark:bg-slate-900'
                    }`}
                  >
                    <span className="font-bold text-slate-800 dark:text-slate-200">{ing.name}</span>
                    <span className="font-mono font-black text-animex-blue-700 dark:text-sky-400 shrink-0">
                      {ing.quantity}
                    </span>
                  </div>
                ))}
                <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between gap-3 text-[11px] text-slate-500">
                  <span className="font-semibold">Excipients &amp; Flavored Stabilized Base</span>
                  <span className="font-mono font-bold">q.s.</span>
                </div>
              </div>
            </div>

            {/* Therapeutic Indications & Key Benefits */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-animex-orange-500" />
                  <span>Indications &amp; Key Advantages (Benefits)</span>
                </h2>
              </div>

              {product.benefits && product.benefits.length > 0 && (
                <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                  {product.benefits.map((b, i) => (
                    <li key={i} className="flex items-start gap-2.5 bg-slate-50/70 dark:bg-slate-800/40 px-3.5 py-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}

              {product.diseases && product.diseases.length > 0 && (
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                  <span className="text-[11px] font-black uppercase tracking-wider text-slate-500 block">
                    Recommended For Conditions / Symptoms:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {product.diseases.map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => onNavigateTab('disease-solutions')}
                        className="bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-[11px] font-bold px-3 py-1 rounded-full capitalize transition-colors"
                      >
                        {d.replace(/-/g, ' ')}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right 5 Cols: Dosage, Storage, Contraindications & Manufacturer Contact */}
          <div className="lg:col-span-5 space-y-6">
            {/* Species-Wise Dosage & Administration */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-6 space-y-3">
              <h2 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <Stethoscope className="w-5 h-5 text-emerald-600" />
                <span>Dosage &amp; Administration</span>
              </h2>
              <div className="bg-animex-blue-50/70 dark:bg-slate-800 border border-animex-blue-200 dark:border-slate-700 rounded-2xl p-4 space-y-2 text-xs">
                <div className="font-extrabold text-animex-blue-700 dark:text-sky-400">
                  Route: {clinical.route}
                </div>
                <p className="text-slate-800 dark:text-slate-200 font-semibold leading-relaxed text-xs sm:text-sm">
                  {product.dosage}
                </p>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                Or as directed by a Registered Veterinary Practitioner depending on animal body weight and production stage.
              </p>
            </div>

            {/* Storage, Safety Precautions & Withdrawal */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-6 space-y-3">
              <h2 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-amber-500" />
                <span>Storage, Precautions &amp; Safety</span>
              </h2>
              <div className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300">
                <div className="bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 rounded-xl p-3.5 space-y-1">
                  <div className="font-extrabold text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Storage &amp; Shelf Life</span>
                  </div>
                  <p>{product.storageInfo || 'Store in a cool, dry place away from direct sunlight below 25°C. Keep container tightly closed. Shelf Life: 24 Months.'}</p>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl p-3.5 space-y-1">
                  <div className="font-extrabold text-slate-900 dark:text-white">Directions, Precautions &amp; Disclaimer</div>
                  <p>{clinical.precautions}</p>
                </div>
              </div>
            </div>

            {/* Manufacturer & Technical Contact Desk */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-6 space-y-3">
              <h2 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <Building2 className="w-4 h-4 text-animex-blue-600" />
                <span>Manufactured &amp; Marketed By</span>
              </h2>
              <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5">
                <p className="font-black text-slate-900 dark:text-white">
                  {companyInfo?.name || 'ANIMEX Animal Health Care Private Limited'}
                </p>
                <p>{companyInfo?.address || '0208/RVN Havaldar Mala, Bahadurpur, Kopargaon Jawalke, Dist. Ahmednagar - 423605, Maharashtra, India'}</p>
                <p className="font-mono text-[11px] text-slate-500">CIN: {companyInfo?.cin || 'U46497PN2026PTC256177'}</p>
                <div className="pt-2 flex flex-wrap gap-2">
                  <a
                    href={`tel:${contactPhone.replace(/\s+/g, '')}`}
                    className="inline-flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-animex-blue-50 text-slate-800 dark:text-slate-200 px-3 py-1.5 rounded-xl font-bold border border-slate-200 dark:border-slate-700"
                  >
                    <PhoneCall className="w-3.5 h-3.5 text-animex-blue-600" />
                    <span>{contactPhone}</span>
                  </a>
                  <a
                    href={`mailto:${contactEmail}?subject=${encodeURIComponent(`Product Inquiry: ${product.title}`)}`}
                    className="inline-flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-animex-blue-50 text-slate-800 dark:text-slate-200 px-3 py-1.5 rounded-xl font-bold border border-slate-200 dark:border-slate-700"
                  >
                    <Mail className="w-3.5 h-3.5 text-animex-orange-500" />
                    <span>Email Desk</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Direct Corporate Desk / Dealer Quotation Inquiry Box */}
        <div
          ref={inquirySectionRef}
          className="bg-gradient-to-r from-animex-blue-900 via-slate-900 to-animex-blue-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl space-y-4 border border-slate-800"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-black">Request Dealer Quotation / Veterinary Inquiry</h2>
              <p className="text-xs text-slate-300">
                Selected Presentation: <strong>{currentPackLabel}</strong>
                {activePackMrp || product.mrp ? ` • Price: ${activePackMrp || cleanPriceText(product.mrp)}` : ''}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <a
                href={`tel:${contactPhone.replace(/\s+/g, '').startsWith('+') ? contactPhone.replace(/\s+/g, '') : `+91${contactPhone.replace(/\D/g, '').slice(-10)}`}`}
                className="bg-animex-orange-500 hover:bg-animex-orange-600 text-white text-xs font-extrabold px-4 py-2.5 rounded-xl flex items-center justify-center gap-1.5 shadow-md hover:scale-105 transition-all"
              >
                <PhoneCall className="w-4 h-4" />
                <span>Call Now</span>
              </a>
              <a
                href={getProductWhatsAppUrl(product, currentPackLabel, companyInfo?.phone)}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-extrabold px-4 py-2.5 rounded-xl flex items-center justify-center gap-1.5 shadow-md hover:scale-105 transition-all"
              >
                <MessageSquare className="w-4 h-4 fill-current" />
                <span>Direct WhatsApp Chat</span>
              </a>
            </div>
          </div>

          {submitted ? (
            <div className="bg-emerald-500/20 border border-emerald-400 text-emerald-200 p-4 rounded-2xl text-xs space-y-3">
              <div className="flex items-start gap-2 font-bold">
                <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                <span>
                  Inquiry for {product.title} ({currentPackLabel}) logged to ANIMEX Portal and ready on WhatsApp!
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {lastWaUrl && (
                  <a
                    href={lastWaUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold px-4 py-2 rounded-xl transition-all shadow-md"
                  >
                    <MessageSquare className="w-3.5 h-3.5 fill-current" />
                    <span>Open WhatsApp Chat Now</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setInquiryName('');
                    setInquiryPhone('');
                  }}
                  className="bg-white/10 hover:bg-white/20 text-white px-3 py-2 rounded-xl font-bold"
                >
                  Send Another
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleInquirySubmit} noValidate className="space-y-3">
              {inquiryError && (
                <p className="text-xs text-rose-200 bg-rose-500/20 border border-rose-400/40 rounded-xl px-3 py-2 flex items-center gap-2 font-bold">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{inquiryError}</span>
                </p>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={inquiryName}
                  maxLength={60}
                  onChange={(e) => {
                    setInquiryName(sanitizeAlphaText(e.target.value));
                    setInquiryError('');
                  }}
                  placeholder="Your Name / Medical Store *"
                  className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-animex-orange-500"
                />
                <div className="flex items-center bg-slate-800 border border-slate-700 rounded-xl overflow-hidden focus-within:border-animex-orange-500">
                  <span className="px-3 py-3 bg-slate-700/70 text-slate-300 text-xs font-bold">+91</span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={inquiryPhone}
                    onChange={(e) => {
                      setInquiryPhone(sanitizePhoneDigits(e.target.value));
                      setInquiryError('');
                    }}
                    placeholder="10-Digit Mobile *"
                    className="w-full bg-transparent px-3 py-3 text-xs text-white placeholder-slate-400 font-mono focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-gradient-to-r from-emerald-600 to-green-500 hover:from-emerald-500 hover:to-green-600 text-white font-black text-xs py-3 px-4 rounded-xl shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4 fill-current" />
                  <span>Send Inquiry on WhatsApp</span>
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Related Category & SubCategory Products Horizontal Carousel (No ugly scrollbar!) */}
        {relatedProducts.length > 0 && (
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-5 sm:p-7 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                  Related Products in {product.subCategory || product.category}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Other ANIMEX veterinary formulations in this category &amp; sub-category
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => scrollRelated('left')}
                  className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-animex-blue-600 hover:text-white text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 flex items-center justify-center transition-colors shadow-sm"
                  title="Scroll Left"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollRelated('right')}
                  className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-animex-blue-600 hover:text-white text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 flex items-center justify-center transition-colors shadow-sm"
                  title="Scroll Right"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div
              ref={relatedScrollRef}
              className="flex gap-4 overflow-x-auto no-scrollbar pb-1 scroll-smooth snap-x"
            >
              {relatedProducts.map((rp) => (
                <div
                  key={rp.id}
                  onClick={() => onSelectProduct(rp)}
                  className="snap-start shrink-0 w-52 sm:w-56 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/40 hover:border-animex-blue-500 hover:shadow-md transition-all cursor-pointer overflow-hidden flex flex-col group"
                >
                  <div className="h-44 bg-white p-4 border-b border-slate-100 flex items-center justify-center">
                    <img
                      src={rp.image}
                      alt={rp.title}
                      className="max-w-full max-h-full object-contain group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-3.5 flex-1 flex flex-col justify-between gap-2">
                    <div className="space-y-1">
                      <span className="inline-block text-[10px] font-extrabold text-animex-blue-600 dark:text-sky-400 bg-animex-blue-50 dark:bg-slate-800 px-2 py-0.5 rounded-md truncate max-w-full">
                        {rp.subCategory || rp.category}
                      </span>
                      <h3 className="text-xs font-extrabold text-slate-900 dark:text-white line-clamp-2 group-hover:text-animex-blue-600">
                        {rp.title}
                      </h3>
                    </div>
                    <div className="space-y-1 pt-1 border-t border-slate-100 dark:border-slate-700/70">
                      <div className="text-[11px] font-black text-emerald-700 dark:text-emerald-400">
                        Price: {getPackMrpDisplay(rp) || 'Price on Request'}
                      </div>
                      <p className="text-[10px] text-slate-400 truncate">
                        {rp.variants?.[0] || 'Standard Pack'}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Full-Screen High-Res Image Lightbox with Angle Navigation */}
      {fullImagePreview && (
        <div
          className="fixed inset-0 z-[100] bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center p-4"
          onClick={() => setFullImagePreview(false)}
        >
          <button
            type="button"
            onClick={() => setFullImagePreview(false)}
            className="fixed top-4 right-4 z-[110] p-2.5 rounded-full bg-white text-slate-900 shadow-2xl"
          >
            <X className="w-5 h-5" />
          </button>

          <div
            className="max-w-3xl w-full bg-white rounded-3xl p-4 sm:p-8 flex flex-col items-center gap-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full flex items-center justify-between text-xs font-extrabold text-slate-700">
              <span>{product.title} — {ANGLE_LABELS[activeImgIndex] || `View ${activeImgIndex + 1}`}</span>
              <span>{activeImgIndex + 1} / {galleryImages.length}</span>
            </div>
            <img
              src={currentImg}
              alt={product.title}
              className="max-h-[70vh] w-auto object-contain"
            />
            {galleryImages.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar max-w-full pt-2">
                {galleryImages.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImgIndex(idx)}
                    className={`w-14 h-14 rounded-xl border-2 p-1 bg-white shrink-0 ${
                      activeImgIndex === idx ? 'border-animex-blue-600' : 'border-slate-200'
                    }`}
                  >
                    <img src={imgUrl} alt="" className="w-full h-full object-contain" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
