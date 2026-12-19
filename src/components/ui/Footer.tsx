import React, { useState, useMemo, useEffect } from 'react';
import { BrandLogo } from './BrandLogo';
import { useLanguage } from '../../context/LanguageContext';
import { isValidEmail, sanitizeEmailInput } from '../../utils/validation';
import { submitEnquiry } from '../../services/api';
import { COMPANY_DETAILS } from '../../data/seedData';
import { SITE_CONFIG } from '../../config/siteConfig';
import { downloadFullCatalogPdf } from '../../utils/brochure';
import { Category, Product, CompanyInfo } from '../../types';
import { 
  Phone, 
  Mail, 
  MapPin, 
  ArrowRight, 
  CheckCircle2, 
  ShieldAlert, 
  Award,
  Send,
  MessageSquare,
  Building2,
  X,
  FileText,
  ShieldCheck,
  Download,
  Youtube,
  Instagram,
  Facebook,
  Smartphone,
  Monitor,
  Share
} from 'lucide-react';

interface FooterProps {
  setActiveTab: (tab: string) => void;
  categories?: Category[];
  products?: Product[];
  setSelectedCategory?: (cat: string) => void;
  setSelectedAnimal?: (animal: string) => void;
  setSelectedDisease?: (disease: string) => void;
  companyInfo?: CompanyInfo;
}

