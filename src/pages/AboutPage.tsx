import React from 'react';
import { CompanyInfo, Product } from '../types';
import { SITE_CONFIG } from '../config/siteConfig';
import { downloadFullCatalogPdf } from '../utils/brochure';
import {
  Building2,
  ShieldCheck,
  Award,
  Users,
  MapPin,
  Factory,
  Microscope,
  Leaf,
  CheckCircle2,
  PlayCircle,
  ExternalLink,
  ArrowRight,
  FileCheck2,
  Sparkles,
  Target,
  Compass,
  HeartHandshake,
  Download,
  PhoneCall,
  MessageSquare,
  Stethoscope,
  Truck,
} from 'lucide-react';

interface CertificateItem {
  id: string;
  title: string;
  issuedBy: string;
  imageUrl: string;
}

interface AboutPageProps {
  companyInfo: CompanyInfo;
  certificates: CertificateItem[];
  products?: Product[];
  setActiveTab: (tab: string) => void;
}

const toEmbedVideoUrl = (rawUrl: string): string => {
  const url = rawUrl.trim();
  if (!url) return '';
  if (url.includes('youtube.com/embed/')) return url;
  const watchMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/|youtube\.com\/live\/)([A-Za-z0-9_-]{6,})/);
  if (watchMatch && watchMatch[1]) {
    return `https://www.youtube.com/embed/${watchMatch[1]}`;
  }
  return url;
};

const isDirectVideoUrl = (rawUrl: string): boolean => {
  const url = rawUrl.trim();
  return /\.(mp4|webm|ogg|mov)(\?|$)/i.test(url) || url.startsWith('data:video/');
};

