import React, { useState, useRef, useEffect } from 'react';
import { BrandLogo } from './BrandLogo';
import { LanguageSwitcher } from './LanguageSwitcher';
import { UserAvatar } from './UserAvatar';
import { useLanguage } from '../../context/LanguageContext';
import { CustomerUser } from '../../types';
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
  LogOut,
  User,
  ChevronDown,
  Heart,
  Lock,
  Headphones
} from 'lucide-react';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  currentUser?: CustomerUser | null;
  wishlistCount?: number;
  onSelectProfileSection?: (section: 'overview' | 'favorites' | 'security' | 'support') => void;
  onOpenSearch?: () => void;
  onLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  darkMode,
  setDarkMode,
  currentUser,
  wishlistCount = 0,
  onSelectProfileSection,
  onOpenSearch,
  onLogout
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

  const goToProfileSection = (sec: 'overview' | 'favorites' | 'security' | 'support') => {
    setProfileMenuOpen(false);
    setMobileMenuOpen(false);
    if (onSelectProfileSection) {
      onSelectProfileSection(sec);
    } else {
      setActiveTab('profile');
    }
  };

  const navLinks = [
    { id: 'home', label: t('navHome'), icon: Sparkles },
    { id: 'products', label: t('navProducts'), icon: ShieldCheck },
    { id: 'disease-solutions', label: t('navDiseases'), icon: Stethoscope },
    { id: 'dealer-locator', label: t('navDealers'), icon: MapPin },
    { id: 'blogs', label: t('navBlogs'), icon: Award },
    { id: 'contact', label: t('navContact'), icon: Building2 },
  ];

  return (
    <header className="sticky top-0 z-50 transition-colors duration-300">
      {/* Top Corporate Contact Bar */}
      <div className="bg-gradient-to-r from-animex-blue-900 via-animex-blue-800 to-animex-blue-900 text-white text-[11px] sm:text-xs py-2 px-3 sm:px-4 border-b border-animex-blue-700/50">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-2">
          <div className="flex items-center gap-3 sm:gap-6">
            <a href="tel:18001234567" className="flex items-center gap-1.5 hover:text-animex-orange-500 transition-colors">
              <PhoneCall className="w-3.5 h-3.5 text-animex-orange-500 shrink-0" />
              <span className="hidden xs:inline">{t('tollFree')}: </span>
              <strong>1800-123-4567</strong>
            </a>
            <a
              href="https://mail.google.com/mail/?view=cm&fs=1&to=animexanimalhealthcare@gmail.com&su=ANIMEX%20Product%20%2F%20Dealership%20Inquiry"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:flex items-center gap-1.5 hover:text-animex-orange-500 transition-colors"
              title="Send Email via Gmail"
            >
              <Mail className="w-3.5 h-3.5 text-animex-green-500" />
              <span>info@animexhealth.com</span>
            </a>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 ml-auto">
            <span className="hidden lg:inline-block text-slate-300 text-[11px]">
              {t('isoCertified')}
            </span>

            {/* Language Switcher Dropdown */}
            <LanguageSwitcher variant="topbar" />

            {/* Dark / Light Toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-1.5 rounded-full hover:bg-animex-blue-700 text-slate-200 hover:text-white transition-colors"
              title="Toggle theme"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-300" />}
            </button>
          </div>
        </div>
      </div>

      {/* Main Glassmorphism Header Bar */}
      <div className="glass-panel border-b shadow-sm py-2.5 sm:py-3 px-3 sm:px-4 transition-all">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          
          {/* Logo */}
          <div 
            onClick={() => setActiveTab('home')}
            className="cursor-pointer min-w-0"
          >
            <BrandLogo size="md" />
          </div>

          {/* Desktop Navigation Menu */}
          <nav className="hidden lg:flex items-center gap-1 bg-slate-100/60 dark:bg-slate-900/60 p-1 rounded-full border border-slate-200/50 dark:border-slate-800">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = activeTab === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => setActiveTab(link.id)}
                  className={`flex items-center gap-1.5 px-2.5 xl:px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-animex-blue-600 text-white shadow-md shadow-animex-blue-600/25 scale-[1.02]'
                      : 'text-slate-700 dark:text-slate-300 hover:text-animex-blue-600 dark:hover:text-sky-400 hover:bg-white/60 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-animex-orange-400' : 'text-slate-400'}`} />
                  <span>{link.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Desktop Quick Actions */}
          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => {
                setActiveTab('products');
                if (onOpenSearch) onOpenSearch();
              }}
              className="p-2.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-animex-blue-50 dark:hover:bg-slate-700 hover:text-animex-blue-600 transition-colors"
              title={t('searchPlaceholder')}
            >
              <Search className="w-4 h-4" />
            </button>

            <a
              href="https://wa.me/918999323908?text=Hello%20ANIMEX%20Health%20Care,%20I%20want%20product%20information"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 bg-gradient-to-r from-animex-green-600 to-emerald-500 text-white px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap shadow-md shadow-emerald-500/20 hover:opacity-95 transition-all hover:scale-105"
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
                      ? 'bg-animex-orange-500 text-white border-animex-orange-500 shadow-md shadow-animex-orange-500/25'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-animex-orange-500'
                  }`}
                  title={`${currentUser.fullName} - Account & Profile`}
                >
                  <span className="relative shrink-0">
                    <UserAvatar
                      user={currentUser}
                      className="w-6 h-6 rounded-full"
                      textClassName="text-[11px] font-black"
                      fallbackClassName={
                        activeTab === 'profile' || profileMenuOpen
                          ? 'bg-white text-animex-orange-600'
                          : 'bg-gradient-to-tr from-animex-orange-500 to-amber-500 text-white'
                      }
                    />
                    <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-white dark:ring-slate-900" />
                  </span>
                  <span className="max-w-[85px] truncate">Hi, {currentUser.fullName.split(' ')[0] || 'Profile'}</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${profileMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {profileMenuOpen && (
                  <div className="absolute right-0 mt-2.5 w-72 rounded-3xl bg-white dark:bg-slate-900 shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150">
                    {/* User Identity Header */}
                    <div className="p-4 bg-gradient-to-r from-animex-blue-900 via-slate-900 to-animex-blue-950 text-white flex items-center gap-3">
                      <UserAvatar
                        user={currentUser}
                        className="w-11 h-11 rounded-2xl shadow-lg"
                        textClassName="text-lg font-black"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-black truncate">{currentUser.fullName}</div>
                        <div className="text-[10px] text-amber-300 font-bold truncate">{currentUser.role}</div>
                        <div className="text-[10px] text-slate-300 truncate mt-0.5">{currentUser.phone}</div>
                      </div>
                    </div>

                    {/* Profile Navigation Menu */}
                    <div className="p-2 space-y-1 text-xs">
                      <button
                        onClick={() => goToProfileSection('overview')}
                        className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold transition-colors"
                      >
                        <div className="flex items-center gap-2.5">
                          <User className="w-4 h-4 text-animex-blue-500" />
                          <span>My Profile & Account</span>
                        </div>
                        <span className="text-[10px] text-slate-400">Edit</span>
                      </button>

                      <button
                        onClick={() => goToProfileSection('favorites')}
                        className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold transition-colors"
                      >
                        <div className="flex items-center gap-2.5">
                          <Heart className="w-4 h-4 text-rose-500" />
                          <span>Saved Favorites</span>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-500 text-[10px] font-black">
                          {wishlistCount}
                        </span>
                      </button>

                      <button
                        onClick={() => goToProfileSection('security')}
                        className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold transition-colors"
                      >
                        <div className="flex items-center gap-2.5">
                          <Lock className="w-4 h-4 text-amber-500" />
                          <span>Security & Password</span>
                        </div>
                      </button>

                      <button
                        onClick={() => {
                          setProfileMenuOpen(false);
                          setActiveTab('dealer-locator');
                        }}
                        className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold transition-colors"
                      >
                        <div className="flex items-center gap-2.5">
                          <MapPin className="w-4 h-4 text-emerald-500" />
                          <span>Find Nearby Dealers</span>
                        </div>
                      </button>

                      <button
                        onClick={() => goToProfileSection('support')}
                        className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold transition-colors"
                      >
                        <div className="flex items-center gap-2.5">
                          <Headphones className="w-4 h-4 text-sky-500" />
                          <span>Help & Vet Support</span>
                        </div>
                      </button>
                    </div>

                    <div className="p-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
                      <button
                        onClick={() => setDarkMode(!darkMode)}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-bold transition-colors"
                      >
                        {darkMode ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5" />}
                        <span>{darkMode ? 'Light' : 'Dark'}</span>
                      </button>

                      {onLogout && (
                        <button
                          onClick={() => {
                            setProfileMenuOpen(false);
                            onLogout();
                          }}
                          className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-rose-500/15 hover:bg-rose-500 text-rose-500 hover:text-white border border-rose-500/30 text-[11px] font-bold transition-all"
                        >
                          <LogOut className="w-3.5 h-3.5" />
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
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-black whitespace-nowrap border transition-all hover:scale-105 ${
                  activeTab === 'profile'
                    ? 'bg-animex-orange-500 text-white border-animex-orange-500 shadow-md shadow-animex-orange-500/25'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-white border-slate-200 dark:border-slate-700 hover:border-animex-orange-500 hover:text-animex-orange-500'
                }`}
                title="Sign In / Create Farmer & Dealer Account"
              >
                <User className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
            )}
          </div>

          {/* Mobile Quick Search, Profile & Menu Toggle */}
          <div className="flex items-center gap-2 lg:hidden shrink-0">
            <button
              onClick={() => {
                setActiveTab('products');
                setMobileMenuOpen(false);
                if (onOpenSearch) onOpenSearch();
              }}
              className="md:hidden p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
              title={t('searchPlaceholder')}
              aria-label="Search products"
            >
              <Search className="w-5 h-5" />
            </button>

            {currentUser ? (
              <button
                onClick={() => {
                  setActiveTab('profile');
                  setMobileMenuOpen(false);
                }}
                className={`md:hidden p-1.5 rounded-xl border transition-all flex items-center justify-center ${
                  activeTab === 'profile'
                    ? 'bg-animex-orange-500 border-animex-orange-500 text-white shadow-md'
                    : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
                title="My Profile"
                aria-label="My Profile"
              >
                <UserAvatar
                  user={currentUser}
                  className="w-7 h-7 rounded-lg"
                  textClassName="text-xs font-black"
                  fallbackClassName={
                    activeTab === 'profile'
                      ? 'bg-white text-animex-orange-600'
                      : 'bg-gradient-to-tr from-animex-orange-500 to-amber-500 text-white'
                  }
                />
              </button>
            ) : (
              <button
                onClick={() => {
                  setActiveTab('profile');
                  setMobileMenuOpen(false);
                }}
                className={`md:hidden px-2.5 py-1.5 rounded-xl border text-[11px] font-black flex items-center gap-1 transition-all ${
                  activeTab === 'profile'
                    ? 'bg-animex-orange-500 border-animex-orange-500 text-white shadow-md'
                    : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white'
                }`}
                title="Sign In"
              >
                <User className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
            )}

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
        <div className="lg:hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 p-4 space-y-3 animate-in slide-in-from-top duration-200 shadow-2xl max-h-[80vh] overflow-y-auto">
          {currentUser ? (
            <button
              onClick={() => {
                setActiveTab('profile');
                setMobileMenuOpen(false);
              }}
              className={`flex items-center justify-between w-full p-3.5 rounded-2xl border transition-all text-left ${
                activeTab === 'profile'
                  ? 'bg-animex-orange-500 text-white border-animex-orange-500 shadow-md'
                  : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <UserAvatar
                  user={currentUser}
                  className="w-10 h-10 rounded-xl"
                  textClassName="font-black text-sm"
                  fallbackClassName={
                    activeTab === 'profile'
                      ? 'bg-white text-animex-orange-600'
                      : 'bg-gradient-to-tr from-animex-orange-500 to-amber-500 text-white'
                  }
                />
                <div className="min-w-0">
                  <div className="text-sm font-black truncate">{currentUser.fullName}</div>
                  <div className={`text-[11px] font-semibold truncate ${activeTab === 'profile' ? 'text-orange-100' : 'text-slate-400'}`}>
                    {currentUser.role} • View Profile
                  </div>
                </div>
              </div>
              <User className="w-4 h-4 shrink-0" />
            </button>
          ) : (
            <button
              onClick={() => {
                setActiveTab('profile');
                setMobileMenuOpen(false);
              }}
              className="flex items-center justify-between w-full p-3.5 rounded-2xl bg-gradient-to-r from-animex-orange-500 to-amber-500 text-white shadow-md text-left"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-sm font-black">Sign In / Create Account</div>
                  <div className="text-[11px] text-orange-100 font-medium">Farmer &amp; Dealer Account Access</div>
                </div>
              </div>
              <ChevronDown className="w-4 h-4 -rotate-90 shrink-0" />
            </button>
          )}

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
          
          {/* Mobile Language Switcher */}
          <LanguageSwitcher variant="mobile" />

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-2">
            <a
              href="https://wa.me/918999323908?text=Hello%20ANIMEX%20Health%20Care,%20I%20want%20product%20information"
              target="_blank"
              rel="noreferrer"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl text-sm font-bold bg-gradient-to-r from-animex-green-600 to-emerald-500 text-white shadow-md transition-all"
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

