import React, { useState, useMemo } from 'react';
import { BrandLogo } from './BrandLogo';
import { useLanguage } from '../../context/LanguageContext';
import { isValidEmail, sanitizeEmailInput } from '../../utils/validation';
import { submitEnquiry } from '../../services/api';
import { COMPANY_DETAILS } from '../../data/seedData';
import { Category, CustomerUser, Product } from '../../types';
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
  ShieldCheck
} from 'lucide-react';

interface FooterProps {
  setActiveTab: (tab: string) => void;
  categories?: Category[];
  products?: Product[];
  setSelectedCategory?: (cat: string) => void;
  setSelectedAnimal?: (animal: string) => void;
  setSelectedDisease?: (disease: string) => void;
  currentUser?: CustomerUser | null;
}

export const Footer: React.FC<FooterProps> = ({
  setActiveTab,
  categories = [],
  products = [],
  setSelectedCategory,
  setSelectedAnimal,
  setSelectedDisease,
  currentUser,
}) => {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);
  const { t } = useLanguage();

  const navigateAndScroll = (tab: string) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
      const existing = JSON.parse(localStorage.getItem('animex_newsletter_subscribers') || '[]');
      const alreadyExists = Array.isArray(existing) && existing.some((item: any) => item.email?.toLowerCase() === cleanEmail.toLowerCase());
      if (!alreadyExists) {
        existing.unshift({ id: `sub-${Date.now()}`, email: cleanEmail, date: new Date().toLocaleDateString('en-IN'), status: 'SUBSCRIBED' });
        localStorage.setItem('animex_newsletter_subscribers', JSON.stringify(existing));
      }

      await submitEnquiry({
        name: 'Newsletter Subscriber',
        phone: 'Website Footer',
        email: cleanEmail,
        message: 'FOOTER_NEWSLETTER_SUBSCRIPTION'
      });

      setSubscribed(true);
      setNewsletterEmail('');
      setTimeout(() => setSubscribed(false), 6000);
    } catch (err) {
      console.error(err);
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

  const quickNavLinks = [
    { id: 'home', label: t('navHome') },
    { id: 'products', label: t('navProducts') },
    { id: 'disease-solutions', label: t('navDiseases') },
    { id: 'dealer-locator', label: t('navDealers') },
    { id: 'blogs', label: t('navBlogs') },
    { id: 'contact', label: t('navContact') },
    { id: 'profile', label: currentUser ? 'My Profile' : 'Sign In / Account' },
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
              <span>CIN: {COMPANY_DETAILS.cin}</span>
            </div>
          </div>

          <div className="pt-2 text-xs text-slate-400 space-y-1.5">
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-animex-orange-500 shrink-0 mt-0.5" />
              <span>0208/RVN Bahadurpur, Kopargaon, Dist. Ahmednagar - 423605, Maharashtra, India</span>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Phone className="w-4 h-4 text-animex-green-500 shrink-0" />
              <span>{t('tollFree')}:</span>
              <a href={`tel:+91${COMPANY_DETAILS.phone}`} className="hover:text-white transition-colors font-semibold">
                +91 {COMPANY_DETAILS.phone}
              </a>
              <span>/</span>
              <a href="tel:18001234567" className="hover:text-white transition-colors font-semibold">
                {COMPANY_DETAILS.tollFree}
              </a>
            </div>
            <div className="flex items-center gap-2 min-w-0">
              <Mail className="w-4 h-4 text-animex-blue-500 shrink-0" />
              <a href={`mailto:${COMPANY_DETAILS.email}`} className="break-all hover:text-white transition-colors">
                {COMPANY_DETAILS.email}
              </a>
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
                <span>✓ Subscribed successfully! (ANIMEX अपडेट्ससाठी ई-मेल नोंदवला गेला आहे)</span>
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
              href={`https://wa.me/91${COMPANY_DETAILS.phone}?text=Hello%20ANIMEX%20Team,%20I%20want%20product%20and%20dealership%20details.`}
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

      {/* Quick Navigation Links Bar */}
      <div className="max-w-7xl mx-auto px-4 py-4 border-b border-slate-800/70 flex flex-wrap items-center justify-center md:justify-between gap-3 text-xs">
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
          Quick Links:
        </span>
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
          {quickNavLinks.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => navigateAndScroll(item.id)}
              className="text-slate-400 hover:text-animex-orange-400 font-semibold transition-colors"
            >
              {item.label}
            </button>
          ))}
        </div>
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
              <div className="text-xs text-slate-300 space-y-2.5 leading-relaxed">
                <p>
                  <strong className="text-white">{COMPANY_DETAILS.name}</strong> (CIN: {COMPANY_DETAILS.cin}) respects
                  farmer, veterinary doctor, and dealer privacy.
                </p>
                <p>
                  Contact details submitted through Product Inquiries, Dealer Network applications, or Newsletter forms
                  (Name, Mobile Number, Email, District) are used strictly to share product specifications, quotations,
                  and authorized dealer support.
                </p>
                <p>
                  For data updates or removal requests, contact{' '}
                  <strong className="text-white">{COMPANY_DETAILS.email}</strong> or call +91 {COMPANY_DETAILS.phone}.
                </p>
              </div>
            ) : (
              <div className="text-xs text-slate-300 space-y-2.5 leading-relaxed">
                <p>
                  <strong className="text-white">Veterinary Usage Disclaimer:</strong> ANIMEX formulations are specialized
                  veterinary feed supplements &amp; nutritional preparations. Always follow label dosage guidelines or
                  consult a registered veterinary practitioner for clinical conditions.
                </p>
                <p>
                  <strong className="text-white">Commercial Quotations &amp; Supply:</strong> Official prices, bulk
                  schemes, and dispatch terms are confirmed exclusively via authorized company quotations issued from our
                  Kopargaon, Maharashtra headquarters.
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

