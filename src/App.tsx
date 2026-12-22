import React, { useState, useEffect, useMemo, useCallback, lazy, Suspense } from 'react';
import { Header } from './components/ui/Header';
import { Footer } from './components/ui/Footer';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ProductsPage } from './pages/ProductsPage';
import { DiseaseSolutionsPage } from './pages/DiseaseSolutionsPage';
import { DealerLocatorPage } from './pages/DealerLocatorPage';
import { BlogsPage } from './pages/BlogsPage';
import { ContactPage } from './pages/ContactPage';
import { AuthPage, ProfileSubTab } from './pages/AuthPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { LanguageProvider } from './context/LanguageContext';
import { Product, Dealer, Disease, Blog, CompanyInfo, Testimonial, FAQ, CustomerUser } from './types';
import {
  PRODUCTS,
  CATEGORIES,
  DISEASES,
  DEALERS,
  BLOGS,
  TESTIMONIALS,
  FAQS,
  CERTIFICATES,
  COMPANY_DETAILS,
} from './data/seedData';
import {
  fetchProducts,
  fetchDealers,
  fetchDiseases,
  fetchBlogs,
  fetchCompanyDetails,
  fetchCertificates,
  fetchTestimonials,
  fetchFaqs,
  submitEnquiry,
  registerDealer,
  recordWebsiteVisit,
  customerMeApi,
  getCustomerToken,
  setCustomerToken,
} from './services/api';
import { ArrowLeft } from 'lucide-react';
const AdminApp = lazy(() => import('./admin/App'));
import { getAdminToken, setAdminToken, ADMIN_AUTH_KEY, ADMIN_SESSION_KEY } from './services/api';

const VALID_TABS = new Set([
  'home',
  'about',
  'products',
  'disease-solutions',
  'dealer-locator',
  'blogs',
  'contact',
  'profile',
  'admin-dashboard',
]);