export const AboutPage: React.FC<AboutPageProps> = ({
  companyInfo,
  certificates,
  products = [],
  setActiveTab,
}) => {
  const videoTitle = companyInfo.companyVideoTitle || SITE_CONFIG.companyVideoTitle;
  const videoItems =
    Array.isArray(companyInfo.companyVideos) && companyInfo.companyVideos.length > 0
      ? companyInfo.companyVideos
      : SITE_CONFIG.companyVideos;
  const galleryItems =
    Array.isArray(companyInfo.aboutGallery) && companyInfo.aboutGallery.length > 0
      ? companyInfo.aboutGallery
      : SITE_CONFIG.aboutGallery;
  const mapsUrl = companyInfo.socialLinks?.googleMapsUrl || SITE_CONFIG.socialLinks.googleMapsUrl;
  const cleanPhone = (companyInfo.phone || '8999323908').replace(/\D/g, '').slice(-10);

  const heroBadge = companyInfo.aboutHeroBadge || 'ROC Pune Registered • ISO 9001:2015 & GMP Formulations';
  const heroDescription =
    companyInfo.aboutHeroDescription ||
    'Headquartered in Kopargaon, Maharashtra, ANIMEX Animal Health Care Private Limited develops high bio-availability veterinary nutritional supplements, chelated mineral mixtures, hepato-protective liver tonics, and herbal uterine restoratives engineered for Indian dairy farms, poultry integrators, goat breeders, and veterinary practitioners.';

  const coreHighlights =
    Array.isArray(companyInfo.aboutHighlights) && companyInfo.aboutHighlights.length > 0
      ? companyInfo.aboutHighlights
      : [
          { label: 'Incorporation Year', value: companyInfo.incorporationDate || '2026', sub: 'ROC Pune Registered' },
          { label: 'Quality Compliance', value: 'ISO & GMP', sub: 'ISO 9001:2015 Formulations' },
          { label: 'Product Portfolio', value: `${products.length || 6} Core SKUs`, sub: 'Dairy, Goat, Poultry & Herbal' },
          { label: 'Central Dispatch Hub', value: 'Kopargaon', sub: 'Ahilyanagar, Maharashtra' },
        ];

  const storyBadge = companyInfo.aboutStoryBadge || 'Our Purpose & Story';
  const storyHeading =
    companyInfo.aboutStoryHeading || 'Empowering Dairy Farmers With Reliable, Research-Backed Animal Nutrition';
  const storyPara1 =
    companyInfo.aboutStoryPara1 ||
    "India's livestock economy depends on healthy dairy animals, resilient goats and sheep, and productive poultry flocks. Post-calving milk fever, mineral deficiencies, liver toxin stress, and seasonal anorexia directly impact rural farm profitability.";
  const storyPara2 =
    companyInfo.aboutStoryPara2 ||
    'Incorporated in Maharashtra under the Ministry of Corporate Affairs (ROC Pune), ANIMEX Animal Health Care Private Limited bridges the gap between clinical veterinary science and practical farm-gate affordability—delivering potent oral calcium gels, liquid vitamin tonics, rumenotorics, and organic chelated mineral mixtures across India.';
  const storyPill1 = companyInfo.aboutStoryPill1 || 'Veterinarian Recommended Formulas';
  const storyPill2 = companyInfo.aboutStoryPill2 || 'Fast Regional & Pan-India Dispatch';

  const visionText =
    companyInfo.aboutVision ||
    "To become one of India's most trusted veterinary nutrition and herbal animal healthcare companies—recognized by veterinarians, medical stores, and livestock producers for consistent batch quality, transparent pricing, and measurable milk and growth outcomes.";

  const missionPoints =
    Array.isArray(companyInfo.aboutMissionPoints) && companyInfo.aboutMissionPoints.length > 0
      ? companyInfo.aboutMissionPoints
      : [
          'Formulate high bio-availability calcium, mineral, and herbal supplements that prevent metabolic losses at the farm level.',
          'Build a reliable network of ethical district stockists and agro-vet retail partners with timely supply and technical guidance.',
        ];

  const qualityBadge = companyInfo.aboutQualityBadge || 'Pharmaceutical Standards';
  const qualityTitle = companyInfo.aboutQualityTitle || 'Quality, Bio-Availability & Clinical Safety';
  const qualitySubtitle =
    companyInfo.aboutQualitySubtitle ||
    'Every ANIMEX formulation follows strict veterinary nutrition standards from ingredient screening to sealed dispatch.';

  const defaultPillars = [
    {
      title: 'GMP-Grade Packaging',
      desc: 'Hygienic bottling and sealed packaging lines designed to preserve potency and shelf stability.',
    },
    {
      title: 'Chelated Nutrition',
      desc: 'Amino-acid chelated trace minerals engineered for superior rumen and intestinal absorption.',
    },
    {
      title: 'Residue-Free Actives',
      desc: 'Standardized herbal galactagogues and hepatoprotectives safe for lactating dairy animals.',
    },
    {
      title: 'Batch Traceability',
      desc: 'Clear SKU codes, composition tables, and veterinary dosage guidelines on every pack.',
    },
  ];
  const qualityPillars =
    Array.isArray(companyInfo.aboutQualityPillars) && companyInfo.aboutQualityPillars.length > 0
      ? companyInfo.aboutQualityPillars
      : defaultPillars;

  const qualitySteps =
    Array.isArray(companyInfo.aboutQualitySteps) && companyInfo.aboutQualitySteps.length > 0
      ? companyInfo.aboutQualitySteps
      : [
          {
            step: '01',
            title: 'Raw Material & Potency Assay',
            desc: 'Bio-available Calcium, organic chelated trace minerals (Cu, Zn, Mn, Co), probiotics, and standardized herbal extracts (Shatavari, Ashwagandha, Jivanti) are screened before blending.',
          },
          {
            step: '02',
            title: 'Hygienic Batch Formulation & Chelation',
            desc: 'Controlled liquid stabilization, high-density oral gel emulsification, and trace mineral micro-blending ensure uniform active concentration in every pack size.',
          },
          {
            step: '03',
            title: 'Sealed Stability & Field Verification',
            desc: 'Tamper-evident HDPE bottles, single-dose tubes, and moisture-barrier buckets carry batch SKU traceability, clinical dosage tables, and veterinarian-backed field performance.',
          },
        ];

  const galleryBadge = companyInfo.aboutGalleryBadge || 'Infrastructure & Operations';
  const galleryTitle = companyInfo.aboutGalleryTitle || 'Office, Quality & Field Gallery';
  const gallerySubtitle = companyInfo.aboutGallerySubtitle || 'Representative facility & operations showcase';

  const ctaTitle = companyInfo.aboutCtaTitle || 'Partner With ANIMEX for Territory Distribution or Dairy Herd Supply';
  const ctaSubtitle =
    companyInfo.aboutCtaSubtitle ||
    'Get official wholesale rate cards, promotional leaflets, and priority dispatch directly from our Kopargaon depot.';

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-14">
      {/* 1. Corporate Identity Hero Banner */}
      <section className="bg-gradient-to-br from-animex-blue-900 via-animex-blue-800 to-emerald-900 rounded-3xl p-6 sm:p-10 md:p-12 text-white shadow-xl border border-animex-blue-700/40 relative overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 px-3.5 py-1.5 rounded-full text-xs font-extrabold text-emerald-300">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>{heroBadge}</span>
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black font-sans tracking-tight leading-tight">
              {companyInfo.name}
            </h1>

            <p className="text-xs sm:text-base text-slate-200 leading-relaxed">
              {heroDescription}
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              <span className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/20 text-xs font-bold">
                CIN: {companyInfo.cin}
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-xs font-bold">
                Incorporated: {companyInfo.incorporationDate}
              </span>
              {companyInfo.gstin && (
                <span className="px-3 py-1.5 rounded-xl bg-amber-500/20 border border-amber-400/30 text-amber-200 text-xs font-bold">
                  GSTIN: {companyInfo.gstin}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-3">
              <button
                type="button"
                onClick={() => setActiveTab('products')}
                className="inline-flex items-center gap-2 bg-animex-orange-500 hover:bg-animex-orange-600 text-white px-5 py-3 rounded-xl text-xs sm:text-sm font-black shadow-lg transition-all"
              >
                <span>Explore Formulations</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => downloadFullCatalogPdf(products, companyInfo)}
                className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 text-white border border-white/25 px-4 py-3 rounded-xl text-xs sm:text-sm font-bold transition-all"
              >
                <Download className="w-4 h-4 text-emerald-300" />
                <span>Download Catalog PDF</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('dealer-locator')}
                className="inline-flex items-center gap-2 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-400/30 px-4 py-3 rounded-xl text-xs sm:text-sm font-bold transition-all"
              >
                <span>Partner With Us</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3.5">
            {coreHighlights.map((item, idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4 space-y-1"
              >
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-sky-200 block">
                  {item.label}
                </span>
                <div className="text-lg sm:text-2xl font-black text-white">{item.value}</div>
                <span className="text-[11px] text-emerald-200/90 block">{item.sub}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Company Story, Vision & Mission */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider text-animex-blue-700 dark:text-sky-400 bg-animex-blue-50 dark:bg-sky-950/50 px-3 py-1.5 rounded-full">
            <HeartHandshake className="w-4 h-4" />
            <span>{storyBadge}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white leading-snug">
            {storyHeading}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {storyPara1}
          </p>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {storyPara2}
          </p>
          <div className="grid grid-cols-2 gap-3 pt-2">
            {[
              { icon: Stethoscope, label: storyPill1 },
              { icon: Truck, label: storyPill2 },
            ].map((pill, idx) => {
              const Icon = pill.icon;
              return (
                <div
                  key={idx}
                  className="flex items-center gap-2 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200"
                >
                  <Icon className="w-4 h-4 text-animex-green-600 shrink-0" />
                  <span>{pill.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-6 space-y-5 flex flex-col justify-between">
          <div className="bg-gradient-to-br from-sky-50 to-white dark:from-slate-900 dark:to-slate-900 rounded-3xl p-6 border border-sky-200/80 dark:border-slate-800 shadow-sm space-y-2.5 flex-1">
            <div className="flex items-center gap-2.5 text-animex-blue-700 dark:text-sky-400 font-black text-sm uppercase tracking-wider">
              <Compass className="w-5 h-5" />
              <span>Our Vision</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {visionText}
            </p>
          </div>

          <div className="bg-gradient-to-br from-emerald-50 to-white dark:from-slate-900 dark:to-slate-900 rounded-3xl p-6 border border-emerald-200/80 dark:border-slate-800 shadow-sm space-y-2.5 flex-1">
            <div className="flex items-center gap-2.5 text-animex-green-700 dark:text-emerald-400 font-black text-sm uppercase tracking-wider">
              <Target className="w-5 h-5" />
              <span>Our Mission</span>
            </div>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
              {missionPoints.map((pt, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 3. Board of Directors & Registered Headquarters */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5 text-animex-blue-700 dark:text-sky-400 font-black text-sm uppercase tracking-wider">
            <Users className="w-5 h-5" />
            <span>Board of Directors</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Executive leadership overseeing product quality, veterinary channel growth, and corporate governance.
          </p>
          <div className="space-y-3">
            {companyInfo.directors.map((dir, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 flex items-center justify-between gap-3"
              >
                <div>
                  <h3 className="text-sm font-black text-slate-900 dark:text-white">{dir.name}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold mt-0.5">
                    {dir.designation} • Appointed {dir.dateOfAppointment}
                  </p>
                </div>
                <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-lg bg-animex-blue-50 dark:bg-slate-900 text-animex-blue-700 dark:text-sky-300 border border-animex-blue-100 dark:border-slate-700 shrink-0">
                  DIN: {dir.din}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5 text-animex-green-700 dark:text-emerald-400 font-black text-sm uppercase tracking-wider">
              <Building2 className="w-5 h-5" />
              <span>Corporate Registration &amp; Headquarters</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700">
                <span className="text-[10px] font-extrabold uppercase text-slate-400 block">Registrar of Companies</span>
                <strong className="text-slate-900 dark:text-white mt-0.5 block">
                  {companyInfo.roc} ({companyInfo.classOfCompany})
                </strong>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700">
                <span className="text-[10px] font-extrabold uppercase text-slate-400 block">Primary Business Activity</span>
                <strong className="text-slate-900 dark:text-white mt-0.5 block">{companyInfo.activity}</strong>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-animex-blue-50/70 dark:bg-slate-800/60 border border-animex-blue-100 dark:border-slate-700 flex items-start gap-3 text-xs">
              <MapPin className="w-5 h-5 text-animex-orange-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <strong className="text-slate-900 dark:text-white block">Registered Office &amp; Distribution Depot</strong>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{companyInfo.address}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-animex-blue-600 hover:bg-animex-blue-700 text-white text-xs font-bold shadow-sm transition-colors"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>View Location on Google Maps</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <button
              type="button"
              onClick={() => setActiveTab('contact')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-white text-xs font-bold border border-slate-200 dark:border-slate-700 transition-colors"
            >
              <span>Contact Corporate Desk</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* 4. Quality & Manufacturing Pillars + 3-Step Assurance Process */}
      <section className="space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-extrabold uppercase tracking-widest text-animex-green-700 dark:text-emerald-400 bg-animex-green-50 dark:bg-emerald-950/50 px-3 py-1 rounded-full">
            {qualityBadge}
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            {qualityTitle}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            {qualitySubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {qualityPillars.map((item, idx) => {
            const pillarStyles = [
              { icon: Factory, color: 'bg-animex-blue-50 text-animex-blue-700 dark:bg-sky-950/40 dark:text-sky-400' },
              { icon: Microscope, color: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400' },
              { icon: Leaf, color: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400' },
              { icon: CheckCircle2, color: 'bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-400' },
            ];
            const style = pillarStyles[idx % pillarStyles.length];
            const Icon = style.icon;
            return (
              <div
                key={idx}
                className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3"
              >
                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${style.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-black text-slate-900 dark:text-white">{item.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
          {qualitySteps.map((q) => (
            <div
              key={q.step}
              className="rounded-3xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 p-5 space-y-2"
            >
              <span className="text-xs font-black text-animex-orange-600">STEP {q.step}</span>
              <h3 className="text-sm font-black text-slate-900 dark:text-white">{q.title}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{q.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Company & Product Video Showcase Grid (6 Videos Above Gallery) */}
      <section className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-animex-blue-700 dark:text-sky-400">
              Corporate &amp; Field Video Gallery ({videoItems.length} Videos)
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-0.5">
              {videoTitle}
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-3 py-1.5 rounded-full self-start">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Lab, Manufacturing &amp; Farm Demos</span>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {videoItems.map((vid) => {
            const rawUrl = String(vid.url || '').trim();
            const isDirect = isDirectVideoUrl(rawUrl);
            const finalSrc = isDirect ? rawUrl : toEmbedVideoUrl(rawUrl);
            return (
              <div
                key={vid.id}
                className="bg-slate-50 dark:bg-slate-950/70 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col"
              >
                <div className="aspect-video overflow-hidden bg-slate-950 relative">
                  {isDirect ? (
                    <video
                      src={finalSrc}
                      poster={vid.poster || SITE_CONFIG.heroImages.slide1}
                      controls
                      playsInline
                      preload="metadata"
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  ) : (
                    <iframe
                      src={finalSrc}
                      title={vid.title}
                      className="absolute inset-0 w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  )}
                  <span className="absolute top-2.5 left-2.5 bg-animex-blue-700/90 backdrop-blur-sm text-white text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full pointer-events-none">
                    {vid.badge}
                  </span>
                </div>
                <div className="p-4 space-y-1 flex-1">
                  <h3 className="text-sm font-black text-slate-900 dark:text-white leading-snug">{vid.title}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{vid.caption}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. Facility & Field Photo Gallery */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-animex-orange-600">
              {galleryBadge}
            </span>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mt-0.5">
              {galleryTitle}
            </h2>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {gallerySubtitle}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {galleryItems.map((item) => (
            <div
              key={item.id}
              className="bg-white dark:bg-slate-900 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-lg transition-all"
            >
              <div className="h-44 overflow-hidden relative">
                <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                <span className="absolute top-3 left-3 bg-animex-blue-700 text-white text-[10px] font-black uppercase px-2.5 py-1 rounded-full">
                  {item.badge}
                </span>
              </div>
              <div className="p-4 space-y-1">
                <h3 className="text-sm font-black text-slate-900 dark:text-white">{item.title}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{item.caption}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. Certifications & Compliance */}
      {certificates.length > 0 && (
        <section className="space-y-5">
          <div className="flex items-center gap-2">
            <FileCheck2 className="w-5 h-5 text-animex-blue-600" />
            <h2 className="text-2xl font-black text-slate-900 dark:text-white">
              Registrations &amp; Quality Certifications
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {certificates.map((cert) => (
              <div
                key={cert.id}
                className="bg-white dark:bg-slate-900 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col"
              >
                <div className="h-40 overflow-hidden bg-slate-100 dark:bg-slate-800 relative">
                  <img src={cert.imageUrl} alt={cert.title} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/70 to-transparent flex items-end p-4">
                    <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase bg-emerald-500 text-white px-2.5 py-1 rounded-full">
                      <Award className="w-3 h-3" />
                      <span>Verified Record</span>
                    </span>
                  </div>
                </div>
                <div className="p-5 space-y-1">
                  <h3 className="text-sm font-black text-slate-900 dark:text-white">{cert.title}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{cert.issuedBy}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 8. Corporate & Dealership Call-to-Action */}
      <section className="rounded-3xl bg-gradient-to-r from-animex-blue-800 via-animex-blue-700 to-emerald-800 p-6 sm:p-10 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
        <div className="space-y-2 text-center md:text-left">
          <h2 className="text-xl sm:text-2xl font-black">
            {ctaTitle}
          </h2>
          <p className="text-xs sm:text-sm text-sky-100 max-w-2xl">
            {ctaSubtitle}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('dealer-locator')}
            className="px-5 py-3 rounded-xl bg-animex-orange-500 hover:bg-animex-orange-600 text-white text-xs sm:text-sm font-black shadow-lg transition-all"
          >
            Apply for Dealership
          </button>
          <a
            href={`tel:+91${cleanPhone}`}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs sm:text-sm font-bold transition-all"
          >
            <PhoneCall className="w-4 h-4" />
            <span>+91 {cleanPhone}</span>
          </a>
        </div>
      </section>
    </div>
  );
};
