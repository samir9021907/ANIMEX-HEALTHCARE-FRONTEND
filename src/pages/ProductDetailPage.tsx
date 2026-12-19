import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  FlaskConical,
  Heart,
  MapPin,
  Maximize2,
  MessageSquare,
  Package,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  Stethoscope,
  X,
} from 'lucide-react';
import { CompanyInfo, Product, ProductReview } from '../types';
import { downloadProductBrochure, getProductWhatsAppUrl } from '../utils/brochure';
import { fetchProductReviews, submitProductReview } from '../services/api';
import {
  formatIndianPhone,
  hasMinLetters,
  isValidIndianPhone,
  sanitizeAlphaText,
  sanitizePhoneDigits,
} from '../utils/validation';
import { getPackMrpDisplay, getPackPriceOnly } from '../utils/productPricing';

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
  onReviewAdded,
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

  // User-submitted Reviews & Ratings state
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewName, setReviewName] = useState('');
  const [reviewLocation, setReviewLocation] = useState('');
  const [reviewAnimalType, setReviewAnimalType] = useState('Dairy Farmer');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewStatus, setReviewStatus] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const relatedScrollRef = useRef<HTMLDivElement | null>(null);
  const reviewsSectionRef = useRef<HTMLDivElement | null>(null);
  const inquirySectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setActiveImgIndex(0);
    setSelectedPack(product.variants?.[0] || '');
    setFullImagePreview(false);
    setSubmitted(false);
    setLastWaUrl('');
    setInquiryError('');
    setReviewStatus(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [product.id]);

  useEffect(() => {
    let active = true;
    setReviewsLoading(true);
    fetchProductReviews(product.id)
      .then((list) => {
        if (active) setReviews(Array.isArray(list) ? list : []);
      })
      .finally(() => {
        if (active) setReviewsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [product.id]);

  const currentImg = galleryImages[activeImgIndex] || product.image;
  const activePackMrp = getPackPriceOnly(product, selectedPack);

  // Compute real rating strictly from submitted user reviews (no fake hardcoded defaults)
  const totalReviews = reviews.length > 0 ? reviews.length : Number(product.reviewCount || 0);
  const avgRating =
    reviews.length > 0
      ? Number((reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / reviews.length).toFixed(1))
      : Number(product.rating || 0);
  const hasRatings = totalReviews > 0 && avgRating > 0;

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
      `Hello ANIMEX Health Care,\n\nI want product inquiry / quotation for:\n- *Product:* ${product.title}\n- *Pack Size:* ${selectedPack || 'Standard Pack'}\n- *Name:* ${inquiryName.trim()}\n- *Phone:* ${formattedPhone}`
    );
    const waUrl = `https://wa.me/${waNum}?text=${msg}`;

    Promise.resolve(
      onSubmitEnquiry({
        name: inquiryName.trim(),
        phone: formattedPhone,
        subject: `Product Quote: ${product.title} (${selectedPack || 'Standard Pack'})`,
        message: `Requested Pack: ${selectedPack || 'Standard Pack'} | MRP: ${activePackMrp || product.mrp || 'On Request'} (SKU: ${product.sku})`,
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

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewStatus(null);
    if (!hasMinLetters(reviewName, 2)) {
      setReviewStatus({ type: 'error', msg: 'Please enter your full name (minimum 2 characters).' });
      return;
    }
    if (!reviewComment.trim() || reviewComment.trim().length < 8) {
      setReviewStatus({ type: 'error', msg: 'Please write at least 8 characters about your experience.' });
      return;
    }
    setReviewSubmitting(true);
    try {
      const res = await submitProductReview({
        productId: product.id,
        reviewerName: reviewName.trim(),
        location: reviewLocation.trim() || 'Maharashtra, India',
        animalType: reviewAnimalType,
        rating: reviewRating,
        comment: reviewComment.trim(),
      });
      if (res && res.success !== false && res.data) {
        setReviews((prev) => [res.data, ...prev]);
        setReviewName('');
        setReviewLocation('');
        setReviewComment('');
        setReviewRating(5);
        setReviewStatus({ type: 'success', msg: 'Thank you! Your star rating & review has been published.' });
        if (onReviewAdded) onReviewAdded();
      } else {
        setReviewStatus({ type: 'error', msg: res?.message || 'Could not save review right now.' });
      }
    } finally {
      setReviewSubmitting(false);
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
              <span>Brochure PDF</span>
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

      {/* Main Two-Column Product Showcase */}
      <div className="max-w-7xl mx-auto px-4 pt-6 space-y-10">
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-sm p-4 sm:p-6 lg:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* LEFT GALLERY: Multi-Angle Product Images ONLY (Front, Back/Composition, Top Cap & Seal) */}
            <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-4">
              <div className="flex flex-col-reverse sm:flex-row gap-3 sm:gap-4">
                {/* Vertical Thumbnails Strip (Desktop) / Horizontal (Mobile) */}
                <div className="flex sm:flex-col gap-2.5 overflow-x-auto sm:overflow-visible pb-1 sm:pb-0 sm:w-20 shrink-0">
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
                    Hover or tap angle thumbnails to view Front Studio, Composition Label &amp; Top Cap
                  </p>
                </div>
              </div>

              {/* Veterinary Trust Highlights (Quality & Advisory Only — No Delivery Service) */}
              <div className="grid grid-cols-3 gap-2.5 pt-1">
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700 flex flex-col items-center text-center gap-1">
                  <ShieldCheck className="w-5 h-5 text-animex-blue-600" />
                  <span className="text-[10px] font-extrabold text-slate-700 dark:text-slate-200">ISO &amp; GMP Certified</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700 flex flex-col items-center text-center gap-1">
                  <FlaskConical className="w-5 h-5 text-emerald-600" />
                  <span className="text-[10px] font-extrabold text-slate-700 dark:text-slate-200">Lab Assayed Batch</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700 flex flex-col items-center text-center gap-1">
                  <Stethoscope className="w-5 h-5 text-animex-orange-500" />
                  <span className="text-[10px] font-extrabold text-slate-700 dark:text-slate-200">Vet Advisory Desk</span>
                </div>
              </div>
            </div>

            {/* RIGHT DETAILS: Complete Original ANIMEX Specifications, Advantages, Dosages & User Ratings */}
            <div className="lg:col-span-6 space-y-5">
              <div className="space-y-2 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-black uppercase tracking-wider text-animex-orange-600 bg-animex-orange-50 border border-animex-orange-200 px-2.5 py-0.5 rounded-full">
                    {product.category} Specifications
                  </span>
                  <div className="flex items-center gap-1.5">
                    {product.isBestSeller && (
                      <span className="bg-amber-500 text-white text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full">
                        ★ Best Seller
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

                {product.subCategory && (
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                    Category: <strong className="text-slate-800 dark:text-slate-200">{product.category}</strong> • Sub-Category:{' '}
                    <strong className="text-animex-blue-600 dark:text-sky-400">{product.subCategory}</strong>
                  </p>
                )}

                {/* Real User Rating Row — Strictly Driven by Submitted Customer/Vet Reviews */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => reviewsSectionRef.current?.scrollIntoView({ behavior: 'smooth' })}
                    className="inline-flex items-center gap-1.5 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/60 px-3 py-1 rounded-xl text-xs font-extrabold text-amber-800 dark:text-amber-300 hover:border-amber-400 transition-colors cursor-pointer"
                  >
                    {hasRatings ? (
                      <>
                        <span>{avgRating.toFixed(1)}</span>
                        <span className="flex items-center text-amber-400">
                          {[...Array(5)].map((_, idx) => (
                            <Star
                              key={idx}
                              className={`w-3.5 h-3.5 ${
                                idx < Math.round(avgRating) ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                              }`}
                            />
                          ))}
                        </span>
                        <span className="text-slate-600 dark:text-slate-300 font-semibold">
                          ({totalReviews} User {totalReviews === 1 ? 'Review' : 'Reviews'})
                        </span>
                      </>
                    ) : (
                      <>
                        <Star className="w-3.5 h-3.5 text-amber-500" />
                        <span>No ratings yet — Click to Rate This Product</span>
                      </>
                    )}
                  </button>
                  <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 rounded-xl">
                    ✓ Veterinary Feed Supplement • Quality Tested
                  </span>
                </div>
              </div>

              {/* Dynamic Single-Pack Indicative MRP */}
              <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 space-y-1">
                <div className="flex flex-wrap items-baseline gap-3">
                  <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
                    {activePackMrp || product.mrp || 'Rate on Request'}
                  </span>
                  {selectedPack && (
                    <span className="text-xs font-extrabold text-animex-blue-700 dark:text-sky-300 bg-animex-blue-50 dark:bg-slate-800 border border-animex-blue-200 dark:border-slate-700 px-2.5 py-1 rounded-lg">
                      Selected Pack: {selectedPack}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold">
                  Indicative Veterinary MRP (Veterinary Feed Supplement). Contact nearby authorized medical / stockist or corporate desk for bulk rates.
                </p>
              </div>

              {/* Interactive Available Pack Sizes */}
              {product.variants && product.variants.length > 0 && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-black uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                      <Package className="w-4 h-4 text-animex-orange-500" />
                      <span>Available Pack Sizes:</span>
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
                              MRP {vPrice}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Target Animals */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-extrabold uppercase text-slate-500 mr-1">Target Animals:</span>
                {(product.targetAnimals || []).map((animal) => (
                  <span
                    key={animal}
                    className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-[10px] font-extrabold px-2.5 py-0.5 rounded-md uppercase"
                  >
                    {animal}
                  </span>
                ))}
              </div>

              {/* Description */}
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {product.description || product.summary}
              </p>

              {/* Key Clinical Benefits / Advantages (Restored from ANIMEX Modal) */}
              {product.benefits && product.benefits.length > 0 && (
                <div className="space-y-2 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800">
                  <h2 className="text-xs font-black uppercase text-animex-orange-600 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" />
                    <span>Key Clinical Benefits &amp; Advantages</span>
                  </h2>
                  <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                    {product.benefits.map((b, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Recommended Dosage & Directions (Restored from ANIMEX Modal) */}
              <div className="bg-animex-blue-50 dark:bg-slate-800 p-4 rounded-2xl border border-animex-blue-200 dark:border-slate-700 text-xs space-y-1">
                <span className="font-extrabold text-animex-blue-600 dark:text-sky-400 uppercase tracking-wider block">
                  Recommended Dosage &amp; Directions:
                </span>
                <p className="text-slate-700 dark:text-slate-200 font-semibold leading-relaxed">
                  {product.dosage}
                </p>
              </div>

              {/* Storage, Shelf Life & Veterinary Safety Notice (Restored from ANIMEX Modal) */}
              <div className="bg-amber-50/80 dark:bg-amber-950/20 p-4 rounded-2xl border border-amber-200/80 dark:border-amber-900/40 text-[11px] space-y-1">
                <div className="font-extrabold text-amber-800 dark:text-amber-300 uppercase tracking-wider">
                  Storage, Shelf Life &amp; Safety Notice
                </div>
                <p className="text-slate-700 dark:text-slate-300">
                  {product.storageInfo ||
                    'Store in a cool, dry place away from direct sunlight. Keep container tightly closed. Shelf Life: 24 Months.'}
                </p>
                <p className="font-bold text-amber-900 dark:text-amber-200">
                  Veterinary Feed Supplement — Not for Human or Medicinal Use. Consult a registered veterinarian for clinical cases.
                </p>
              </div>

              {/* Primary Advisory & Stockist Actions */}
              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => inquirySectionRef.current?.scrollIntoView({ behavior: 'smooth' })}
                  className="flex-1 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 text-white font-black text-xs sm:text-sm py-3.5 px-5 rounded-2xl shadow-lg flex items-center justify-center gap-2 transition-transform hover:-translate-y-0.5 cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4 fill-current" />
                  <span>Direct Inquiry on WhatsApp</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab('dealer-locator')}
                  className="bg-animex-blue-600 hover:bg-animex-blue-700 text-white font-black text-xs sm:text-sm py-3.5 px-5 rounded-2xl shadow-md flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <MapPin className="w-4 h-4" />
                  <span>Find Nearby Medical / Stockist</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Full Active Ingredients & Composition Table (Restored from ANIMEX Modal) */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-6 sm:p-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <FileText className="w-5 h-5 text-animex-blue-600" />
              <span>Active Composition (Per Serving)</span>
            </h2>
            {product.diseases && product.diseases.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Supports:</span>
                {product.diseases.map((d) => (
                  <span
                    key={d}
                    className="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full capitalize"
                  >
                    {d.replace(/-/g, ' ')}
                  </span>
                ))}
              </div>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {(product.ingredients || []).map((ing, i) => (
              <div
                key={i}
                className="bg-slate-50 dark:bg-slate-800/70 px-4 py-3 rounded-xl border border-slate-200/80 dark:border-slate-700 flex flex-col justify-between gap-1 text-xs"
              >
                <span className="font-bold text-slate-700 dark:text-slate-200">{ing.name}</span>
                <span className="font-mono font-black text-animex-orange-600 dark:text-animex-orange-400">
                  {ing.quantity}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Direct Corporate Desk / WhatsApp Inquiry Form (Restored from ANIMEX Modal) */}
        <div
          ref={inquirySectionRef}
          className="bg-gradient-to-r from-animex-blue-900 via-slate-900 to-animex-blue-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl space-y-4 border border-slate-800"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-black">Request Dealer Quotation / Product Inquiry</h2>
              <p className="text-xs text-slate-300">
                Selected Pack Size: <strong>{currentPackLabel}</strong>
                {activePackMrp || product.mrp ? ` • MRP: ${activePackMrp || product.mrp}` : ''}
              </p>
            </div>
            <a
              href={getProductWhatsAppUrl(product, currentPackLabel, companyInfo?.phone)}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-extrabold px-4 py-2.5 rounded-xl flex items-center justify-center gap-1.5 shadow-md hover:scale-105 transition-all shrink-0"
            >
              <MessageSquare className="w-4 h-4 fill-current" />
              <span>Direct WhatsApp Chat</span>
            </a>
          </div>

          {submitted ? (
            <div className="bg-emerald-500/20 border border-emerald-400 text-emerald-200 p-4 rounded-2xl text-xs space-y-3">
              <div className="flex items-start gap-2 font-bold">
                <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                <span>
                  Inquiry for {product.title} ({currentPackLabel}) saved to ANIMEX Portal and ready on WhatsApp!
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

        {/* User-Driven Ratings & Reviews Section */}
        <div
          ref={reviewsSectionRef}
          className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-6 sm:p-8 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
              <span>Customer &amp; Veterinary Reviews ({totalReviews})</span>
            </h2>
            <span className="text-xs font-extrabold text-amber-700 dark:text-amber-400">
              {hasRatings ? `User Rating: ${avgRating.toFixed(1)} / 5.0` : 'Awaiting First User Rating'}
            </span>
          </div>

          {reviewsLoading ? (
            <p className="text-xs text-slate-400">Loading reviews...</p>
          ) : reviews.length === 0 ? (
            <p className="text-xs text-slate-500">
              No reviews yet for this product. Farmers, dairy owners, and veterinarians can rate this formulation below!
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-0.5 text-amber-500">
                      {[...Array(5)].map((_, idx) => (
                        <Star
                          key={idx}
                          className={`w-3.5 h-3.5 ${
                            idx < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                          }`}
                        />
                      ))}
                    </div>
                    {rev.verified && (
                      <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-md">
                        ✓ Verified User
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">"{rev.comment}"</p>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between">
                    <strong className="text-slate-900 dark:text-white">{rev.reviewerName}</strong>
                    <span>{rev.location}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Interactive Star Rating & Review Form (Users set the rating) */}
          <form
            onSubmit={handleReviewSubmit}
            className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-black text-slate-900 dark:text-white">
                Rate This Product &amp; Share Your Experience ({reviewRating} / 5 Stars)
              </span>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((starVal) => (
                  <button
                    type="button"
                    key={starVal}
                    onClick={() => setReviewRating(starVal)}
                    className="p-0.5 hover:scale-110 transition-transform cursor-pointer"
                    title={`Give ${starVal} star${starVal > 1 ? 's' : ''}`}
                  >
                    <Star
                      className={`w-5 h-5 ${
                        starVal <= reviewRating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            {reviewStatus && (
              <div
                className={`text-xs font-bold px-3 py-2 rounded-xl ${
                  reviewStatus.type === 'success'
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                    : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30'
                }`}
              >
                {reviewStatus.msg}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              <input
                type="text"
                value={reviewName}
                onChange={(e) => setReviewName(sanitizeAlphaText(e.target.value))}
                placeholder="Your Name *"
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white"
              />
              <input
                type="text"
                value={reviewLocation}
                onChange={(e) => setReviewLocation(e.target.value)}
                placeholder="Village / Taluka / City"
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white"
              />
              <select
                value={reviewAnimalType}
                onChange={(e) => setReviewAnimalType(e.target.value)}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white"
              >
                <option value="Dairy Farmer">Dairy Farmer</option>
                <option value="Veterinary Doctor">Veterinary Doctor</option>
                <option value="Goat / Sheep Breeder">Goat / Sheep Breeder</option>
                <option value="Poultry Farmer">Poultry Farmer</option>
                <option value="Medical Store / Dealer">Medical Store / Dealer</option>
              </select>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 text-xs">
              <input
                type="text"
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share field results or how this formulation helped livestock..."
                className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white"
              />
              <button
                type="submit"
                disabled={reviewSubmitting}
                className="bg-animex-blue-600 hover:bg-animex-blue-700 text-white font-black px-5 py-2 rounded-xl transition-colors"
              >
                {reviewSubmitting ? 'Submitting...' : 'Submit Rating & Review'}
              </button>
            </div>
          </form>
        </div>

        {/* Related Category & SubCategory Products Horizontal Carousel */}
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
              className="flex gap-4 overflow-x-auto pb-2 scroll-smooth snap-x"
            >
              {relatedProducts.map((rp) => {
                const rpHasRating = Number(rp.reviewCount || 0) > 0 && Number(rp.rating || 0) > 0;
                return (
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
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-black text-emerald-700 dark:text-emerald-400">
                            {getPackMrpDisplay(rp) || 'Ask Rate'}
                          </span>
                          {rpHasRating ? (
                            <span className="flex items-center gap-0.5 text-amber-600 font-bold">
                              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                              {Number(rp.rating).toFixed(1)} ({rp.reviewCount})
                            </span>
                          ) : (
                            <span className="text-[10px] text-slate-400 font-semibold">Rate</span>
                          )}
                        </div>
                        <p className="text-[10px] text-slate-400 truncate">
                          {rp.variants?.[0] || 'Standard Pack'}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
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
              <div className="flex items-center gap-2 overflow-x-auto max-w-full pt-2">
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