export const Footer: React.FC<FooterProps> = ({
  setActiveTab,
  categories = [],
  products = [],
  setSelectedCategory,
  setSelectedAnimal,
  setSelectedDisease,
  companyInfo = COMPANY_DETAILS as CompanyInfo,
}) => {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);
  const [appInstallModal, setAppInstallModal] = useState<'android' | 'ios' | null>(null);
  const [canPromptInstall, setCanPromptInstall] = useState<boolean>(
    typeof window !== 'undefined' && Boolean((window as any).__animexDeferredPrompt)
  );
  const [appInstalledNotice, setAppInstalledNotice] = useState<boolean>(false);
  const { t } = useLanguage();

  useEffect(() => {
    const onReady = () => setCanPromptInstall(true);
    const onInstalled = () => {
      setCanPromptInstall(false);
      setAppInstalledNotice(true);
    };
    window.addEventListener('animex-pwa-ready', onReady);
    window.addEventListener('animex-pwa-installed', onInstalled);
    return () => {
      window.removeEventListener('animex-pwa-ready', onReady);
      window.removeEventListener('animex-pwa-installed', onInstalled);
    };
  }, []);

  const handleAndroidAppInstall = async () => {
    const deferred = (window as any).__animexDeferredPrompt;
    if (deferred && typeof deferred.prompt === 'function') {
      try {
        await deferred.prompt();
        const choice = await deferred.userChoice;
        if (choice?.outcome === 'accepted') {
          (window as any).__animexDeferredPrompt = null;
          setCanPromptInstall(false);
          setAppInstalledNotice(true);
          return;
        }
      } catch {}
    }
    setAppInstallModal('android');
  };

  const navigateAndScroll = (tab: string) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const socialLinks = {
    ...SITE_CONFIG.socialLinks,
    ...(companyInfo.socialLinks || {}),
  };

  const handleCategoryClick = (categoryName: string) => {
    if (setSelectedCategory) setSelectedCategory(categoryName);
    if (setSelectedAnimal) setSelectedAnimal('ALL');
    if (setSelectedDisease) setSelectedDisease('ALL');
    navigateAndScroll('products');
  };

  const handleAnimalClick = (animalId: string) => {
    if (setSelectedAnimal) setSelectedAnimal(animalId);
    if (setSelectedCategory) setSelectedCategory('ALL');
    if (setSelectedDisease) setSelectedDisease('ALL');
    navigateAndScroll('products');
  };

  const footerCategories = useMemo(() => {
    const base = categories.map((c) => c.name);
    const dynamic = products
      .flatMap((p) => String(p.category || '').split(','))
      .map((s) => s.trim())
      .filter(Boolean);
    const merged = Array.from(new Set([...base, ...dynamic]));
    return merged.length > 0
      ? merged
      : [
          'Calcium Supplements',
          'Rumen & Gut Health',
          'Liver Tonics',
          'Mineral Mixtures',
          'Uterine & Fertility Boosters',
          'Poultry Supplements',
          'Goat & Sheep Nutrition',
          'Herbal Veterinary Products',
        ];
  }, [categories, products]);

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = newsletterEmail.trim();
    if (!isValidEmail(cleanEmail)) {
      setEmailError('Please enter a valid email address.');
      return;
    }
    setEmailError('');
    setIsSubscribing(true);
    try {
      const res = await submitEnquiry({
        name: 'Newsletter Subscriber',
        phone: 'Website Footer',
        email: cleanEmail,
        message: 'FOOTER_NEWSLETTER_SUBSCRIPTION'
      });

      if (!res || res.success === false) {
        setEmailError('Could not subscribe right now. Please try again shortly.');
        return;
      }

      const existing = JSON.parse(localStorage.getItem('animex_newsletter_subscribers') || '[]');
      const alreadyExists = Array.isArray(existing) && existing.some((item: any) => item.email?.toLowerCase() === cleanEmail.toLowerCase());
      if (!alreadyExists) {
        existing.unshift({ id: `sub-${Date.now()}`, email: cleanEmail, date: new Date().toLocaleDateString('en-IN'), status: 'SUBSCRIBED' });
        localStorage.setItem('animex_newsletter_subscribers', JSON.stringify(existing));
      }

      setSubscribed(true);
      setNewsletterEmail('');
      setTimeout(() => setSubscribed(false), 6000);
    } catch (err) {
      console.error(err);
      setEmailError('Server unreachable. Please try again.');
    } finally {
      setIsSubscribing(false);
    }
  };

  const speciesList = [
    { id: 'COW', label: t('animalCOW') },
    { id: 'BUFFALO', label: t('animalBUFFALO') },
    { id: 'GOAT', label: t('animalGOAT') },
    { id: 'SHEEP', label: t('animalSHEEP') },
    { id: 'POULTRY', label: t('animalPOULTRY') },
    { id: 'HORSE', label: t('animalHORSE') },
    { id: 'CAMEL', label: t('animalCAMEL') },
    { id: 'PIG', label: t('animalPIG') },
    { id: 'PET', label: t('animalPET') },
  ];

  return (
    <footer className="bg-gradient-to-b from-slate-900 via-animex-blue-950 to-slate-950 text-slate-300 pt-12 sm:pt-16 pb-8 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 sm:gap-10 pb-10 sm:pb-12 border-b border-slate-800/80">
        
        {/* Brand Overview & Certification */}
        <div className="lg:col-span-2 space-y-4">
          <BrandLogo size="lg" className="text-white" />
          
          <p className="text-xs text-slate-400 leading-relaxed font-sans max-w-md">
            {t('footerAboutText')}
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <div className="flex items-center gap-2 bg-animex-blue-900/60 border border-animex-blue-600/40 px-3 py-1.5 rounded-lg text-xs font-semibold text-sky-300">
              <Award className="w-4 h-4 text-animex-orange-500" />
              <span>GMP Certified Plant</span>
            </div>
            <div className="flex items-center gap-2 bg-animex-blue-900/60 border border-animex-blue-600/40 px-3 py-1.5 rounded-lg text-xs font-semibold text-sky-300">
              <CheckCircle2 className="w-4 h-4 text-animex-green-500" />
              <span>ISO 9001:2015</span>
            </div>
            <div className="flex items-center gap-2 bg-slate-800/80 border border-slate-700 px-3 py-1.5 rounded-lg text-[11px] font-semibold text-slate-300">
              <Building2 className="w-3.5 h-3.5 text-amber-400" />
              <span>CIN: {companyInfo.cin}</span>
            </div>
            {companyInfo.gstin && (
              <div className="flex items-center gap-2 bg-slate-800/80 border border-slate-700 px-3 py-1.5 rounded-lg text-[11px] font-semibold text-emerald-300">
                <span>GSTIN: {companyInfo.gstin}</span>
              </div>
            )}
          </div>

          <div className="pt-2 text-xs text-slate-400 space-y-1.5">
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-animex-orange-500 shrink-0 mt-0.5" />
              <span>{companyInfo.address}</span>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Phone className="w-4 h-4 text-animex-green-500 shrink-0" />
              <span>Helpline:</span>
              <a
                href={`tel:+91${(companyInfo.phone || '8999323908').replace(/\D/g, '').slice(-10)}`}
                className="hover:text-white transition-colors font-semibold"
              >
                +91 {(companyInfo.phone || '8999323908').replace(/^\+?91\s*/, '')}
              </a>
            </div>
            <div className="flex items-center gap-2 min-w-0">
              <Mail className="w-4 h-4 text-animex-blue-500 shrink-0" />
              <a
                href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(companyInfo.email)}&su=${encodeURIComponent('ANIMEX Product / Dealership Inquiry')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="break-all hover:text-white transition-colors"
                title="Send Email via Gmail"
              >
                {companyInfo.email}
              </a>
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => navigateAndScroll('about')}
                className="text-[11px] font-bold text-sky-300 hover:underline"
              >
                About ANIMEX →
              </button>
              <span className="text-slate-600">•</span>
              <a
                href={socialLinks.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] font-bold text-emerald-300 hover:underline"
              >
                Google Maps Location →
              </a>
            </div>
            <div className="pt-2 space-y-2">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                Connect &amp; Follow Us
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={`https://wa.me/91${(companyInfo.phone || '8999323908').replace(/\D/g, '').slice(-10)}?text=Hello%20ANIMEX%20Animal%20Health%20Care,%20I%20would%20like%20to%20connect.`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                  title="Chat with ANIMEX on WhatsApp"
                  className="w-9 h-9 rounded-xl bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/30 flex items-center justify-center transition-colors"
                >
                  <MessageSquare className="w-4 h-4" />
                </a>
                {socialLinks.instagram && (
                  <a
                    href={socialLinks.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    title="ANIMEX Instagram"
                    className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-pink-600 text-slate-200 hover:text-white border border-slate-700 flex items-center justify-center transition-colors"
                  >
                    <Instagram className="w-4 h-4" />
                  </a>
                )}
                {socialLinks.facebook && (
                  <a
                    href={socialLinks.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Facebook"
                    title="ANIMEX Facebook"
                    className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-blue-600 text-slate-200 hover:text-white border border-slate-700 flex items-center justify-center transition-colors"
                  >
                    <Facebook className="w-4 h-4" />
                  </a>
                )}
                {socialLinks.youtube && (
                  <a
                    href={socialLinks.youtube}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="YouTube"
                    title="ANIMEX YouTube Channel"
                    className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-rose-600 text-slate-200 hover:text-white border border-slate-700 flex items-center justify-center transition-colors"
                  >
                    <Youtube className="w-4 h-4" />
                  </a>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => downloadFullCatalogPdf(products, companyInfo)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-animex-blue-600 text-slate-200 hover:text-white text-[11px] font-bold border border-slate-700 transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Catalog PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);
                    if (isIOS) setAppInstallModal('ios');
                    else handleAndroidAppInstall();
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-extrabold border border-emerald-500/40 transition-colors cursor-pointer shadow-sm"
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Download App</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Product Categories (Clickable Filters) */}
        <div className="space-y-3">
          <h4 className="text-sm font-extrabold uppercase tracking-wider text-white border-b border-animex-orange-500/40 pb-1.5 inline-block">
            {t('navProducts')}
          </h4>
          <ul className="space-y-2 text-xs">
            {footerCategories.map((cat) => (
              <li key={cat}>
                <button
                  type="button"
                  onClick={() => handleCategoryClick(cat)}
                  className="hover:text-animex-orange-400 transition-colors flex items-center gap-1.5 text-slate-400 text-left cursor-pointer"
                >
                  <ArrowRight className="w-3 h-3 text-animex-orange-500 shrink-0" />
                  <span>{cat}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Target Animal Categories (Clickable Filters) */}
        <div className="space-y-3">
          <h4 className="text-sm font-extrabold uppercase tracking-wider text-white border-b border-animex-green-500/40 pb-1.5 inline-block">
            {t('categoriesTitle')}
          </h4>
          <ul className="space-y-2 text-xs text-slate-400">
            {speciesList.map((species) => (
              <li key={species.id}>
                <button
                  type="button"
                  onClick={() => handleAnimalClick(species.id)}
                  className="hover:text-animex-green-400 transition-colors flex items-center gap-1.5 text-slate-400 text-left cursor-pointer"
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-animex-green-500 shrink-0" />
                  <span>{species.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Newsletter, Dealer Application & WhatsApp Desk */}
        <div className="space-y-4">
          <h4 className="text-sm font-extrabold uppercase tracking-wider text-white border-b border-animex-blue-500/40 pb-1.5 inline-block">
            {t('dealerTitle')}
          </h4>
          <p className="text-xs text-slate-400">
            Subscribe to veterinary health updates, seasonal livestock advice, and new product releases.
          </p>

          <form onSubmit={handleNewsletter} className="space-y-2">
            <div className="relative">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => {
                  setNewsletterEmail(sanitizeEmailInput(e.target.value));
                  if (emailError) setEmailError('');
                }}
                placeholder="Enter email address..."
                className="w-full bg-slate-800/80 border border-slate-700 rounded-xl px-3.5 py-2.5 pr-12 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-animex-orange-500 transition-colors"
              />
              <button
                type="submit"
                disabled={isSubscribing}
                aria-label="Subscribe newsletter"
                className="absolute right-1 top-1 bottom-1 bg-animex-orange-500 hover:bg-animex-orange-600 disabled:opacity-60 text-white px-3 rounded-lg flex items-center justify-center transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
            {emailError && (
              <p className="text-[10px] text-rose-400 font-semibold">{emailError}</p>
            )}
            {subscribed ? (
              <div className="bg-emerald-500/20 border border-emerald-500/50 text-emerald-400 p-3 rounded-xl text-xs font-bold flex items-center gap-2 animate-in fade-in duration-200">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                <span>✓ Subscribed successfully! You will now receive ANIMEX product &amp; catalog updates.</span>
              </div>
            ) : null}
          </form>

          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={() => navigateAndScroll('dealer-locator')}
              className="w-full bg-gradient-to-r from-animex-blue-600 to-animex-blue-700 hover:from-animex-blue-500 hover:to-animex-blue-600 text-white text-xs font-bold py-2.5 px-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
            >
              <ShieldAlert className="w-4 h-4 text-animex-orange-400 shrink-0" />
              <span>{t('becomeDealerTitle')}</span>
            </button>

            <a
              href={`https://wa.me/91${(companyInfo.phone || '8999323908').replace(/\D/g, '').slice(-10)}?text=Hello%20ANIMEX%20Team,%20I%20want%20product%20and%20dealership%20details.`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 text-xs font-bold py-2.5 px-4 rounded-xl transition-all flex items-center justify-center gap-2"
            >
              <MessageSquare className="w-4 h-4 shrink-0" />
              <span>WhatsApp Order Desk</span>
            </a>
          </div>
        </div>
      </div>

      {/* Go Mobile / App Install Strip (Android App, iOS App & Mobile Site) */}
      <div className="max-w-7xl mx-auto px-4 py-5 border-b border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-black uppercase tracking-wider text-slate-300 mr-1">
            Go Mobile
          </span>

          <button
            type="button"
            onClick={() => setAppInstallModal('ios')}
            className="inline-flex items-center gap-2.5 bg-slate-800/90 hover:bg-slate-800 border border-slate-700 hover:border-slate-500 text-white px-3.5 py-2 rounded-xl transition-all cursor-pointer text-left"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current text-white shrink-0" aria-hidden="true">
              <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
            </svg>
            <div>
              <div className="text-[9px] uppercase tracking-wider text-slate-400 leading-none">Download on</div>
              <div className="text-xs font-extrabold text-white leading-tight">iOS App</div>
            </div>
          </button>

          <button
            type="button"
            onClick={handleAndroidAppInstall}
            className="inline-flex items-center gap-2.5 bg-slate-800/90 hover:bg-slate-800 border border-slate-700 hover:border-emerald-500/60 text-white px-3.5 py-2 rounded-xl transition-all cursor-pointer text-left"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
              <path fill="#34A853" d="M3.6 2.4c-.3.3-.5.8-.5 1.4v16.4c0 .6.2 1.1.5 1.4l.1.1 9.2-9.2v-.2L3.7 2.3l-.1.1z" />
              <path fill="#FBBC05" d="M16 15.6l-3.1-3.1v-.2L16 9.2l.1.1 3.6 2.1c1 .6 1 1.6 0 2.1l-3.6 2.1H16z" />
              <path fill="#EA4335" d="M16.1 15.5L12.9 12.3 3.6 21.6c.3.4.9.4 1.6 0l10.9-6.1z" />
              <path fill="#4285F4" d="M16.1 9.3L5.2 3.1c-.7-.4-1.3-.3-1.6.1l9.3 9.2 3.2-3.1z" />
            </svg>
            <div>
              <div className="text-[9px] uppercase tracking-wider text-slate-400 leading-none">
                {canPromptInstall ? 'Install Now' : 'Get it on'}
              </div>
              <div className="text-xs font-extrabold text-white leading-tight">Android App</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigateAndScroll('products')}
            className="inline-flex items-center gap-2.5 bg-slate-800/90 hover:bg-slate-800 border border-slate-700 hover:border-sky-500/60 text-white px-3.5 py-2 rounded-xl transition-all cursor-pointer text-left"
          >
            <Monitor className="w-5 h-5 text-sky-400 shrink-0" />
            <div>
              <div className="text-[9px] uppercase tracking-wider text-slate-400 leading-none">Visit</div>
              <div className="text-xs font-extrabold text-white leading-tight">Mobile Site</div>
            </div>
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);
            if (isIOS) setAppInstallModal('ios');
            else handleAndroidAppInstall();
          }}
          className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 rounded-xl font-extrabold text-xs shadow-md transition-all cursor-pointer shrink-0"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>{appInstalledNotice ? 'ANIMEX App Installed' : 'Download App'}</span>
        </button>
      </div>

      {/* Bottom Disclaimer & Copyright */}
      <div className="max-w-7xl mx-auto px-4 pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-[11px] text-slate-500 text-center md:text-left">
        <div>
          © {new Date().getFullYear()} {t('rightsReserved')} • ROC Pune Registered
        </div>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setLegalModal('privacy')}
            className="hover:text-slate-300 transition-colors cursor-pointer"
          >
            Privacy Policy
          </button>
          <span>•</span>
          <button
            type="button"
            onClick={() => setLegalModal('terms')}
            className="hover:text-slate-300 transition-colors cursor-pointer"
          >
            Terms of Service
          </button>
        </div>
      </div>

      {/* Install ANIMEX Mobile App Modal (Android & iOS PWA) */}
      {appInstallModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-5 sm:p-6 space-y-4 shadow-2xl text-slate-200">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <img src="/icons/icon-192.png" alt="ANIMEX Vet App" className="w-9 h-9 rounded-xl bg-white p-0.5" />
                <div>
                  <div className="font-black text-white text-sm">ANIMEX Vet Mobile App</div>
                  <div className="text-[11px] text-emerald-400 font-semibold">
                    {appInstallModal === 'ios' ? 'iPhone & iPad (iOS App)' : 'Android Phone / Chrome App'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAppInstallModal(null)}
                aria-label="Close app install guide"
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {appInstallModal === 'android' ? (
              <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
                <p>
                  Install <strong className="text-white">ANIMEX Animal Health Care</strong> directly on your Android home screen with zero Play Store wait:
                </p>
                <ol className="space-y-2 bg-slate-800/70 border border-slate-700 rounded-xl p-3.5 list-decimal list-inside">
                  <li>Open this site in <strong>Google Chrome</strong> on Android.</li>
                  <li>Tap the <strong>⋮ (3 dots)</strong> menu in the top-right corner.</li>
                  <li>Select <strong>&ldquo;Install app&rdquo;</strong> or <strong>&ldquo;Add to Home screen&rdquo;</strong>.</li>
                  <li>Tap <strong>Install</strong> — the ANIMEX App icon will appear on your phone!</li>
                </ol>
                {canPromptInstall && (
                  <button
                    type="button"
                    onClick={handleAndroidAppInstall}
                    className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-black py-2.5 rounded-xl flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Install ANIMEX App Now</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
                <p>
                  Install <strong className="text-white">ANIMEX Vet App</strong> on your iPhone or iPad directly from Safari:
                </p>
                <ol className="space-y-2 bg-slate-800/70 border border-slate-700 rounded-xl p-3.5 list-decimal list-inside">
                  <li>Open this link in <strong>Apple Safari</strong> on your iPhone/iPad.</li>
                  <li className="inline-flex items-center gap-1 flex-wrap">
                    Tap the <strong>Share</strong> icon (<Share className="w-3.5 h-3.5 inline text-sky-400" />) at the bottom bar.
                  </li>
                  <li>Scroll down and tap <strong>&ldquo;Add to Home Screen&rdquo;</strong>.</li>
                  <li>Tap <strong>Add</strong> in the top-right corner to launch as a full-screen iOS App!</li>
                </ol>
              </div>
            )}

            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => setAppInstallModal(appInstallModal === 'android' ? 'ios' : 'android')}
                className="text-[11px] font-bold text-sky-400 hover:underline cursor-pointer"
              >
                {appInstallModal === 'android' ? 'Switch to iOS Instructions →' : 'Switch to Android Instructions →'}
              </button>
              <button
                type="button"
                onClick={() => setAppInstallModal(null)}
                className="px-4 py-2 rounded-xl bg-animex-orange-500 hover:bg-animex-orange-600 text-white text-xs font-bold cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Privacy Policy / Terms Modal */}
      {legalModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-5 sm:p-6 space-y-4 shadow-2xl text-slate-200">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 font-black text-white text-sm">
                {legalModal === 'privacy' ? (
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                ) : (
                  <FileText className="w-5 h-5 text-animex-orange-400" />
                )}
                <span>
                  {legalModal === 'privacy'
                    ? 'Privacy Policy — ANIMEX Animal Health Care Pvt. Ltd.'
                    : 'Terms of Service & Veterinary Disclaimer'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {legalModal === 'privacy' ? (
              <div className="text-xs text-slate-300 space-y-2.5 leading-relaxed max-h-[60vh] overflow-y-auto pr-1">
                <p className="text-[11px] text-slate-400 font-semibold">Effective Date: 01 June 2026</p>
                <p>
                  <strong className="text-white">{companyInfo.name}</strong> (CIN: {companyInfo.cin}) respects
                  farmer, veterinary practitioner, and dealer privacy under applicable Indian data protection laws.
                </p>
                <p>
                  <strong>1. Information Collected:</strong> Contact details voluntarily submitted via Product Inquiries,
                  Dealer Registration, Product Reviews, or Newsletter forms (Name, Mobile Number, Email, District/Address).
                  Saved favorites and language preferences are stored locally in your browser via <code>localStorage</code>.
                </p>
                <p>
                  <strong>2. Purpose &amp; Sharing:</strong> Submitted information is used strictly to provide veterinary
                  product guidance, commercial quotations, and authorized distributor onboarding. We do not sell or rent
                  personal contact data to third parties.
                </p>
                <p>
                  <strong>3. Grievance &amp; Data Requests:</strong> For data correction or deletion requests, contact our
                  Grievance Desk at <strong className="text-white">{companyInfo.email}</strong> or +91 {(companyInfo.phone || '8999323908').replace(/^\+?91\s*/, '')}.
                </p>
              </div>
            ) : (
              <div className="text-xs text-slate-300 space-y-2.5 leading-relaxed max-h-[60vh] overflow-y-auto pr-1">
                <p className="text-[11px] text-slate-400 font-semibold">Effective Date: 01 June 2026</p>
                <p>
                  <strong className="text-white">1. Veterinary Usage Disclaimer:</strong> ANIMEX formulations are
                  veterinary feed supplements &amp; nutritional preparations for animal use only (not for human use).
                  Follow label dosage directions or consult a registered veterinary practitioner for clinical conditions.
                </p>
                <p>
                  <strong className="text-white">2. Commercial Quotations &amp; Supply:</strong> Final dealer rates,
                  GST invoicing, schemes, and dispatch terms are valid solely through official written quotations issued
                  from our Kopargaon, Maharashtra headquarters.
                </p>
                <p>
                  <strong className="text-white">3. Intellectual Property &amp; Jurisdiction:</strong> Brand names,
                  SKUs, and technical brochures belong to {companyInfo.name}. Any disputes shall be subject to the
                  jurisdiction of courts in Kopargaon / Ahmednagar, Maharashtra, India.
                </p>
              </div>
            )}

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="px-4 py-2 rounded-xl bg-animex-orange-500 hover:bg-animex-orange-600 text-white text-xs font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};