const resolveInitialTab = (): string => {
  if (typeof window === 'undefined') return 'home';
  const cleaned = window.location.hash.replace(/^#\/?/, '').split('?')[0].trim().toLowerCase();
  return VALID_TABS.has(cleaned) ? cleaned : 'home';
};

export const App: React.FC = () => {
  const [activeTab, setActiveTabState] = useState<string>(resolveInitialTab);
  const [tabHistory, setTabHistory] = useState<string[]>([]);
  const [favoritesSignal, setFavoritesSignal] = useState<number>(0);
  const [profileSection, setProfileSection] = useState<ProfileSubTab>('overview');
  const [currentUser, setCurrentUser] = useState<CustomerUser | null>(() => {
    try {
      if (!getCustomerToken()) return null;
      const saved = localStorage.getItem('animex_current_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [isAdmin, setIsAdmin] = useState<boolean>(() => {
    try {
      if (localStorage.getItem(ADMIN_AUTH_KEY) !== 'true' || !getAdminToken()) return false;
      const session = JSON.parse(localStorage.getItem(ADMIN_SESSION_KEY) || '{}');
      return String(session.role || '').trim().toUpperCase() === 'ADMIN'
        && (Boolean(session.isOwner) || (Array.isArray(session.allowedTabs) && session.allowedTabs.includes('ALL')));
    } catch {
      return false;
    }
  });

  // Preserve deep links on initial load, validate session, and record page visit
  useEffect(() => {
    const initial = resolveInitialTab();
    window.history.replaceState({ tab: initial }, '', `#/${initial}`);
    recordWebsiteVisit();

    if (getCustomerToken()) {
      customerMeApi().then((res) => {
        if (res && res.status === 401) {
          setCustomerToken('');
          localStorage.removeItem('animex_current_user');
          setCurrentUser(null);
        } else if (res?.data) {
          setCurrentUser(res.data);
          localStorage.setItem('animex_current_user', JSON.stringify(res.data));
        }
      });
    }
  }, []);

  // Light Mode is default for clean veterinary/medical trust; user toggle is remembered under animex_theme_mode
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('animex_theme_mode');
      return saved ? saved === 'dark' : false;
    } catch {
      return false;
    }
  });

  // App Data States
  const [productsList, setProductsList] = useState<Product[]>(PRODUCTS as any);
  const [dealersList, setDealersList] = useState<Dealer[]>(DEALERS as any);
  const [diseasesList, setDiseasesList] = useState<Disease[]>(DISEASES as any);
  const [blogsList, setBlogsList] = useState<Blog[]>(BLOGS as any);
  const [testimonialsList, setTestimonialsList] = useState<Testimonial[]>(TESTIMONIALS as any);
  const [faqsList, setFaqsList] = useState<FAQ[]>(FAQS as any);
  const [certificatesList, setCertificatesList] = useState(CERTIFICATES);
  const [companyInfo, setCompanyInfo] = useState<CompanyInfo>(() => {
    try {
      const cached = localStorage.getItem('animex_company_info');
      if (cached) return { ...COMPANY_DETAILS, ...JSON.parse(cached) };
    } catch {}
    return COMPANY_DETAILS as CompanyInfo;
  });

  // Selected filters across pages
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedAnimal, setSelectedAnimal] = useState<string>('ALL');
  const [selectedDisease, setSelectedDisease] = useState<string>('ALL');
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem('animex_wishlist_items') || '[]');
      return Array.isArray(parsed)
        ? Array.from(new Set(parsed.filter((id): id is string => typeof id === 'string')))
        : [];
    } catch {
      return [];
    }
  });

  const validWishlistIds = useMemo(() => {
    return wishlistIds.filter((id) => productsList.some((p) => p.id === id));
  }, [wishlistIds, productsList]);

  const toggleWishlist = (product: Product): boolean => {
    const exists = validWishlistIds.includes(product.id);
    const updated = exists
      ? validWishlistIds.filter((id) => id !== product.id)
      : [product.id, ...validWishlistIds];
    setWishlistIds(updated);
    try {
      localStorage.setItem('animex_wishlist_items', JSON.stringify(updated));
    } catch {}
    return !exists;
  };

  // Modal States & Scroll Preservation
  const [activeModalProduct, setActiveModalProduct] = useState<Product | null>(null);
  const [autoOpenDealerModal, setAutoOpenDealerModal] = useState<boolean>(false);
  const savedScrollPosition = React.useRef<number>(0);

  const openProductModal = (product: Product) => {
    savedScrollPosition.current = window.scrollY;
    setActiveModalProduct(product);
    try {
      window.history.pushState({ tab: activeTab, productSlug: product.slug }, '', `#/product/${product.slug}`);
    } catch {}
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeProductModal = () => {
    const targetY = savedScrollPosition.current;
    setActiveModalProduct(null);
    try {
      window.history.pushState({ tab: activeTab }, '', `#/${activeTab}`);
    } catch {}
    setTimeout(() => {
      window.scrollTo({ top: targetY, behavior: 'instant' });
    }, 20);
  };

  const setActiveTab = (newTab: string) => {
    const target = VALID_TABS.has(newTab) ? newTab : 'home';
    if (activeModalProduct) {
      setActiveModalProduct(null);
    }
    if (target !== activeTab) {
      setTabHistory((prev) => [...prev, activeTab]);
      setActiveTabState(target);
      window.history.pushState({ tab: target }, '', `#/${target}`);
      window.dispatchEvent(new Event('animex-route-change'));
    } else {
      window.history.pushState({ tab: target }, '', `#/${target}`);
    }
  };

  const handleGoBack = () => {
    if (activeModalProduct) {
      closeProductModal();
      return;
    }
    if (tabHistory.length > 0) {
      const prevTab = tabHistory[tabHistory.length - 1];
      setTabHistory((prev) => prev.slice(0, prev.length - 1));
      setActiveTabState(prevTab);
      window.history.pushState({ tab: prevTab }, '', `#/${prevTab}`);
      window.dispatchEvent(new Event('animex-route-change'));
    } else {
      setActiveTabState('home');
      window.history.pushState({ tab: 'home' }, '', '#/home');
      window.dispatchEvent(new Event('animex-route-change'));
    }
  };

  useEffect(() => {
    const handlePopState = (e: PopStateEvent) => {
      if (activeModalProduct) {
        closeProductModal();
        return;
      }
      if (e.state && e.state.tab && VALID_TABS.has(e.state.tab)) {
        setActiveTabState(e.state.tab);
      } else {
        setActiveTabState(resolveInitialTab());
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [activeModalProduct]);

  useEffect(() => {
    const hash = window.location.hash || '';
    if (hash.startsWith('#/product/')) {
      const slug = hash.replace('#/product/', '').split('?')[0];
      const found = productsList.find((p) => p.slug === slug || p.id === slug);
      if (found) setActiveModalProduct(found);
    }
  }, [productsList]);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      try {
        localStorage.setItem('animex_theme_mode', 'dark');
      } catch {}
    } else {
      document.documentElement.classList.remove('dark');
      try {
        localStorage.setItem('animex_theme_mode', 'light');
      } catch {}
    }
  }, [darkMode]);

  useEffect(() => {
    if (!activeModalProduct) {
      window.scrollTo(0, 0);
    }
    const pageMeta: Record<string, { title: string; desc: string }> = {
      home: {
        title: 'ANIMEX Animal Health Care Private Limited | Veterinary Healthcare & Livestock Nutrition',
        desc: 'GMP & ISO 9001:2015 veterinary supplements, liquid calcium, chelated mineral mixtures, liver tonics, and rumen boosters.',
      },
      about: {
        title: 'About Us | ANIMEX Animal Health Care Private Limited (Kopargaon)',
        desc: 'ROC Pune registered veterinary healthcare manufacturer (CIN: U46497PN2026PTC256177) headquartered in Kopargaon, Maharashtra.',
      },
      products: {
        title: 'Veterinary Product Catalog | ANIMEX Animal Health Care Pvt. Ltd.',
        desc: 'Browse liquid calcium, oral calcium gel, chelated mineral mixtures, herbal liver tonics, and uterine cleansers with PDF brochures.',
      },
      'disease-solutions': {
        title: 'Disease Solutions & Veterinary Protocols | ANIMEX Animal Health Care',
        desc: 'Targeted livestock symptom and disease treatment protocols for milk fever, bloating, liver dysfunction, and mineral deficiency.',
      },
      'dealer-locator': {
        title: 'Authorized Dealer & Stockist Network | ANIMEX Animal Health Care',
        desc: 'Find authorized ANIMEX veterinary stockists near you or apply online to become an authorized distributor.',
      },
      blogs: {
        title: 'Veterinary Knowledge & Livestock Care Blogs | ANIMEX Animal Health Care',
        desc: 'Expert dairy farming, cattle nutrition, mastitis prevention, and summer heat stress advisory articles.',
      },
      contact: {
        title: 'Contact Corporate Desk & FAQs | ANIMEX Animal Health Care Pvt. Ltd.',
        desc: 'Contact ANIMEX Kopargaon headquarters, board of directors, WhatsApp helpline, and distributor inquiry desk.',
      },
      profile: {
        title: 'Sign In & Customer Account | ANIMEX Animal Health Care',
        desc: 'Access your ANIMEX farmer, veterinarian, or dealer account to track inquiries, saved products, and profile details.',
      },
    };
    const meta = pageMeta[activeTab] || pageMeta.home;
    document.title = meta.title;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', meta.desc);
  }, [activeTab]);

  const loadLiveWebsiteData = useCallback(async () => {
    try {
      const [
        liveProds,
        liveDealers,
        liveDiseases,
        liveBlogs,
        liveCompany,
        liveCerts,
        liveTestimonials,
        liveFaqs,
      ] = await Promise.all([
        fetchProducts(),
        fetchDealers(),
        fetchDiseases(),
        fetchBlogs(),
        fetchCompanyDetails(),
        fetchCertificates(),
        fetchTestimonials(),
        fetchFaqs(),
      ]);

      if (Array.isArray(liveProds) && liveProds.length > 0) setProductsList(liveProds);
      if (Array.isArray(liveDealers) && liveDealers.length > 0) setDealersList(liveDealers);
      if (Array.isArray(liveDiseases) && liveDiseases.length > 0) setDiseasesList(liveDiseases);
      if (Array.isArray(liveBlogs) && liveBlogs.length > 0) setBlogsList(liveBlogs);
      if (liveCompany && liveCompany.name) setCompanyInfo((prev) => ({ ...prev, ...liveCompany }));
      if (Array.isArray(liveCerts) && liveCerts.length > 0) setCertificatesList(liveCerts);
      if (Array.isArray(liveTestimonials) && liveTestimonials.length > 0) setTestimonialsList(liveTestimonials);
      if (Array.isArray(liveFaqs) && liveFaqs.length > 0) setFaqsList(liveFaqs);
    } catch (err) {
      console.warn('Live backend data fetch notice:', err);
    }
  }, []);

  useEffect(() => {
    loadLiveWebsiteData();

    const handleFocus = () => loadLiveWebsiteData();
    window.addEventListener('focus', handleFocus);

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'animex_live_products' && e.newValue) {
        try {
          const updated = JSON.parse(e.newValue);
          if (Array.isArray(updated)) setProductsList(updated);
        } catch {}
      }
      if (e.key === 'animex_live_dealers' && e.newValue) {
        try {
          const updated = JSON.parse(e.newValue);
          if (Array.isArray(updated)) setDealersList(updated);
        } catch {}
      }
      if (e.key === 'animex_live_diseases' && e.newValue) {
        try {
          const updated = JSON.parse(e.newValue);
          if (Array.isArray(updated)) setDiseasesList(updated);
        } catch {}
      }
      if (e.key === 'animex_live_blogs' && e.newValue) {
        try {
          const updated = JSON.parse(e.newValue);
          if (Array.isArray(updated)) setBlogsList(updated);
        } catch {}
      }
      if (e.key === 'animex_company_info' && e.newValue) {
        try {
          const updated = JSON.parse(e.newValue);
          if (updated && typeof updated === 'object') setCompanyInfo((prev) => ({ ...prev, ...updated }));
        } catch {}
      }
      if (e.key === 'animex_live_certificates' && e.newValue) {
        try {
          const updated = JSON.parse(e.newValue);
          if (Array.isArray(updated)) setCertificatesList(updated);
        } catch {}
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [loadLiveWebsiteData]);

  const handleRegisterDealer = async (dealerData: any) => {
    const res = await registerDealer(dealerData);
    return res;
  };

  const handleSubmitEnquiry = async (enqData: any) => {
    const res = await submitEnquiry(enqData);
    if (!res) {
      throw new Error('Failed to submit enquiry.');
    }
    return res;
  };

  const handleLoginSuccess = (user: CustomerUser) => {
    setCurrentUser(user);
    setIsAdmin(false);
    try {
      localStorage.setItem('animex_current_user', JSON.stringify(user));
    } catch {}
    setProfileSection('overview');
  };

  const handleAdminLoginSuccess = () => {
    setIsAdmin(true);
    setCurrentUser(null);
    setActiveTab('home');
  };

  const handleUpdateProfile = (updated: CustomerUser) => {
    setCurrentUser(updated);
    try {
      localStorage.setItem('animex_current_user', JSON.stringify(updated));
    } catch {}
  };

  const handleUserLogout = () => {
    setCurrentUser(null);
    setIsAdmin(false);
    setCustomerToken('');
    setAdminToken('');
    try {
      localStorage.removeItem('animex_current_user');
      localStorage.removeItem(ADMIN_AUTH_KEY);
      localStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {}
    setActiveTab('home');
  };

  const approvedDealersCount = useMemo(
    () => dealersList.filter((d) => !d.status || d.status === 'APPROVED').length,
    [dealersList]
  );

  return (
    <LanguageProvider>
      <div className="min-h-screen overflow-x-clip flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-300">
        {activeTab !== 'admin-dashboard' && (
        <Header
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          currentUser={currentUser}
          isAdmin={isAdmin}
          onOpenAdminDashboard={() => setActiveTab('admin-dashboard')}
          wishlistCount={validWishlistIds.length}
          onOpenFavorites={() => {
            setActiveTab('products');
            setFavoritesSignal((n) => n + 1);
          }}
          onSelectProfileSection={(sec) => {
            setProfileSection(sec);
            setActiveTab('profile');
          }}
          onLogout={handleUserLogout}
          companyInfo={companyInfo}
        />
        )}

        {activeTab !== 'home' && activeTab !== 'admin-dashboard' && !activeModalProduct && (
          <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 relative z-20 transition-all">
            <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2 sm:gap-4">
              <button
                onClick={handleGoBack}
                className="inline-flex items-center gap-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-animex-blue-600 font-black text-xs px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm transition-all hover:scale-105"
              >
                <ArrowLeft className="w-4 h-4 text-animex-blue-600" />
                <span>Back</span>
              </button>

              <div className="text-[11px] font-extrabold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <span
                  onClick={() => setActiveTab('home')}
                  className="cursor-pointer hover:text-animex-blue-600 transition-colors"
                >
                  Home
                </span>
                <span>/</span>
                <span className="capitalize text-animex-blue-600 dark:text-sky-400 font-black">
                  {activeTab.replace('-', ' ')}
                </span>
              </div>
            </div>
          </div>
        )}

        <main className="flex-1">
          {activeTab === 'admin-dashboard' ? (
            isAdmin ? (
              <div className="min-h-screen">
                <Suspense fallback={<div className="min-h-screen flex items-center justify-center font-bold">Loading Admin Dashboard...</div>}>
                  <AdminApp />
                </Suspense>
              </div>
            ) : (
              <div className="min-h-screen flex items-center justify-center p-6">
                <div className="text-center">
                  <p className="font-bold text-slate-700 dark:text-slate-200">Administrator access required.</p>
                  <button onClick={() => setActiveTab('home')} className="mt-4 px-4 py-2 rounded-xl bg-animex-blue-600 text-white font-bold">Return Home</button>
                </div>
              </div>
            )
          ) : activeModalProduct ? (
            <ProductDetailPage
              product={activeModalProduct}
              allProducts={productsList}
              onSelectProduct={(p) => openProductModal(p)}
              onBack={closeProductModal}
              onNavigateTab={(tab) => setActiveTab(tab)}
              onSelectCategoryFilter={(cat) => {
                setSelectedCategory(cat);
                setActiveModalProduct(null);
                setActiveTab('products');
              }}
              isWishlisted={validWishlistIds.includes(activeModalProduct.id)}
              onToggleWishlist={toggleWishlist}
              onSubmitEnquiry={handleSubmitEnquiry}
              companyInfo={companyInfo}
              onReviewAdded={loadLiveWebsiteData}
            />
          ) : (
            <>
              {activeTab === 'home' && (
            <HomePage
              products={productsList}
              categories={CATEGORIES as any}
              diseases={diseasesList}
              testimonials={testimonialsList}
              blogs={blogsList}
              dealersCount={approvedDealersCount}
              companyInfo={companyInfo}
              setActiveTab={setActiveTab}
              setSelectedCategory={setSelectedCategory}
              setSelectedAnimal={setSelectedAnimal}
              setSelectedDisease={setSelectedDisease}
              onOpenProductModal={(p) => openProductModal(p)}
              onOpenDealerRegistration={() => {
                setActiveTab('dealer-locator');
                setAutoOpenDealerModal(true);
              }}
              wishlist={validWishlistIds}
              onToggleWishlist={toggleWishlist}
            />
          )}

          {activeTab === 'about' && (
            <AboutPage
              companyInfo={companyInfo}
              certificates={certificatesList}
              products={productsList}
              setActiveTab={setActiveTab}
            />
          )}

          {activeTab === 'products' && (
            <ProductsPage
              products={productsList}
              categories={CATEGORIES as any}
              diseases={diseasesList}
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
              selectedAnimal={selectedAnimal}
              setSelectedAnimal={setSelectedAnimal}
              selectedDisease={selectedDisease}
              setSelectedDisease={setSelectedDisease}
              onOpenProductModal={(p) => openProductModal(p)}
              wishlist={validWishlistIds}
              onToggleWishlist={toggleWishlist}
              companyInfo={companyInfo}
              favoritesSignal={favoritesSignal}
            />
          )}

          {activeTab === 'disease-solutions' && (
            <DiseaseSolutionsPage
              diseases={diseasesList}
              products={productsList}
              setActiveTab={setActiveTab}
              setSelectedDisease={setSelectedDisease}
              onOpenProductModal={(p) => openProductModal(p)}
            />
          )}

          {activeTab === 'dealer-locator' && (
            <DealerLocatorPage
              dealers={dealersList}
              onRegisterDealer={handleRegisterDealer}
              autoOpenModal={autoOpenDealerModal}
            />
          )}

          {activeTab === 'blogs' && <BlogsPage blogs={blogsList} />}

          {activeTab === 'contact' && (
            <ContactPage
              faqs={faqsList}
              companyInfo={companyInfo}
              onSubmitEnquiry={handleSubmitEnquiry}
            />
          )}

          {activeTab === 'profile' && (
            <AuthPage
              currentUser={currentUser}
              onLoginSuccess={handleLoginSuccess}
              onAdminLoginSuccess={handleAdminLoginSuccess}
              onUpdateProfile={handleUpdateProfile}
              onLogout={handleUserLogout}
              onNavigateHome={() => setActiveTab('home')}
              onNavigateTab={setActiveTab}
              products={productsList}
              onOpenProductModal={(p) => openProductModal(p)}
              initialProfileTab={profileSection}
              wishlistIds={validWishlistIds}
              onToggleWishlist={toggleWishlist}
              companyInfo={companyInfo}
            />
          )}
            </>
          )}
        </main>

        {activeTab !== 'admin-dashboard' && <Footer
          setActiveTab={setActiveTab}
          categories={CATEGORIES as any}
          products={productsList}
          setSelectedCategory={setSelectedCategory}
          setSelectedAnimal={setSelectedAnimal}
          setSelectedDisease={setSelectedDisease}
          companyInfo={companyInfo}
        />}
      </div>
    </LanguageProvider>
  );
};
