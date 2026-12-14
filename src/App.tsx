import React, { useState, useEffect, useMemo } from 'react';
import { Header } from './components/ui/Header';
import { Footer } from './components/ui/Footer';
import { HomePage } from './pages/HomePage';
import { ProductsPage } from './pages/ProductsPage';
import { DiseaseSolutionsPage } from './pages/DiseaseSolutionsPage';
import { DealerLocatorPage } from './pages/DealerLocatorPage';
import { BlogsPage } from './pages/BlogsPage';
import { ContactPage } from './pages/ContactPage';
import { AuthPage } from './pages/AuthPage';
import { ProductDetailModal } from './components/ui/ProductDetailModal';
import { LanguageProvider } from './context/LanguageContext';
import { Product, Dealer, Enquiry, CustomerUser, Disease, Blog } from './types';
import { PRODUCTS, CATEGORIES, DISEASES, DEALERS, BLOGS, TESTIMONIALS, FAQS } from './data/seedData';
import { fetchProducts, fetchDealers, fetchDiseases, fetchBlogs, submitEnquiry, registerDealer } from './services/api';
import { ArrowLeft } from 'lucide-react';

export const App: React.FC = () => {
  const [activeTab, setActiveTabState] = useState<string>('home');
  const [tabHistory, setTabHistory] = useState<string[]>([]);

  // On initial load / browser refresh, always reset URL hash back to Home
  useEffect(() => {
    window.history.replaceState({ tab: 'home' }, '', '#/home');
  }, []);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('animex_theme');
      return saved ? saved === 'dark' : true;
    } catch (e) {
      return true;
    }
  });
  const [currentUser, setCurrentUser] = useState<CustomerUser | null>(() => {
    try {
      const saved = localStorage.getItem('animex_current_user');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });
  
  // App Data States
  const [productsList, setProductsList] = useState<Product[]>(PRODUCTS as any);
  const [dealersList, setDealersList] = useState<Dealer[]>(DEALERS as any);
  const [diseasesList, setDiseasesList] = useState<Disease[]>(DISEASES as any);
  const [blogsList, setBlogsList] = useState<Blog[]>(BLOGS as any);
  const [enquiriesList, setEnquiriesList] = useState<Enquiry[]>([
    { id: 'enq-1', name: 'Karan Rahane', phone: '+91 87998 83858', email: 'karanrahane@gmail.com', message: 'Need bulk price for 100 cans of Cal-Gold 5 Litre', productId: 'prod-1', status: 'PENDING', createdAt: '2026-08-01' },
    { id: 'enq-2', name: 'Sunil Verma', phone: '+91 98980 11223', email: 'sunil@verma.com', message: 'Interested in becoming sole distributor in Karnal area.', status: 'IN_PROGRESS', createdAt: '2026-08-03' }
  ]);

  // Selected filters across pages
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedAnimal, setSelectedAnimal] = useState<string>('ALL');
  const [selectedDisease, setSelectedDisease] = useState<string>('ALL');
  const [profileSection, setProfileSection] = useState<'overview' | 'favorites' | 'security' | 'support'>('overview');
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem('animex_wishlist_items') || '[]');
      return Array.isArray(parsed) ? Array.from(new Set(parsed.filter((id): id is string => typeof id === 'string'))) : [];
    } catch (e) {
      return [];
    }
  });

  // Always match against currently loaded products so every page shows identical counts
  const validWishlistIds = useMemo(() => {
    return wishlistIds.filter(id => productsList.some(p => p.id === id));
  }, [wishlistIds, productsList]);

  const toggleWishlist = (product: Product): boolean => {
    const exists = validWishlistIds.includes(product.id);
    const updated = exists
      ? validWishlistIds.filter(id => id !== product.id)
      : [product.id, ...validWishlistIds];
    setWishlistIds(updated);
    try {
      localStorage.setItem('animex_wishlist_items', JSON.stringify(updated));
    } catch (e) {}
    return !exists;
  };
  
  // Modal States & Scroll Preservation
  const [activeModalProduct, setActiveModalProduct] = useState<Product | null>(null);
  const [autoOpenDealerModal, setAutoOpenDealerModal] = useState<boolean>(false);
  const savedScrollPosition = React.useRef<number>(0);

  const openProductModal = (product: Product) => {
    savedScrollPosition.current = window.scrollY;
    setActiveModalProduct(product);
  };

  const closeProductModal = () => {
    const targetY = savedScrollPosition.current;
    setActiveModalProduct(null);
    setTimeout(() => {
      window.scrollTo({ top: targetY, behavior: 'instant' });
    }, 20);
  };

  // Navigation tab switcher with history stack & browser pushState
  const setActiveTab = (newTab: string) => {
    if (newTab !== activeTab) {
      setTabHistory(prev => [...prev, activeTab]);
      setActiveTabState(newTab);
      window.history.pushState({ tab: newTab }, '', `#/${newTab}`);
      window.dispatchEvent(new Event('animex-route-change'));
    }
  };

  // Dedicated Back Button Handler
  const handleGoBack = () => {
    if (activeModalProduct) {
      closeProductModal();
      return;
    }
    if (tabHistory.length > 0) {
      const prevTab = tabHistory[tabHistory.length - 1];
      setTabHistory(prev => prev.slice(0, prev.length - 1));
      setActiveTabState(prevTab);
      window.history.pushState({ tab: prevTab }, '', `#/${prevTab}`);
      window.dispatchEvent(new Event('animex-route-change'));
    } else {
      setActiveTabState('home');
      window.history.pushState({ tab: 'home' }, '', '#/home');
      window.dispatchEvent(new Event('animex-route-change'));
    }
  };

  // Listen to browser Back / Forward buttons (popstate)
  useEffect(() => {
    const handlePopState = (e: PopStateEvent) => {
      if (activeModalProduct) {
        closeProductModal();
        return;
      }
      if (e.state && e.state.tab) {
        setActiveTabState(e.state.tab);
      } else {
        setActiveTabState('home');
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [activeModalProduct]);

  // Dark Mode Toggle Class Effect
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      try { localStorage.setItem('animex_theme', 'dark'); } catch (e) {}
    } else {
      document.documentElement.classList.remove('dark');
      try { localStorage.setItem('animex_theme', 'light'); } catch (e) {}
    }
  }, [darkMode]);

  // Scroll to top of window on page navigation tab change
  useEffect(() => {
    if (!activeModalProduct) {
      window.scrollTo(0, 0);
    }
  }, [activeTab]);

  // Load Live Data from Neon Cloud DB (via Render Backend)
  useEffect(() => {
    const loadLiveWebsiteData = async () => {
      try {
        const [liveProds, liveDealers, liveDiseases, liveBlogs] = await Promise.all([
          fetchProducts(),
          fetchDealers(),
          fetchDiseases(),
          fetchBlogs(),
        ]);
        if (liveProds && Array.isArray(liveProds) && liveProds.length > 0) {
          setProductsList(liveProds);
        }
        if (liveDealers && Array.isArray(liveDealers) && liveDealers.length > 0) {
          setDealersList(liveDealers);
        }
        if (liveDiseases && Array.isArray(liveDiseases) && liveDiseases.length > 0) {
          setDiseasesList(liveDiseases);
        }
        if (liveBlogs && Array.isArray(liveBlogs) && liveBlogs.length > 0) {
          setBlogsList(liveBlogs);
        }
      } catch (err) {
        console.warn('Live backend data fetch notice:', err);
      }
    };

    loadLiveWebsiteData();

    const handleFocus = () => loadLiveWebsiteData();
    window.addEventListener('focus', handleFocus);

    // Listen to cross-tab updates from Admin Portal
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'animex_live_products' && e.newValue) {
        try {
          const updated = JSON.parse(e.newValue);
          if (Array.isArray(updated)) setProductsList(updated);
        } catch (err) {}
      }
      if (e.key === 'animex_live_dealers' && e.newValue) {
        try {
          const updated = JSON.parse(e.newValue);
          if (Array.isArray(updated)) setDealersList(updated);
        } catch (err) {}
      }
      if (e.key === 'animex_live_diseases' && e.newValue) {
        try {
          const updated = JSON.parse(e.newValue);
          if (Array.isArray(updated)) setDiseasesList(updated);
        } catch (err) {}
      }
      if (e.key === 'animex_live_blogs' && e.newValue) {
        try {
          const updated = JSON.parse(e.newValue);
          if (Array.isArray(updated)) setBlogsList(updated);
        } catch (err) {}
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const handleRegisterDealer = async (dealerData: any) => {
    const newDlr: Dealer = {
      id: `dlr-${Date.now()}`,
      firmName: dealerData.firmName,
      contactName: dealerData.contactName,
      phone: dealerData.phone,
      email: dealerData.email || '',
      district: dealerData.district,
      state: dealerData.state,
      address: dealerData.address,
      status: 'PENDING'
    };
    const res = await registerDealer(dealerData);
    const savedDealer = res?.data || newDlr;
    setDealersList(prev => {
      const updated = [savedDealer, ...prev];
      try {
        localStorage.setItem('animex_live_dealers', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
    return res;
  };

  const handleSubmitEnquiry = async (enqData: any) => {
    const newEnq: Enquiry = {
      id: `enq-${Date.now()}`,
      ...enqData,
      status: 'PENDING',
      createdAt: new Date().toISOString().split('T')[0]
    };
    setEnquiriesList(prev => [newEnq, ...prev]);
    return await submitEnquiry(enqData);
  };

  const handleLoginSuccess = (user: CustomerUser) => {
    setCurrentUser(user);
    try {
      localStorage.setItem('animex_current_user', JSON.stringify(user));
    } catch (e) {}
    setActiveTabState('home');
    window.history.pushState({ tab: 'home' }, '', '#/home');
    window.dispatchEvent(new Event('animex-route-change'));
  };

  const handleUserLogout = () => {
    setCurrentUser(null);
    setActiveTabState('home');
    setTabHistory([]);
    window.history.replaceState({ tab: 'home' }, '', '#/home');
    try {
      localStorage.removeItem('animex_current_user');
    } catch (e) {}
  };

  const handleUpdateProfile = (updatedUser: CustomerUser) => {
    setCurrentUser(updatedUser);
    try {
      localStorage.setItem('animex_current_user', JSON.stringify(updatedUser));
    } catch (e) {}
  };

  if (!currentUser) {
    return (
      <LanguageProvider>
        <div className="min-h-screen overflow-x-clip bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-300">
          <AuthPage
            currentUser={null}
            onLoginSuccess={handleLoginSuccess}
            onLogout={handleUserLogout}
            onNavigateHome={() => setActiveTab('home')}
          />
        </div>
      </LanguageProvider>
    );
  }

  return (
    <LanguageProvider>
      <div className="min-h-screen overflow-x-clip flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-300">
        
        {/* Sticky Header */}
        <Header
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          currentUser={currentUser}
          wishlistCount={validWishlistIds.length}
          onSelectProfileSection={(sec) => {
            setProfileSection(sec);
            setActiveTab('profile');
          }}
          onLogout={handleUserLogout}
        />

        {/* Global Breadcrumb & Back Navigation Strip */}
        {activeTab !== 'home' && (
          <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 relative z-20 transition-all">
            <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2 sm:gap-4">
              <button
                onClick={handleGoBack}
                className="inline-flex items-center gap-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-animex-orange-500 font-black text-xs px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm transition-all hover:scale-105"
              >
                <ArrowLeft className="w-4 h-4 text-animex-orange-500" />
                <span>Back</span>
              </button>

              <div className="text-[11px] font-extrabold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <span 
                  onClick={() => setActiveTab('home')}
                  className="cursor-pointer hover:text-animex-blue-500 transition-colors"
                >
                  Home
                </span>
                <span>/</span>
                <span className="capitalize text-animex-orange-500 font-black">
                  {activeTab.replace('-', ' ')}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Main Content Pages */}
        <main className="flex-1">
          {activeTab === 'home' && (
            <HomePage
              products={productsList}
              categories={CATEGORIES as any}
              diseases={diseasesList}
              testimonials={TESTIMONIALS as any}
              blogs={blogsList}
              setActiveTab={setActiveTab}
              setSelectedCategory={setSelectedCategory}
              setSelectedAnimal={setSelectedAnimal}
              setSelectedDisease={setSelectedDisease}
              onOpenProductModal={(p) => openProductModal(p)}
              onOpenDealerRegistration={() => {
                setActiveTab('dealer-locator');
                setAutoOpenDealerModal(true);
              }}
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

          {activeTab === 'blogs' && (
            <BlogsPage
              blogs={blogsList}
            />
          )}

          {activeTab === 'contact' && (
            <ContactPage
              faqs={FAQS as any}
              onSubmitEnquiry={handleSubmitEnquiry}
            />
          )}

          {activeTab === 'profile' && (
            <AuthPage
              currentUser={currentUser}
              onLoginSuccess={handleLoginSuccess}
              onUpdateProfile={handleUpdateProfile}
              onLogout={handleUserLogout}
              onNavigateHome={() => setActiveTab('home')}
              onNavigateTab={setActiveTab}
              products={productsList}
              onOpenProductModal={(p) => openProductModal(p)}
              initialProfileTab={profileSection}
              wishlistIds={validWishlistIds}
              onToggleWishlist={toggleWishlist}
            />
          )}
        </main>

        {/* Global Product Specification Detail Modal */}
        <ProductDetailModal
          product={activeModalProduct}
          onClose={closeProductModal}
          isWishlisted={activeModalProduct ? validWishlistIds.includes(activeModalProduct.id) : false}
          onToggleWishlist={toggleWishlist}
          onSubmitEnquiry={handleSubmitEnquiry}
        />

        {/* Corporate Brand Footer */}
        <Footer setActiveTab={setActiveTab} />

      </div>
    </LanguageProvider>
  );
};

