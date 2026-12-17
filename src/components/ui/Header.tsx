import React, { useState, useRef, useEffect } from 'react';
import { BrandLogo } from './BrandLogo';
import { LanguageSwitcher } from './LanguageSwitcher';
import { UserAvatar } from './UserAvatar';
import { useLanguage } from '../../context/LanguageContext';
import { CompanyInfo, CustomerUser } from '../../types';
import { ProfileSubTab } from '../../pages/AuthPage';
import {
  PhoneCall,
  Mail,
  MapPin,
  Search,
  Sun,
  Moon,
  Menu,
  X,
  ShieldCheck,
  Building2,
  MessageSquare,
  Award,
  Stethoscope,
  Sparkles,
  Heart,
  Info,
  User,
  ChevronDown,
  Lock,
  Headphones,
  LogOut,
  FileText,
} from 'lucide-react';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  currentUser?: CustomerUser | null;
  wishlistCount?: number;
  onOpenFavorites?: () => void;
  onSelectProfileSection?: (section: ProfileSubTab) => void;
  onOpenSearch?: () => void;
  onLogout?: () => void;
  companyInfo: CompanyInfo;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  darkMode,
  setDarkMode,
  currentUser,
  wishlistCount = 0,
  onOpenFavorites,
  onSelectProfileSection,
  onOpenSearch,
  onLogout,
  companyInfo,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileDropdownRef = useRef<HTMLDivElement>(null);
  const { t } = useLanguage();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const goToProfileSection = (sec: ProfileSubTab) => {
    setProfileMenuOpen(false);
    setMobileMenuOpen(false);
    if (onSelectProfileSection) {
      onSelectProfileSection(sec);
    } else {
      setActiveTab('profile');
    }
  };

  const rawPhone = (companyInfo.phone || '8999323908').replace(/^\+?91\s*/, '');
  const displayHelpline = companyInfo.tollFree?.trim() || `+91 ${rawPhone}`;
  const telHref = `tel:${displayHelpline.replace(/[^+\d]/g, '')}`;
  const waHref = `https://wa.me/91${rawPhone.replace(/\D/g, '')}?text=${encodeURIComponent(
    'Hello ANIMEX Health Care, I want product information'
  )}`;

  const navLinks = [
    { id: 'home', label: t('navHome'), icon: Sparkles },
    { id: 'about', label: t('navAbout'), icon: Info },
    { id: 'products', label: t('navProducts'), icon: ShieldCheck },
    { id: 'disease-solutions', label: t('navDiseases'), icon: Stethoscope },
    { id: 'dealer-locator', label: t('navDealers'), icon: MapPin },
    { id: 'blogs', label: t('navBlogs'), icon: Award },
    { id: 'contact', label: t('navContact'), icon: Building2 },
  ];

  return (
    <header className="sticky top-0 z-50 transition-colors duration-300">
      {/* Top Corporate Contact Bar */}
      <div className="bg-gradient-to-r from-animex-blue-800 via-animex-blue-700 to-animex-blue-800 text-white text-[11px] sm:text-xs py-2 px-3 sm:px-4 border-b border-animex-blue-600/40">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-2">
          <div className="flex items-center gap-3 sm:gap-5">
            <a href={telHref} className="flex items-center gap-1.5 hover:text-amber-300 transition-colors">
              <PhoneCall className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span className="hidden xs:inline">Helpline: </span>
              <strong>{displayHelpline}</strong>
            </a>
            <a
              href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
                companyInfo.email
              )}&su=${encodeURIComponent('ANIMEX Product / Dealership Inquiry')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:flex items-center gap-1.5 hover:text-amber-300 transition-colors"
              title="Send Email via Gmail"
            >
              <Mail className="w-3.5 h-3.5 text-emerald-300" />
              <span>{companyInfo.email}</span>
            </a>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 ml-auto">
            <span className="hidden xl:inline-block text-sky-100/90 text-[11px] font-medium">
              {companyInfo.announcement || t('isoCertified')}
            </span>

            <LanguageSwitcher variant="topbar" />

            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-1.5 rounded-full hover:bg-white/15 text-slate-100 hover:text-white transition-colors"
              title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle theme"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-sky-100" />}
            </button>
          </div>
        </div>
      </div>

      {/* Main Clean White/Glass Header Bar */}
      <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shadow-sm py-2.5 sm:py-3 px-3 sm:px-4 transition-all">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <div onClick={() => setActiveTab('home')} className="cursor-pointer min-w-0 shrink-0">
            <BrandLogo size="md" />
          </div>

          {/* Desktop Navigation Menu */}
          <nav className="hidden lg:flex items-center gap-0.5 bg-slate-100/80 dark:bg-slate-800/70 p-1 rounded-full border border-slate-200/80 dark:border-slate-700">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = activeTab === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => setActiveTab(link.id)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[11px] xl:text-xs font-bold whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-animex-blue-600 text-white shadow-sm'
                      : 'text-slate-700 dark:text-slate-300 hover:text-animex-blue-600 dark:hover:text-sky-400 hover:bg-white dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 hidden 2xl:inline shrink-0 ${isActive ? 'text-amber-300' : 'text-slate-400'}`} />
                  <span>{link.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Desktop Quick Actions */}
          <div className="hidden md:flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => {
                setActiveTab('products');
                if (onOpenSearch) onOpenSearch();
              }}
              className="p-2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-animex-blue-50 dark:hover:bg-slate-700 hover:text-animex-blue-600 transition-colors border border-slate-200/70 dark:border-slate-700"
              title={t('searchPlaceholder')}
              aria-label="Search products"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              onClick={() => {
                if (onOpenFavorites) onOpenFavorites();
                else setActiveTab('products');
              }}
              className="relative p-2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-rose-50 dark:hover:bg-slate-700 hover:text-rose-500 transition-colors border border-slate-200/70 dark:border-slate-700"
              title="Saved Favorite Products"
              aria-label="Saved Favorite Products"
            >
              <Heart className={`w-4 h-4 ${wishlistCount > 0 ? 'fill-rose-500 text-rose-500' : ''}`} />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-black flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </button>

            <a
              href={waHref}
              target="_blank"
              rel="noreferrer"
              className="hidden xl:flex items-center gap-1.5 bg-gradient-to-r from-animex-green-600 to-emerald-600 hover:from-animex-green-700 hover:to-emerald-700 text-white px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shadow-sm transition-all"
            >
              <MessageSquare className="w-3.5 h-3.5 fill-current" />
              <span>{t('whatsappInquiry')}</span>
            </a>

            {currentUser ? (
              <div className="relative" ref={profileDropdownRef}>
                <button
                  onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                  className={`flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-full text-xs font-bold border transition-all whitespace-nowrap ${
                    activeTab === 'profile' || profileMenuOpen
                      ? 'bg-animex-blue-600 text-white border-animex-blue-600 shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-animex-blue-500'
                  }`}
                >
                  <UserAvatar
                    user={currentUser}
                    className="w-6 h-6 rounded-full"
                    textClassName="text-[11px] font-black"
                  />
                  <span className="max-w-[80px] truncate">Hi, {currentUser.fullName.split(' ')[0] || 'Account'}</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${profileMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {profileMenuOpen && (
                  <div className="absolute right-0 mt-2.5 w-64 rounded-2xl bg-white dark:bg-slate-900 shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden z-50">
                    <div className="p-3.5 bg-gradient-to-r from-animex-blue-800 to-emerald-800 text-white flex items-center gap-3">
                      <UserAvatar user={currentUser} className="w-10 h-10 rounded-xl" textClassName="text-sm font-black" />
                      <div className="min-w-0">
                        <div className="text-xs font-black truncate">{currentUser.fullName}</div>
                        <div className="text-[10px] text-emerald-200 truncate">{currentUser.role}</div>
                      </div>
                    </div>
                    <div className="p-1.5 space-y-0.5 text-xs">
                      <button
                        onClick={() => goToProfileSection('overview')}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold"
                      >
                        <User className="w-4 h-4 text-animex-blue-600" />
                        <span>My Profile</span>
                      </button>
                      <button
                        onClick={() => goToProfileSection('inquiries')}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold"
                      >
                        <FileText className="w-4 h-4 text-emerald-600" />
                        <span>My Inquiries &amp; Quotes</span>
                      </button>
                      <button
                        onClick={() => goToProfileSection('favorites')}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold"
                      >
                        <span className="flex items-center gap-2.5">
                          <Heart className="w-4 h-4 text-rose-500" />
                          <span>Saved Favorites</span>
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-100 text-rose-600 font-black">
                          {wishlistCount}
                        </span>
                      </button>
                      <button
                        onClick={() => goToProfileSection('security')}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold"
                      >
                        <Lock className="w-4 h-4 text-amber-500" />
                        <span>Security &amp; Password</span>
                      </button>
                      <button
                        onClick={() => goToProfileSection('support')}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold"
                      >
                        <Headphones className="w-4 h-4 text-sky-500" />
                        <span>Help &amp; Vet Support</span>
                      </button>
                      {onLogout && (
                        <button
                          onClick={() => {
                            setProfileMenuOpen(false);
                            onLogout();
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/50 text-rose-600 font-bold border-t border-slate-100 dark:border-slate-800 mt-1"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Sign Out</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => setActiveTab('profile')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black whitespace-nowrap border transition-all ${
                  activeTab === 'profile'
                    ? 'bg-animex-blue-600 text-white border-animex-blue-600 shadow-sm'
                    : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-white border-slate-300 dark:border-slate-700 hover:border-animex-blue-600 hover:text-animex-blue-600'
                }`}
              >
                <User className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
            )}
          </div>

          {/* Mobile Quick Search, Account & Menu Toggle */}
          <div className="flex items-center gap-2 lg:hidden shrink-0">
            <button
              onClick={() => {
                setActiveTab('products');
                setMobileMenuOpen(false);
                if (onOpenSearch) onOpenSearch();
              }}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
              title={t('searchPlaceholder')}
              aria-label="Search products"
            >
              <Search className="w-5 h-5" />
            </button>

            <button
              onClick={() => {
                setActiveTab('profile');
                setMobileMenuOpen(false);
              }}
              className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-white flex items-center gap-1"
            >
              <User className="w-4 h-4" />
              <span>{currentUser ? currentUser.fullName.split(' ')[0] : 'Sign In'}</span>
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 p-4 space-y-2 shadow-2xl max-h-[80vh] overflow-y-auto">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = activeTab === link.id;
            return (
              <button
                key={link.id}
                onClick={() => {
                  setActiveTab(link.id);
                  setMobileMenuOpen(false);
                }}
                className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-animex-blue-600 text-white'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{link.label}</span>
              </button>
            );
          })}

          <LanguageSwitcher variant="mobile" />

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-2">
            <a
              href={waHref}
              target="_blank"
              rel="noreferrer"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl text-sm font-bold bg-gradient-to-r from-animex-green-600 to-emerald-600 text-white shadow-md transition-all"
            >
              <MessageSquare className="w-4 h-4 fill-current" />
              <span>{t('whatsappInquiry')}</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
