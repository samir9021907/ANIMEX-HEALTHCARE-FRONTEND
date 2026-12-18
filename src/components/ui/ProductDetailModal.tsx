import React, { useState, useEffect } from 'react';
import { Product, ProductReview, CompanyInfo } from '../../types';
import { downloadProductBrochure, getProductWhatsAppUrl } from '../../utils/brochure';
import { getPackMrpDisplay } from '../../utils/productPricing';
import { fetchProductReviews, submitProductReview } from '../../services/api';
import { SITE_CONFIG } from '../../config/siteConfig';
import {
  sanitizeAlphaText,
  sanitizePhoneDigits,
  isValidIndianPhone,
  formatIndianPhone,
  hasMinLetters
} from '../../utils/validation';
import { 
  X, 
  CheckCircle2, 
  MessageSquare, 
  Download, 
  Share2, 
  ShieldCheck, 
  Sparkles, 
  Droplet,
  Stethoscope,
  ChevronRight,
  PhoneCall,
  ZoomIn,
  ArrowLeft,
  AlertCircle,
  Heart,
  Star,
  PlayCircle,
  Send
} from 'lucide-react';

interface ProductDetailModalProps {
  product: Product | null;
  allProducts?: Product[];
  onSelectProduct?: (product: Product) => void;
  onClose: () => void;
  isWishlisted?: boolean;
  onToggleWishlist?: (product: Product) => void;
  onSubmitEnquiry?: (data: any) => Promise<any> | any;
  companyInfo?: CompanyInfo;
  onReviewAdded?: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  allProducts = [],
  onSelectProduct,
  onClose,
  isWishlisted = false,
  onToggleWishlist,
  onSubmitEnquiry,
  companyInfo,
  onReviewAdded
}) => {
  const [selectedPack, setSelectedPack] = useState<string>('');
  const [inquiryName, setInquiryName] = useState('');
  const [inquiryPhone, setInquiryPhone] = useState('');
  const [inquiryError, setInquiryError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [lastWaUrl, setLastWaUrl] = useState('');
  const [isImageFullOpen, setIsImageFullOpen] = useState(false);

  // Reviews State
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewName, setReviewName] = useState('');
  const [reviewLocation, setReviewLocation] = useState('');
  const [reviewAnimalType, setReviewAnimalType] = useState('Dairy Farmer');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewStatus, setReviewStatus] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    setSelectedPack('');
    setInquiryName('');
    setInquiryPhone('');
    setInquiryError('');
    setSubmitted(false);
    setLastWaUrl('');
    setIsImageFullOpen(false);
    setReviewStatus(null);
    if (!product?.id) {
      setReviews([]);
      return;
    }
    setReviewsLoading(true);
    fetchProductReviews(product.id)
      .then((list) => setReviews(Array.isArray(list) ? list : []))
      .finally(() => setReviewsLoading(false));
  }, [product?.id]);

  if (!product) return null;

  const currentPack = selectedPack || product.variants[0] || 'Default Pack';
  const productVideoUrl = SITE_CONFIG.productVideos[product.id] || '';
  const avgRating =
    reviews.length > 0
      ? Math.round((reviews.reduce((sum, r) => sum + Number(r.rating || 5), 0) / reviews.length) * 10) / 10
      : product.rating || 5;
  const totalReviews = reviews.length > 0 ? reviews.length : product.reviewCount || 0;

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewStatus(null);
    if (reviewName.trim().length < 2) {
      setReviewStatus({ type: 'error', msg: 'Please enter your name (min 2 characters).' });
      return;
    }
    if (reviewComment.trim().length < 8) {
      setReviewStatus({ type: 'error', msg: 'Please write at least 8 characters about your experience.' });
      return;
    }
    setSubmittingReview(true);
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
        setReviewStatus({ type: 'success', msg: 'Thank you! Your rating & review has been published.' });
        if (onReviewAdded) onReviewAdded();
      } else {
        setReviewStatus({ type: 'error', msg: res?.message || 'Could not submit review right now.' });
      }
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inquiryName.trim() || !hasMinLetters(inquiryName, 2)) {
      setInquiryError('Please enter valid name (letters only, min 2 chars).');
      return;
    }
    if (!isValidIndianPhone(inquiryPhone)) {
      setInquiryError('Please enter valid 10-digit mobile number starting with 6-9.');
      return;
    }
    setInquiryError('');
    const formattedPhone = formatIndianPhone(inquiryPhone);
    const messageText = `Hello ANIMEX Health Care,\n\nI want product inquiry / quote for:\n- *Product:* ${product.title}\n- *Pack Size:* ${currentPack}\n\n- *Name:* ${inquiryName.trim()}\n- *Phone:* ${formattedPhone}`;
    const waUrl = `https://wa.me/918999323908?text=${encodeURIComponent(messageText)}`;

    // Save inquiry lead to Neon DB / Admin Portal in background without blocking WhatsApp popup gesture
    if (onSubmitEnquiry) {
      Promise.resolve(
        onSubmitEnquiry({
          name: inquiryName.trim(),
          phone: formattedPhone,
          subject: `Bulk Quotation: ${product.title} (${currentPack})`,
          message: `Product Quotation / Bulk Pricing Request — Product: ${product.title} | Pack Size: ${currentPack} (SKU: ${product.sku})`,
          productId: product.id,
        })
      ).catch(() => {});
    }

    setLastWaUrl(waUrl);
    setSubmitted(true);

    // Launch WhatsApp synchronously inside user gesture, with <a> click fallback if popup blocker intercepts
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 w-full max-w-4xl rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-2xl relative my-2 sm:my-8 max-h-[94vh] flex flex-col">
        
        {/* Modal Top Header Bar with Back Button */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 shrink-0 gap-2">
          <button
            onClick={onClose}
            className="inline-flex items-center gap-1.5 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-animex-orange-500 font-extrabold text-xs px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm transition-all hover:scale-105"
          >
            <ArrowLeft className="w-4 h-4 text-animex-orange-500" />
            <span>Back</span>
          </button>

          <span className="text-xs font-black text-slate-500 dark:text-slate-400 hidden sm:inline-block truncate">
            {product.category} Specifications & Direct Quote
          </span>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => downloadProductBrochure(product, companyInfo)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-animex-orange-400 hover:text-animex-orange-500 transition-all"
              title="Download / Print Official PDF Brochure"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden xs:inline">Brochure</span>
            </button>
            {onToggleWishlist && (
              <button
                type="button"
                onClick={() => onToggleWishlist(product)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                  isWishlisted
                    ? 'bg-rose-500 text-white border-rose-500 shadow-sm'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-rose-400 hover:text-rose-500'
                }`}
                title={isWishlisted ? 'Saved in Favorites' : 'Save to Favorites'}
              >
                <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-white text-white' : ''}`} />
                <span>{isWishlisted ? 'Saved' : 'Save'}</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors"
              title="Close Modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto p-4 sm:p-6 md:p-8 space-y-6 sm:space-y-8">
          
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-start">
            
            {/* Left Image & Pack Selector */}
            <div className="md:col-span-5 space-y-4">
              <div 
                onClick={() => setIsImageFullOpen(true)}
                className="h-56 sm:h-72 rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 relative shadow-inner cursor-pointer group bg-white dark:bg-slate-950 p-3 flex items-center justify-center"
                title="Click to view full photo"
              >
                <img
                  src={product.image}
                  alt={product.title}
                  className="max-w-full max-h-full object-contain group-hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute top-3 left-3 bg-animex-orange-500 text-white text-[10px] font-black uppercase px-3 py-1 rounded-full shadow-md z-10">
                  {product.category}
                </span>

                <div className="absolute inset-0 bg-slate-950/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1.5 text-white text-xs font-black backdrop-blur-[2px]">
                  <ZoomIn className="w-6 h-6 animate-bounce" />
                  <span>Click for Full View</span>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-extrabold uppercase text-slate-500">Available Pack Sizes</label>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v) => (
                    <button
                      key={v}
                      onClick={() => setSelectedPack(v)}
                      className={`text-xs font-extrabold px-3 py-2 rounded-xl border transition-all ${
                        currentPack === v
                          ? 'bg-animex-blue-600 text-white border-animex-blue-600 shadow-md'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-animex-blue-400'
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Details */}
            <div className="md:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-[10px] font-extrabold uppercase text-slate-400">
                <span>SKU: {product.sku}</span>
                <span>•</span>
                <div className="flex gap-1">
                  {product.targetAnimals.map(a => (
                    <span key={a} className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded-md">
                      {a}
                    </span>
                  ))}
                </div>
              </div>

              <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white font-sans leading-tight">
                {product.title}
              </h2>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="inline-flex items-center gap-1 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/60 px-2.5 py-1 rounded-xl text-xs font-black text-amber-700 dark:text-amber-300">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span>{avgRating.toFixed(1)}</span>
                  <span className="text-slate-500 dark:text-slate-400 font-semibold">
                    ({totalReviews} {totalReviews === 1 ? 'Review' : 'Reviews'})
                  </span>
                </div>
                <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 rounded-xl">
                  ✓ Veterinary Feed Supplement • Quality Tested
                </span>
                {product.mrp && (
                  <span className="text-xs font-black text-animex-blue-700 dark:text-sky-300 bg-animex-blue-50 dark:bg-slate-800 px-3 py-1 rounded-xl border border-animex-blue-100 dark:border-slate-700">
                    Indicative MRP: {getPackMrpDisplay(product, currentPack)}
                  </span>
                )}
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {product.description}
              </p>

              {/* Key Clinical Benefits */}
              <div className="space-y-2 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                <h4 className="text-xs font-black uppercase text-animex-orange-500 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  <span>Key Clinical Benefits</span>
                </h4>
                <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                  {product.benefits.map((b, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-animex-green-500 shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Recommended Dosage */}
              <div className="bg-animex-blue-50 dark:bg-slate-800 p-3.5 rounded-2xl border border-animex-blue-200 dark:border-slate-700 text-xs space-y-1">
                <span className="font-extrabold text-animex-blue-600 dark:text-sky-400 uppercase tracking-wider block">
                  Recommended Dosage & Directions:
                </span>
                <p className="text-slate-700 dark:text-slate-300 font-medium">
                  {product.dosage}
                </p>
              </div>

              {/* Storage, Shelf Life & Veterinary Safety Notice */}
              <div className="bg-amber-50/70 dark:bg-amber-950/20 p-3.5 rounded-2xl border border-amber-200/80 dark:border-amber-900/40 text-[11px] space-y-1">
                <div className="font-extrabold text-amber-800 dark:text-amber-300 uppercase tracking-wider">
                  Storage, Shelf Life &amp; Safety Notice
                </div>
                <p className="text-slate-700 dark:text-slate-300">
                  {product.storageInfo || 'Store in a cool, dry place away from direct sunlight. Keep container tightly closed. Shelf Life: 24 Months.'}
                </p>
                <p className="font-bold text-amber-900 dark:text-amber-200">
                  Veterinary Feed Supplement — Not for Human or Medicinal Use. Consult a registered veterinarian for clinical cases.
                </p>
              </div>

            </div>

          </div>

          {/* Active Ingredients & Composition Table */}
          <div className="space-y-3 border-t border-slate-200 dark:border-slate-800 pt-6">
            <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <Stethoscope className="w-4 h-4 text-animex-blue-600" />
              <span>Active Composition (Per Serving)</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 sm:gap-3">
              {product.ingredients.map((ing, idx) => (
                <div key={idx} className="bg-slate-50 dark:bg-slate-800 p-3 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col justify-between min-w-0">
                  <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 break-words">{ing.name}</span>
                  <span className="text-xs font-black text-animex-orange-500 mt-0.5">{ing.quantity}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Inquiry Form */}
          <div className="bg-gradient-to-r from-animex-blue-900 via-slate-900 to-animex-blue-950 p-4 sm:p-6 rounded-2xl sm:rounded-3xl text-white space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="text-sm font-black font-sans">Request Dealer Quotation / Bulk Pricing</h4>
                <p className="text-[11px] text-slate-300">
                  Selected Pack Size: <strong>{currentPack}</strong>
                  {product.mrp ? ` • MRP: ${getPackMrpDisplay(product, currentPack)}` : ''}
                </p>
              </div>

              <a
                href={getProductWhatsAppUrl(product, currentPack, companyInfo?.phone)}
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
                    Inquiry for {product.title} ({currentPack}) saved to ANIMEX Portal and ready on WhatsApp!
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={lastWaUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold px-4 py-2 rounded-xl transition-all shadow-md"
                  >
                    <MessageSquare className="w-3.5 h-3.5 fill-current" />
                    <span>Open WhatsApp Chat Now</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setInquiryName('');
                      setInquiryPhone('');
                    }}
                    className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold transition-all"
                  >
                    Send Another
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                {inquiryError && (
                  <p className="text-[11px] text-rose-200 bg-rose-500/20 border border-rose-400/40 rounded-xl px-3 py-2 flex items-center gap-1.5 font-semibold">
                    <AlertCircle className="w-3.5 h-3.5 text-rose-300 shrink-0" />
                    <span>{inquiryError}</span>
                  </p>
                )}
                <form onSubmit={handleInquirySubmit} noValidate className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={inquiryName}
                    maxLength={60}
                    onChange={(e) => {
                      setInquiryName(sanitizeAlphaText(e.target.value));
                      setInquiryError('');
                    }}
                    placeholder="Your Name * (Letters)"
                    className="bg-slate-800/90 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-animex-orange-500"
                  />
                  <div className="flex items-center bg-slate-800/90 border border-slate-700 rounded-xl overflow-hidden focus-within:border-animex-orange-500">
                    <span className="px-2.5 py-2.5 bg-slate-700/60 text-slate-300 text-xs font-bold border-r border-slate-700">+91</span>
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
                      className="w-full bg-transparent px-3 py-2.5 text-xs text-white placeholder-slate-400 focus:outline-none font-mono"
                    />
                  </div>
                  <button
                    type="submit"
                    className="bg-gradient-to-r from-emerald-600 to-green-500 hover:from-emerald-500 hover:to-green-600 text-white font-extrabold text-xs py-2.5 rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5 fill-current" />
                    <span>Send Inquiry on WhatsApp</span>
                  </button>
                </form>
              </div>
            )}
          </div>

          {/* Product Demo Video Showcase (Ready for Farmer / Usage Video) */}
          <div className="border-t border-slate-200 dark:border-slate-800 pt-6 space-y-3">
            <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <PlayCircle className="w-4 h-4 text-animex-orange-500" />
              <span>Product Usage &amp; Farmer Demo Video</span>
            </h3>
            {productVideoUrl ? (
              <div className="aspect-video rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950">
                {productVideoUrl.endsWith('.mp4') || productVideoUrl.endsWith('.webm') ? (
                  <video src={productVideoUrl} controls className="w-full h-full object-cover" />
                ) : (
                  <iframe
                    src={productVideoUrl}
                    title={`${product.title} Demo`}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                )}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 p-5 flex items-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-animex-blue-50 dark:bg-slate-800 text-animex-blue-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                  <PlayCircle className="w-6 h-6" />
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400">
                  <strong className="text-slate-900 dark:text-white block">Usage &amp; Dosage Video Slot Ready</strong>
                  <span>Add your YouTube or MP4 video URL for <code>{product.id}</code> in <code>src/config/siteConfig.ts</code> when ready.</span>
                </div>
              </div>
            )}
          </div>

          {/* Customer Ratings & Verified Reviews */}
          <div className="border-t border-slate-200 dark:border-slate-800 pt-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span>Customer &amp; Veterinary Reviews ({reviews.length})</span>
              </h3>
              <span className="text-xs font-extrabold text-amber-600 dark:text-amber-400">
                Average Rating: {avgRating.toFixed(1)} / 5.0
              </span>
            </div>

            {reviewsLoading ? (
              <p className="text-xs text-slate-400">Loading reviews...</p>
            ) : reviews.length === 0 ? (
              <p className="text-xs text-slate-500">No reviews yet. Be the first farmer or veterinarian to review this formulation!</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                            className={`w-3.5 h-3.5 ${idx < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-600'}`}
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

            {/* Write a Review Form */}
            <form
              onSubmit={handleReviewSubmit}
              className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-black text-slate-900 dark:text-white">Share Your Experience / Rate This Product</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((starVal) => (
                    <button
                      type="button"
                      key={starVal}
                      onClick={() => setReviewRating(starVal)}
                      className="p-0.5 hover:scale-110 transition-transform"
                      title={`Rate ${starVal} star${starVal > 1 ? 's' : ''}`}
                    >
                      <Star
                        className={`w-4 h-4 ${
                          starVal <= reviewRating ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-600'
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
                  placeholder="Write your feedback on results, milk yield, or animal recovery... *"
                  className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white"
                />
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="bg-animex-blue-600 hover:bg-animex-blue-700 disabled:opacity-60 text-white font-bold px-4 py-2 rounded-xl flex items-center justify-center gap-1.5 shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submittingReview ? 'Submitting...' : 'Post Review'}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Related Veterinary Formulations */}
          {allProducts.length > 1 && onSelectProduct && (
            <div className="border-t border-slate-200 dark:border-slate-800 pt-6 space-y-3">
              <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider">
                Related Veterinary Formulations
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {allProducts
                  .filter((p) => p.id !== product.id)
                  .slice(0, 3)
                  .map((rel) => (
                    <button
                      type="button"
                      key={rel.id}
                      onClick={() => onSelectProduct(rel)}
                      className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 hover:border-animex-blue-500 text-left flex items-center gap-3 transition-all"
                    >
                      <img src={rel.image} alt={rel.title} className="w-12 h-12 rounded-xl object-contain bg-white p-1 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-black text-slate-900 dark:text-white truncate">{rel.title}</div>
                        <div className="text-[10px] text-slate-500 truncate">{rel.category}</div>
                      </div>
                    </button>
                  ))}
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Full Screen Image Lightbox Modal */}
      {isImageFullOpen && (
        <div 
          onClick={() => setIsImageFullOpen(false)}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-slate-950/95 backdrop-blur-xl p-4 sm:p-8 animate-in fade-in zoom-in-95 duration-200 cursor-zoom-out"
        >
          {/* Top Close Bar */}
          <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-[110] flex items-center gap-3">
            <button
              onClick={(e) => { e.stopPropagation(); setIsImageFullOpen(false); }}
              className="p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all shadow-xl hover:scale-110 border border-white/10 active:scale-95"
              title="Close Full Image View"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div 
            onClick={(e) => e.stopPropagation()} 
            className="max-w-5xl max-h-[85vh] w-full h-full flex flex-col items-center justify-center p-2 relative"
          >
            <img
              src={product.image}
              alt={product.title}
              className="max-w-full max-h-[78vh] object-contain rounded-2xl shadow-2xl border border-white/10"
            />
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 sm:gap-3 bg-slate-900/90 border border-slate-700/80 px-4 sm:px-5 py-2.5 rounded-2xl sm:rounded-full text-white text-xs sm:text-sm font-black shadow-2xl backdrop-blur-md max-w-[92vw] text-center">
              <span className="bg-animex-orange-500 text-white text-[10px] sm:text-xs px-3 py-1 rounded-full uppercase tracking-wider shrink-0">
                {product.category}
              </span>
              <span className="break-words">{product.title}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
