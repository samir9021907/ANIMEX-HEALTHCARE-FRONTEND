import React, { useState, useEffect } from 'react';
import { CustomerUser, Product } from '../types';
import { BrandLogo } from '../components/ui/BrandLogo';
import { UserAvatar, compressProfileImage } from '../components/ui/UserAvatar';
import {
  sanitizeAlphaText,
  sanitizePhoneDigits,
  isValidIndianPhone,
  sanitizeEmailInput,
  isValidEmail,
  hasMinLetters
} from '../utils/validation';
import {
  ShieldCheck,
  Lock,
  Smartphone,
  Mail,
  User,
  MapPin,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  KeyRound,
  LogOut,
  Sparkles,
  PhoneCall,
  RefreshCw,
  Edit3,
  Save,
  Heart,
  Headphones,
  MessageSquare,
  ChevronRight,
  Trash2,
  Calendar,
  Camera
} from 'lucide-react';

interface AuthPageProps {
  currentUser: CustomerUser | null;
  onLoginSuccess: (user: CustomerUser) => void;
  onUpdateProfile?: (user: CustomerUser) => void;
  onLogout: () => void;
  onNavigateHome: () => void;
  onNavigateTab?: (tab: string) => void;
  products?: Product[];
  onOpenProductModal?: (product: Product) => void;
  initialProfileTab?: 'overview' | 'favorites' | 'security' | 'support';
}

const USERS_STORAGE_KEY = 'animex_customer_accounts';

const loadStoredUsers = (): CustomerUser[] => {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {}
  return [];
};

const saveStoredUsers = (users: CustomerUser[]) => {
  try {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  } catch (e) {}
};

export const AuthPage: React.FC<AuthPageProps> = ({
  currentUser,
  onLoginSuccess,
  onUpdateProfile,
  onLogout,
  onNavigateHome,
  onNavigateTab,
  products = [],
  onOpenProductModal,
  initialProfileTab = 'overview'
}) => {
  type AuthMode = 'signin' | 'signup' | 'forgot';
  type ProfileSubTab = 'overview' | 'favorites' | 'security' | 'support';
  const [mode, setMode] = useState<AuthMode>('signup');
  const [signInMethod, setSignInMethod] = useState<'password' | 'otp'>('password');
  const [profileTab, setProfileTab] = useState<ProfileSubTab>(initialProfileTab);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editName, setEditName] = useState(currentUser?.fullName || '');
  const [editDistrict, setEditDistrict] = useState(currentUser?.district || '');
  const [editRole, setEditRole] = useState<CustomerUser['role']>(currentUser?.role || 'Farmer / Dairy Owner');
  const [profileSavedMsg, setProfileSavedMsg] = useState('');
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem('animex_wishlist_items') || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  });
  const [oldPwd, setOldPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [showChangePwd, setShowChangePwd] = useState(false);

  useEffect(() => {
    setProfileTab(initialProfileTab);
  }, [initialProfileTab]);

  useEffect(() => {
    if (currentUser) {
      setEditName(currentUser.fullName);
      setEditDistrict(currentUser.district);
      setEditRole(currentUser.role);
    }
  }, [currentUser]);

  // Common feedback
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Sign In (Password)
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPwd, setShowLoginPwd] = useState(false);

  // OTP Shared State
  const [otpPhone, setOtpPhone] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [enteredOtp, setEnteredOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpTimer, setOtpTimer] = useState(0);

  // Create Account (Sign Up)
  const [signupName, setSignupName] = useState('');
  const [signupPhone, setSignupPhone] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupDistrict, setSignupDistrict] = useState('');
  const [signupRole, setSignupRole] = useState<CustomerUser['role']>('Farmer / Dairy Owner');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupConfirmPwd, setSignupConfirmPwd] = useState('');
  const [showSignupPwd, setShowSignupPwd] = useState(false);
  const [signupOtpStep, setSignupOtpStep] = useState(false);
  const [signupAvatarUrl, setSignupAvatarUrl] = useState('');

  // Forgot Password
  const [forgotPhone, setForgotPhone] = useState('');
  const [forgotOtpStep, setForgotOtpStep] = useState(false);
  const [forgotNewPwd, setForgotNewPwd] = useState('');
  const [forgotConfirmPwd, setForgotConfirmPwd] = useState('');
  const [showForgotPwd, setShowForgotPwd] = useState(false);

  // Brand Showcase Carousel on Login Left Panel
  const [brandSlide, setBrandSlide] = useState(0);
  const brandShowcase = [
    {
      title: 'CALCIMEX-GOLD',
      tag: 'Liquid Calcium • Vitamin D3 & B12',
      image: '/images/calcimex-gold.jpg',
      benefit: 'Higher milk yield & strong lactation support'
    },
    {
      title: 'MILKYMEX-DS™',
      tag: 'Chelated Mineral & Shatavari Mix',
      image: '/images/milkymex-ds.jpg',
      benefit: 'Boosts milk FAT, SNF & dairy immunity'
    },
    {
      title: 'ANIMEX LIV',
      tag: 'Herbal Liver & Digestion Tonic',
      image: '/images/animex-liv.jpg',
      benefit: '100% herbal toxin detox & appetite booster'
    }
  ];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setBrandSlide(prev => (prev + 1) % 3);
    }, 4000);
    return () => window.clearInterval(timer);
  }, []);

  // Countdown timer for Resend OTP
  useEffect(() => {
    if (otpTimer <= 0) return;
    const t = window.setInterval(() => {
      setOtpTimer(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(t);
  }, [otpTimer]);

  const resetMessages = () => {
    setErrorMsg('');
    setSuccessMsg('');
  };

  const switchMode = (nextMode: AuthMode) => {
    resetMessages();
    setMode(nextMode);
    setOtpSent(false);
    setEnteredOtp('');
    setGeneratedOtp('');
    setSignupOtpStep(false);
    setForgotOtpStep(false);
  };

  const issueDemoOtp = (digits: string) => {
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedOtp(code);
    setOtpSent(true);
    setOtpTimer(60);
    setEnteredOtp('');
    setErrorMsg('');
    setSuccessMsg(`6-digit OTP generated for +91 ${digits}.`);
  };

  // ─── 1. SIGN IN WITH PASSWORD ───────────────────────────────────────────
  const handlePasswordSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();

    const identifier = loginIdentifier.trim().toLowerCase();
    if (!identifier) {
      setErrorMsg('Please enter your registered 10-digit Mobile Number or Email.');
      return;
    }
    if (!loginPassword || loginPassword.length < 6) {
      setErrorMsg('Please enter your password (minimum 6 characters).');
      return;
    }

    const users = loadStoredUsers();
    const digitsOnly = identifier.replace(/\D/g, '');
    const normalizedPhone = digitsOnly.length === 12 && digitsOnly.startsWith('91') ? digitsOnly.slice(2) : digitsOnly;

    const matched = users.find(u => {
      const userDigits = u.phone.replace(/\D/g, '').slice(-10);
      return (u.email.toLowerCase() === identifier || (normalizedPhone.length === 10 && userDigits === normalizedPhone));
    });

    if (!matched) {
      setErrorMsg('Account not found. Please click "Create Account" first to register.');
      return;
    }

    if (matched.password !== loginPassword) {
      setErrorMsg('Incorrect password. Try again or use "Forgot Password".');
      return;
    }

    setSuccessMsg(`Welcome back, ${matched.fullName}!`);
    onLoginSuccess(matched);
  };

  // ─── 2. SIGN IN WITH MOBILE OTP ─────────────────────────────────────────
  const handleSendSignInOtp = (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();

    if (!isValidIndianPhone(otpPhone)) {
      setErrorMsg('Enter valid 10-digit mobile number starting with 6, 7, 8, or 9.');
      return;
    }

    const users = loadStoredUsers();
    const matched = users.find(u => u.phone.replace(/\D/g, '').slice(-10) === otpPhone);
    if (!matched) {
      setErrorMsg('This mobile number is not registered yet. Please create an account first.');
      return;
    }

    issueDemoOtp(otpPhone);
  };

  const handleVerifySignInOtp = (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();

    if (enteredOtp.trim() !== generatedOtp) {
      setErrorMsg('Invalid 6-digit OTP. Please enter the correct OTP.');
      return;
    }

    const users = loadStoredUsers();
    const matched = users.find(u => u.phone.replace(/\D/g, '').slice(-10) === otpPhone);
    if (!matched) {
      setErrorMsg('Account not found. Please create an account.');
      return;
    }

    setSuccessMsg(`OTP verified! Welcome back, ${matched.fullName}.`);
    onLoginSuccess(matched);
  };

  // ─── 3. CREATE ACCOUNT (WITH MOBILE OTP VERIFICATION) ───────────────────
  const handleStartSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();

    if (!signupName.trim() || signupName.trim().length < 3 || !hasMinLetters(signupName, 3)) {
      setErrorMsg('Enter valid Full Name (letters only, minimum 3 characters).');
      return;
    }
    if (!isValidIndianPhone(signupPhone)) {
      setErrorMsg('Enter valid 10-digit Indian mobile number starting with 6-9.');
      return;
    }
    if (!signupEmail.trim() || !isValidEmail(signupEmail)) {
      setErrorMsg('Enter a valid Email Address (e.g. name@gmail.com).');
      return;
    }
    if (!signupDistrict.trim() || signupDistrict.trim().length < 2 || !hasMinLetters(signupDistrict, 2)) {
      setErrorMsg('Enter valid City / District (letters only, min 2 chars).');
      return;
    }
    if (signupPassword.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }
    if (signupPassword !== signupConfirmPwd) {
      setErrorMsg('Password and Confirm Password do not match.');
      return;
    }

    const users = loadStoredUsers();
    const duplicatePhone = users.some(u => u.phone.replace(/\D/g, '').slice(-10) === signupPhone);
    const duplicateEmail = users.some(u => u.email.toLowerCase() === signupEmail.trim().toLowerCase());

    if (duplicatePhone) {
      setErrorMsg('An account with this Mobile Number already exists. Please Sign In.');
      return;
    }
    if (duplicateEmail) {
      setErrorMsg('An account with this Email already exists. Please Sign In.');
      return;
    }

    setSignupOtpStep(true);
    issueDemoOtp(signupPhone);
  };

  const handleCompleteSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();

    if (enteredOtp.trim() !== generatedOtp) {
      setErrorMsg('Incorrect OTP! Please verify the 6-digit OTP to create your account.');
      return;
    }

    const newUser: CustomerUser = {
      id: `usr-${Date.now()}`,
      fullName: signupName.trim(),
      phone: `+91 ${signupPhone}`,
      email: signupEmail.trim().toLowerCase(),
      district: signupDistrict.trim(),
      role: signupRole,
      password: signupPassword,
      createdAt: new Date().toISOString().split('T')[0],
      avatarUrl: signupAvatarUrl || undefined,
    };

    const existing = loadStoredUsers();
    saveStoredUsers([newUser, ...existing]);
    setSuccessMsg('Account created and mobile verified successfully!');
    onLoginSuccess(newUser);
  };

  // ─── 4. FORGOT PASSWORD FLOW ────────────────────────────────────────────
  const handleSendForgotOtp = (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();

    if (!isValidIndianPhone(forgotPhone)) {
      setErrorMsg('Enter your registered 10-digit mobile number.');
      return;
    }

    const users = loadStoredUsers();
    const matched = users.find(u => u.phone.replace(/\D/g, '').slice(-10) === forgotPhone);
    if (!matched) {
      setErrorMsg('No account found with this mobile number.');
      return;
    }

    setForgotOtpStep(true);
    issueDemoOtp(forgotPhone);
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();

    if (enteredOtp.trim() !== generatedOtp) {
      setErrorMsg('Invalid 6-digit OTP. Please check the verification code.');
      return;
    }
    if (forgotNewPwd.length < 6) {
      setErrorMsg('New password must be at least 6 characters.');
      return;
    }
    if (forgotNewPwd !== forgotConfirmPwd) {
      setErrorMsg('New password and Confirm password do not match.');
      return;
    }

    const users = loadStoredUsers();
    const updatedUsers = users.map(u => {
      if (u.phone.replace(/\D/g, '').slice(-10) === forgotPhone) {
        return { ...u, password: forgotNewPwd };
      }
      return u;
    });
    saveStoredUsers(updatedUsers);

    setMode('signin');
    setSignInMethod('password');
    setLoginIdentifier(forgotPhone);
    setLoginPassword('');
    setForgotOtpStep(false);
    setForgotNewPwd('');
    setForgotConfirmPwd('');
    setSuccessMsg('Password reset successfully! You can now Sign In with your new password.');
  };

  // ─── IF ALREADY LOGGED IN: MODERN MY ACCOUNT / PROFILE HUB ─────────────
  if (currentUser) {
    const savedProducts = products.filter(p => wishlistIds.includes(p.id));

    const handleSaveProfile = (e: React.FormEvent) => {
      e.preventDefault();
      if (!editName.trim() || editName.trim().length < 3 || !hasMinLetters(editName, 3)) {
        setProfileSavedMsg('Please enter a valid full name (min 3 letters).');
        return;
      }
      if (!editDistrict.trim() || editDistrict.trim().length < 2 || !hasMinLetters(editDistrict, 2)) {
        setProfileSavedMsg('Please enter a valid district / city.');
        return;
      }
      const updated: CustomerUser = {
        ...currentUser,
        fullName: editName.trim(),
        district: editDistrict.trim(),
        role: editRole
      };
      const existing = loadStoredUsers();
      const updatedList = existing.map(u => (u.id === currentUser.id ? updated : u));
      saveStoredUsers(updatedList);
      if (onUpdateProfile) onUpdateProfile(updated);
      setIsEditingProfile(false);
      setProfileSavedMsg('Profile updated successfully!');
      setTimeout(() => setProfileSavedMsg(''), 4000);
    };

    const handleChangePassword = (e: React.FormEvent) => {
      e.preventDefault();
      if (currentUser.password && oldPwd !== currentUser.password) {
        setProfileSavedMsg('Current password is incorrect.');
        return;
      }
      if (newPwd.length < 6) {
        setProfileSavedMsg('New password must be at least 6 characters.');
        return;
      }
      if (newPwd !== confirmPwd) {
        setProfileSavedMsg('New password and Confirm password do not match.');
        return;
      }
      const updated: CustomerUser = { ...currentUser, password: newPwd };
      const existing = loadStoredUsers();
      const updatedList = existing.map(u => (u.id === currentUser.id ? updated : u));
      saveStoredUsers(updatedList);
      if (onUpdateProfile) onUpdateProfile(updated);
      setOldPwd('');
      setNewPwd('');
      setConfirmPwd('');
      setProfileSavedMsg('Password updated successfully!');
      setTimeout(() => setProfileSavedMsg(''), 4000);
    };

    const handleRemoveFavorite = (productId: string) => {
      const next = wishlistIds.filter(id => id !== productId);
      setWishlistIds(next);
      try {
        localStorage.setItem('animex_wishlist_items', JSON.stringify(next));
      } catch (e) {}
    };

    const handleProfilePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const compressed = await compressProfileImage(file, 256);
        const updated: CustomerUser = { ...currentUser, avatarUrl: compressed };
        const existing = loadStoredUsers();
        const updatedList = existing.map(u => (u.id === currentUser.id ? updated : u));
        saveStoredUsers(updatedList);
        if (onUpdateProfile) onUpdateProfile(updated);
        setProfileSavedMsg('Profile photo updated successfully!');
        setTimeout(() => setProfileSavedMsg(''), 4000);
      } catch (err) {
        setProfileSavedMsg('Could not read selected photo. Please try another image.');
      }
    };

    const handleRemoveProfilePhoto = () => {
      const updated: CustomerUser = { ...currentUser, avatarUrl: undefined };
      const existing = loadStoredUsers();
      const updatedList = existing.map(u => (u.id === currentUser.id ? updated : u));
      saveStoredUsers(updatedList);
      if (onUpdateProfile) onUpdateProfile(updated);
      setProfileSavedMsg('Profile photo reset to default.');
      setTimeout(() => setProfileSavedMsg(''), 4000);
    };

    const accountTabs: { id: 'overview' | 'favorites' | 'security' | 'support'; label: string; icon: any; badge?: number }[] = [
      { id: 'overview', label: 'My Profile', icon: User },
      { id: 'favorites', label: 'Saved Favorites', icon: Heart, badge: savedProducts.length },
      { id: 'security', label: 'Security & Password', icon: Lock },
      { id: 'support', label: 'Help & Support', icon: Headphones }
    ];

    return (
      <div className="max-w-6xl mx-auto px-3 sm:px-4 py-6 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

          {/* LEFT SIDEBAR: PROFILE SUMMARY & NAVIGATION (LIKE MODERN ONLINE SITES) */}
          <aside className="lg:col-span-4 space-y-4">
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
              <div className="bg-gradient-to-br from-animex-blue-900 via-slate-900 to-[#1D1008] p-5 sm:p-6 text-white">
                <div className="flex items-center gap-4">
                  <div className="relative shrink-0 group">
                    <UserAvatar
                      user={currentUser}
                      className="w-16 h-16 rounded-2xl shadow-lg border-2 border-white/15"
                      textClassName="text-2xl font-black"
                    />
                    <label
                      title="Upload or change profile photo"
                      className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-xl bg-animex-orange-500 hover:bg-animex-orange-600 text-white border-2 border-slate-900 flex items-center justify-center cursor-pointer shadow-md transition-transform hover:scale-110"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleProfilePhotoUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] font-black uppercase tracking-widest bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2.5 py-0.5 rounded-full inline-block">
                      {currentUser.role}
                    </span>
                    <h2 className="text-lg sm:text-xl font-black mt-1 truncate">{currentUser.fullName}</h2>
                    <p className="text-[11px] text-slate-300 truncate">{currentUser.phone}</p>
                    <div className="flex items-center gap-3 mt-1">
                      <label className="text-[10px] font-bold text-amber-300 hover:text-amber-200 cursor-pointer underline">
                        {currentUser.avatarUrl ? 'Change Photo' : 'Add Profile Photo'}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleProfilePhotoUpload}
                          className="hidden"
                        />
                      </label>
                      {currentUser.avatarUrl && (
                        <button
                          type="button"
                          onClick={handleRemoveProfilePhoto}
                          className="text-[10px] font-bold text-rose-300 hover:text-rose-200"
                        >
                          Reset Default
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 mt-5 pt-4 border-t border-white/10 text-center text-xs">
                  <div className="bg-white/5 rounded-xl p-2.5">
                    <span className="text-[10px] text-slate-400 block">Saved Favorites</span>
                    <strong className="text-sm font-black text-amber-400">{savedProducts.length} Items</strong>
                  </div>
                  <div className="bg-white/5 rounded-xl p-2.5">
                    <span className="text-[10px] text-slate-400 block">Member Since</span>
                    <strong className="text-xs font-black text-sky-300">{currentUser.createdAt}</strong>
                  </div>
                </div>
              </div>

              {/* Navigation Tabs (Horizontal scroll on mobile, Vertical stack on desktop) */}
              <div className="p-2.5 sm:p-3 flex lg:flex-col gap-1.5 overflow-x-auto">
                {accountTabs.map(tab => {
                  const Icon = tab.icon;
                  const active = profileTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => {
                        setProfileTab(tab.id);
                        setProfileSavedMsg('');
                      }}
                      className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap lg:w-full shrink-0 ${
                        active
                          ? 'bg-gradient-to-r from-animex-orange-500 to-amber-600 text-white shadow-md shadow-animex-orange-500/25'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{tab.label}</span>
                      </div>
                      {typeof tab.badge === 'number' ? (
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                          active ? 'bg-white text-animex-orange-600' : 'bg-rose-500/15 text-rose-500'
                        }`}>
                          {tab.badge}
                        </span>
                      ) : (
                        <ChevronRight className={`hidden lg:block w-3.5 h-3.5 ${active ? 'text-white' : 'text-slate-400'}`} />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="p-3 pt-1 border-t border-slate-100 dark:border-slate-800">
                <button
                  onClick={onLogout}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white border border-rose-500/25 text-xs font-extrabold transition-all"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out of Account</span>
                </button>
              </div>
            </div>
          </aside>

          {/* RIGHT MAIN ACCOUNT PANEL */}
          <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl p-5 sm:p-8 space-y-6">

            {profileSavedMsg && (
              <div className={`p-3.5 rounded-xl border text-xs font-bold flex items-center gap-2 ${
                profileSavedMsg.includes('successfully')
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500 dark:text-emerald-300'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-500 dark:text-rose-300'
              }`}>
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{profileSavedMsg}</span>
              </div>
            )}

            {/* TAB 1: PERSONAL PROFILE */}
            {profileTab === 'overview' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                  <div>
                    <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">Personal Information</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Manage your ANIMEX customer identity & farm/store details</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditingProfile(!isEditingProfile);
                      setProfileSavedMsg('');
                    }}
                    className="self-start sm:self-auto px-4 py-2 rounded-xl bg-animex-blue-600/10 hover:bg-animex-blue-600 text-animex-blue-600 dark:text-sky-400 hover:text-white border border-animex-blue-500/30 text-xs font-bold flex items-center gap-1.5 transition-all"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>{isEditingProfile ? 'Cancel Edit' : 'Edit Details'}</span>
                  </button>
                </div>

                {isEditingProfile ? (
                  <form onSubmit={handleSaveProfile} className="space-y-4 text-xs bg-slate-50 dark:bg-slate-800/40 p-4 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="font-extrabold text-slate-700 dark:text-slate-300">Full Name *</label>
                        <input
                          type="text"
                          maxLength={60}
                          value={editName}
                          onChange={e => setEditName(sanitizeAlphaText(e.target.value))}
                          className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-slate-900 dark:text-white outline-none focus:border-animex-orange-500"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-extrabold text-slate-700 dark:text-slate-300">Account Type *</label>
                        <select
                          value={editRole}
                          onChange={e => setEditRole(e.target.value as any)}
                          className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-slate-900 dark:text-white outline-none focus:border-animex-orange-500 font-bold"
                        >
                          <option value="Farmer / Dairy Owner">Farmer / Dairy Owner</option>
                          <option value="Veterinary Doctor">Veterinary Doctor</option>
                          <option value="Medical Store / Dealer">Medical Store / Dealer</option>
                        </select>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="font-extrabold text-slate-700 dark:text-slate-300">District / City *</label>
                      <input
                        type="text"
                        maxLength={50}
                        value={editDistrict}
                        onChange={e => setEditDistrict(sanitizeAlphaText(e.target.value))}
                        className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-slate-900 dark:text-white outline-none focus:border-animex-orange-500"
                      />
                    </div>
                    <div className="flex flex-wrap justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setIsEditingProfile(false)}
                        className="px-4 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2.5 rounded-xl bg-animex-orange-500 hover:bg-animex-orange-600 text-white font-black flex items-center gap-1.5 shadow-md"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>Save Changes</span>
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-1">
                      <span className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-animex-orange-500" />
                        <span>Full Name</span>
                      </span>
                      <span className="font-black text-sm text-slate-900 dark:text-white block">{currentUser.fullName}</span>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-1">
                      <span className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1.5">
                        <Smartphone className="w-3.5 h-3.5 text-emerald-500" />
                        <span>Verified Mobile Number</span>
                      </span>
                      <span className="font-black text-sm text-slate-900 dark:text-white block">{currentUser.phone}</span>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-1">
                      <span className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-sky-500" />
                        <span>Email Address</span>
                      </span>
                      <span className="font-black text-sm text-slate-900 dark:text-white block break-all">{currentUser.email}</span>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-1">
                      <span className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-rose-500" />
                        <span>District / City</span>
                      </span>
                      <span className="font-black text-sm text-slate-900 dark:text-white block">{currentUser.district}</span>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-1">
                      <span className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-amber-500" />
                        <span>Account Role</span>
                      </span>
                      <span className="font-black text-sm text-slate-900 dark:text-white block">{currentUser.role}</span>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-1">
                      <span className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-purple-500" />
                        <span>Joined On</span>
                      </span>
                      <span className="font-black text-sm text-slate-900 dark:text-white block">{currentUser.createdAt}</span>
                    </div>
                  </div>
                )}

                <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-500" />
                  <span>Your ANIMEX account is verified and synced for instant WhatsApp quotes & dealer priority support.</span>
                </div>

                <div className="flex flex-wrap justify-end gap-3 pt-2">
                  <button
                    onClick={onNavigateHome}
                    className="w-full sm:w-auto justify-center px-6 py-3 rounded-xl bg-gradient-to-r from-animex-orange-500 to-amber-600 text-white text-xs font-black flex items-center gap-2 shadow-lg hover:scale-105 transition-all"
                  >
                    <span>Explore Products Catalog</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* TAB 2: SAVED FAVORITES / WISHLIST */}
            {profileTab === 'favorites' && (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-slate-800">
                  <div>
                    <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">Saved Veterinary Products</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Your bookmarked mineral mixtures, calcium tonics & formulations</p>
                  </div>
                  <span className="self-start sm:self-auto px-3 py-1 rounded-full bg-rose-500/15 text-rose-500 text-xs font-black">
                    {savedProducts.length} Saved
                  </span>
                </div>

                {savedProducts.length === 0 ? (
                  <div className="text-center py-12 px-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-3">
                    <Heart className="w-10 h-10 text-slate-400 mx-auto" />
                    <h4 className="text-sm font-black text-slate-800 dark:text-white">No Saved Favorites Yet</h4>
                    <p className="text-xs text-slate-500 max-w-sm mx-auto">
                      Browse our Products Catalog and tap the heart icon on any product to save it here for quick repeat orders.
                    </p>
                    <button
                      onClick={() => (onNavigateTab ? onNavigateTab('products') : onNavigateHome())}
                      className="px-5 py-2.5 rounded-xl bg-animex-orange-500 hover:bg-animex-orange-600 text-white text-xs font-black inline-flex items-center gap-2"
                    >
                      <span>Browse Products</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {savedProducts.map(prod => (
                      <div key={prod.id} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <img
                            src={prod.image}
                            alt={prod.title}
                            className="w-16 h-16 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0 cursor-pointer"
                            onClick={() => onOpenProductModal && onOpenProductModal(prod)}
                          />
                          <div className="min-w-0 flex-1">
                            <span className="text-[10px] font-black uppercase text-animex-orange-500">{prod.category}</span>
                            <h4
                              onClick={() => onOpenProductModal && onOpenProductModal(prod)}
                              className="text-xs font-black text-slate-900 dark:text-white line-clamp-2 cursor-pointer hover:text-animex-orange-500 mt-0.5"
                            >
                              {prod.title}
                            </h4>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-1">{prod.variants.join(', ')}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-700/70">
                          {onOpenProductModal && (
                            <button
                              onClick={() => onOpenProductModal(prod)}
                              className="flex-1 py-2 px-3 rounded-xl bg-animex-blue-600 hover:bg-animex-blue-700 text-white text-[11px] font-bold"
                            >
                              View Details
                            </button>
                          )}
                          <a
                            href={`https://wa.me/918999323908?text=Hello%20ANIMEX,%20I%20want%20quote%20for%20${encodeURIComponent(prod.title)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="p-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500 text-emerald-500 hover:text-white border border-emerald-500/30 transition-all"
                            title="WhatsApp Inquiry"
                          >
                            <MessageSquare className="w-4 h-4" />
                          </a>
                          <button
                            onClick={() => handleRemoveFavorite(prod.id)}
                            className="p-2 rounded-xl bg-rose-500/15 hover:bg-rose-500 text-rose-500 hover:text-white border border-rose-500/30 transition-all"
                            title="Remove from Favorites"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: SECURITY & CHANGE PASSWORD */}
            {profileTab === 'security' && (
              <div className="space-y-5">
                <div className="pb-4 border-b border-slate-100 dark:border-slate-800">
                  <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">Security & Password</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Keep your ANIMEX farmer/dealer account secure with a strong password</p>
                </div>

                <form onSubmit={handleChangePassword} className="space-y-4 text-xs max-w-md">
                  {currentUser.password && (
                    <div className="space-y-1">
                      <label className="font-extrabold text-slate-700 dark:text-slate-300">Current Password *</label>
                      <input
                        type={showChangePwd ? 'text' : 'password'}
                        value={oldPwd}
                        onChange={e => setOldPwd(e.target.value)}
                        placeholder="Enter current password"
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-slate-900 dark:text-white outline-none focus:border-animex-orange-500"
                      />
                    </div>
                  )}

                  <div className="space-y-1">
                    <label className="font-extrabold text-slate-700 dark:text-slate-300">New Password * (Min 6 chars)</label>
                    <div className="relative">
                      <input
                        type={showChangePwd ? 'text' : 'password'}
                        value={newPwd}
                        onChange={e => setNewPwd(e.target.value)}
                        placeholder="Enter new password"
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-slate-900 dark:text-white outline-none focus:border-animex-orange-500 pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowChangePwd(!showChangePwd)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                      >
                        {showChangePwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="font-extrabold text-slate-700 dark:text-slate-300">Confirm New Password *</label>
                    <input
                      type={showChangePwd ? 'text' : 'password'}
                      value={confirmPwd}
                      onChange={e => setConfirmPwd(e.target.value)}
                      placeholder="Re-enter new password"
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-slate-900 dark:text-white outline-none focus:border-animex-orange-500"
                    />
                  </div>

                  <button
                    type="submit"
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-animex-blue-600 to-animex-blue-700 hover:from-animex-orange-500 hover:to-amber-600 text-white font-black text-xs shadow-lg transition-all"
                  >
                    Update Account Password
                  </button>
                </form>
              </div>
            )}

            {/* TAB 4: HELP & VETERINARY SUPPORT */}
            {profileTab === 'support' && (
              <div className="space-y-5">
                <div className="pb-4 border-b border-slate-100 dark:border-slate-800">
                  <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">Help & Veterinary Customer Care</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Direct access to ANIMEX livestock specialists & dealer desk</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 space-y-3">
                    <div className="flex items-center gap-2 font-black text-emerald-500 uppercase text-[11px]">
                      <MessageSquare className="w-4 h-4" />
                      <span>24x7 WhatsApp Desk</span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                      Chat directly with our veterinary team for dosage advice, milk fat boosters, or bulk dealer pricing.
                    </p>
                    <a
                      href={`https://wa.me/918999323908?text=Hello%20ANIMEX,%20I%20am%20${encodeURIComponent(currentUser.fullName)}%20from%20${encodeURIComponent(currentUser.district)}.%20I%20need%20support.`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-md transition-all"
                    >
                      <span>Open WhatsApp Chat</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  </div>

                  <div className="p-5 rounded-2xl bg-animex-blue-500/10 border border-animex-blue-500/25 space-y-3">
                    <div className="flex items-center gap-2 font-black text-sky-400 uppercase text-[11px]">
                      <PhoneCall className="w-4 h-4" />
                      <span>Toll-Free & Direct Helpline</span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                      Speak with our registered Kopargaon headquarters team for dealership or dispatch assistance.
                    </p>
                    <a
                      href="tel:18001234567"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-animex-blue-600 hover:bg-animex-blue-700 text-white font-bold shadow-md transition-all"
                    >
                      <span>Call 1800-123-4567</span>
                    </a>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    onClick={() => (onNavigateTab ? onNavigateTab('dealer-locator') : onNavigateHome())}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-2"
                  >
                    <MapPin className="w-4 h-4 text-animex-orange-500" />
                    <span>Locate Nearest Stockist</span>
                  </button>
                  <button
                    onClick={() => (onNavigateTab ? onNavigateTab('contact') : onNavigateHome())}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-2"
                  >
                    <Mail className="w-4 h-4 text-sky-500" />
                    <span>Corporate & Contact Page</span>
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    );
  }

  // ─── AUTHENTICATION SPLIT CARD ──────────────────────────────────────────
  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden py-5 sm:py-12 px-3 sm:px-4 bg-gradient-to-br from-slate-100 via-sky-50 to-orange-50 dark:from-[#040B1A] dark:via-[#07142B] dark:to-[#0A1324]">
      {/* Subtle Ambient Blue & Orange Page Glow */}
      <div className="absolute -top-28 -left-28 w-[420px] h-[420px] bg-sky-500/15 dark:bg-sky-500/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-28 -right-28 w-[420px] h-[420px] bg-orange-500/15 dark:bg-orange-500/15 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-5xl mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl sm:rounded-3xl overflow-hidden shadow-[0_28px_70px_-15px_rgba(2,6,23,0.75)] transition-all duration-500 border border-slate-200/80 dark:border-slate-700/70 bg-white dark:bg-[#0D172B]">

        {/* LEFT BRAND PANEL (UNIQUE ANIMEX VETERINARY SHOWCASE & GLASS TELEMETRY) */}
        <div className="lg:col-span-5 bg-[radial-gradient(circle_at_top_left,_#124A86_0%,_#092144_48%,_#051126_100%)] text-white p-5 sm:p-7 flex flex-col justify-between relative overflow-hidden lg:border-r lg:border-white/10">
          {/* Top Signature Gradient Accent */}
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-sky-400 via-animex-orange-500 to-emerald-400" />
          {/* Subtle Dot Grid Pattern */}
          <div
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{
              backgroundImage: 'radial-gradient(rgba(255,255,255,0.22) 1px, transparent 1px)',
              backgroundSize: '20px 20px'
            }}
          />
          <div className="absolute -top-20 -left-20 w-72 h-72 bg-sky-400/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -right-20 w-72 h-72 bg-animex-orange-500/25 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 space-y-4 sm:space-y-5">
            <div className="flex items-center justify-between gap-2">
              <BrandLogo size="md" className="text-white" />
              <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/30 shrink-0">
                ISO & GMP
              </span>
            </div>

            <div>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full bg-orange-500/15 text-amber-300 border border-orange-400/35 backdrop-blur-md">
                <Sparkles className="w-3 h-3 text-amber-300" />
                <span>Farmer & Dealer Portal</span>
              </span>
              <h1 className="text-xl sm:text-2xl xl:text-3xl font-black mt-2.5 leading-tight text-white tracking-tight">
                Welcome to{' '}
                <span className="bg-gradient-to-r from-white via-sky-200 to-amber-300 bg-clip-text text-transparent">
                  ANIMEX Animal Health Care
                </span>
              </h1>
              <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                India&apos;s trusted livestock nutrition &amp; veterinary formulations platform.
              </p>
            </div>

            {/* Overlapping Livestock Species Cluster */}
            <div className="flex items-center gap-3 pt-1">
              <div className="flex -space-x-2.5 shrink-0">
                {[
                  { src: '/images/animals/cow.png', alt: 'Cow' },
                  { src: '/images/animals/buffalo.png', alt: 'Buffalo' },
                  { src: '/images/animals/goat.png', alt: 'Goat' },
                  { src: '/images/animals/poultry.png', alt: 'Poultry' }
                ].map((an) => (
                  <img
                    key={an.alt}
                    src={an.src}
                    alt={an.alt}
                    className="w-8 h-8 rounded-full object-cover border-2 border-[#092144] bg-slate-800 shadow-md"
                  />
                ))}
              </div>
              <div className="text-[11px] leading-tight">
                <span className="font-black text-white block">10,000+ Farmers &amp; Clinics</span>
                <span className="text-sky-300 font-semibold">Cattle • Buffalo • Goat • Poultry</span>
              </div>
            </div>

            {/* Interactive Flagship Product Spotlight Card */}
            <div className="hidden sm:block rounded-2xl bg-white/[0.06] border border-white/15 backdrop-blur-md p-3.5 shadow-xl space-y-3 transition-all">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Flagship Formulation</span>
                </span>
                <div className="flex items-center gap-1.5">
                  {brandShowcase.map((item, idx) => (
                    <button
                      key={item.title}
                      type="button"
                      onClick={() => setBrandSlide(idx)}
                      aria-label={`Preview ${item.title}`}
                      className={`h-1.5 rounded-full transition-all ${
                        brandSlide === idx ? 'w-5 bg-animex-orange-500' : 'w-1.5 bg-white/30 hover:bg-white/60'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <img
                  src={brandShowcase[brandSlide].image}
                  alt={brandShowcase[brandSlide].title}
                  className="w-14 h-14 rounded-xl object-cover border border-white/20 bg-white shrink-0 shadow-md"
                />
                <div className="min-w-0 flex-1">
                  <div className="text-[10px] font-bold text-sky-300 truncate">{brandShowcase[brandSlide].tag}</div>
                  <div className="text-sm font-black text-white truncate">{brandShowcase[brandSlide].title}</div>
                  <div className="text-[11px] text-emerald-300 font-medium line-clamp-1 mt-0.5">
                    {brandShowcase[brandSlide].benefit}
                  </div>
                </div>
              </div>
            </div>

            {/* Trust Stats Strip */}
            <div className="hidden sm:grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-white/[0.05] border border-white/10 py-2 px-1">
                <span className="text-sm font-black text-amber-300 block leading-none">50+</span>
                <span className="text-[10px] text-slate-300 mt-1 block">Products</span>
              </div>
              <div className="rounded-xl bg-white/[0.05] border border-white/10 py-2 px-1">
                <span className="text-sm font-black text-sky-300 block leading-none">1,000+</span>
                <span className="text-[10px] text-slate-300 mt-1 block">Dealers</span>
              </div>
              <div className="rounded-xl bg-white/[0.05] border border-white/10 py-2 px-1">
                <span className="text-sm font-black text-emerald-300 block leading-none">100%</span>
                <span className="text-[10px] text-slate-300 mt-1 block">Verified</span>
              </div>
            </div>
          </div>

          <div className="relative z-10 pt-3.5 border-t border-white/10 mt-4 sm:mt-5 text-[11px] text-slate-300 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-orange-500/20 border border-orange-400/30 flex items-center justify-center shrink-0">
                <PhoneCall className="w-3.5 h-3.5 text-amber-300" />
              </div>
              <span>Toll-Free: <strong className="text-white">1800-123-4567</strong></span>
            </div>
            <span className="text-[10px] text-emerald-300 font-bold hidden sm:inline">GMP Certified</span>
          </div>
        </div>

        {/* RIGHT AUTH FORM PANEL */}
        <div className="lg:col-span-7 p-4 sm:p-10 space-y-5 sm:space-y-6">

          {/* Top Mode Tabs */}
          {mode !== 'forgot' ? (
            <div className="flex bg-slate-100 dark:bg-slate-800 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-700 gap-1.5">
              <button
                type="button"
                onClick={() => switchMode('signup')}
                className={`flex-1 py-2.5 rounded-xl text-xs font-black transition-all duration-200 ${
                  mode === 'signup'
                    ? 'bg-gradient-to-r from-animex-blue-600 to-animex-blue-700 text-white shadow-md shadow-animex-blue-600/25'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-animex-blue-600/10 hover:text-animex-blue-600 dark:hover:text-sky-400'
                }`}
              >
                Create Account (New User)
              </button>
              <button
                type="button"
                onClick={() => switchMode('signin')}
                className={`flex-1 py-2.5 rounded-xl text-xs font-black transition-all duration-200 ${
                  mode === 'signin'
                    ? 'bg-gradient-to-r from-animex-blue-600 to-animex-blue-700 text-white shadow-md shadow-animex-blue-600/25'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-animex-blue-600/10 hover:text-animex-blue-600 dark:hover:text-sky-400'
                }`}
              >
                Sign In (Login)
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-animex-orange-500" />
                <h2 className="text-lg font-black text-slate-900 dark:text-white">Reset Forgotten Password</h2>
              </div>
              <button
                type="button"
                onClick={() => switchMode('signin')}
                className="text-xs font-bold text-animex-blue-600 dark:text-sky-400 hover:underline"
              >
                ← Back to Sign In
              </button>
            </div>
          )}

          {/* Error & Success Alerts */}
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-300 text-xs font-semibold flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Demo OTP Display Box (Shown whenever an OTP is active) */}
          {otpSent && generatedOtp && (
            <div className="p-3.5 rounded-2xl bg-amber-500/15 border border-amber-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div>
                <span className="text-[10px] font-black uppercase text-amber-600 dark:text-amber-400 block">
                  Demo SMS Verification Code (Test Mode)
                </span>
                <span className="text-slate-700 dark:text-slate-200 font-semibold">
                  Your 6-digit OTP is: <strong className="text-base font-mono text-animex-orange-500 tracking-widest ml-1">{generatedOtp}</strong>
                </span>
              </div>
              <button
                type="button"
                onClick={() => setEnteredOtp(generatedOtp)}
                className="px-3 py-1.5 rounded-xl bg-animex-orange-500 hover:bg-animex-orange-600 text-white font-bold text-[11px] shrink-0"
              >
                Auto-Fill OTP
              </button>
            </div>
          )}

          {/* =============================================================== */}
          {/* FLOW 1: SIGN IN                                                 */}
          {/* =============================================================== */}
          {mode === 'signin' && (
            <div className="space-y-5">
              {/* Password vs Mobile OTP Toggle */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    resetMessages();
                    setSignInMethod('password');
                    setOtpSent(false);
                  }}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-bold border transition-all ${
                    signInMethod === 'password'
                      ? 'bg-sky-500/15 border-sky-500 text-sky-600 dark:text-sky-400'
                      : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-sky-500/50'
                  }`}
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Password Login</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetMessages();
                    setSignInMethod('otp');
                  }}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-bold border transition-all ${
                    signInMethod === 'otp'
                      ? 'bg-animex-orange-500/10 border-animex-orange-500 text-animex-orange-500'
                      : 'border-slate-200 dark:border-slate-700 text-slate-500'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Mobile OTP Login</span>
                </button>
              </div>

              {signInMethod === 'password' ? (
                <form onSubmit={handlePasswordSignIn} noValidate className="space-y-4 text-xs">
                  <div className="space-y-1">
                    <label className="font-extrabold text-slate-700 dark:text-slate-300">
                      Registered Mobile Number or Email *
                    </label>
                    <input
                      type="text"
                      value={loginIdentifier}
                      onChange={e => {
                        setLoginIdentifier(e.target.value);
                        resetMessages();
                      }}
                      placeholder="e.g. 9876543210 or farmer@gmail.com"
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-3 text-slate-900 dark:text-white outline-none focus:border-animex-orange-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="font-extrabold text-slate-700 dark:text-slate-300">Password *</label>
                      <button
                        type="button"
                        onClick={() => switchMode('forgot')}
                        className="text-[11px] font-bold text-animex-orange-500 hover:underline"
                      >
                        Forgot Password?
                      </button>
                    </div>
                    <div className="relative">
                      <input
                        type={showLoginPwd ? 'text' : 'password'}
                        value={loginPassword}
                        onChange={e => {
                          setLoginPassword(e.target.value);
                          resetMessages();
                        }}
                        placeholder="Enter password (min 6 characters)"
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-3 text-slate-900 dark:text-white outline-none focus:border-animex-orange-500 pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPwd(!showLoginPwd)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white"
                      >
                        {showLoginPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-animex-blue-600 via-animex-blue-700 to-animex-blue-600 hover:from-animex-blue-500 hover:to-animex-orange-500 text-white font-black text-xs shadow-lg hover:shadow-xl hover:shadow-blue-600/25 hover:-translate-y-0.5 active:scale-[0.99] transition-all duration-300 flex items-center justify-center gap-2"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Sign In Securely</span>
                  </button>
                </form>
              ) : (
                /* Mobile OTP Sign In */
                <form onSubmit={otpSent ? handleVerifySignInOtp : handleSendSignInOtp} noValidate className="space-y-4 text-xs">
                  <div className="space-y-1">
                    <label className="font-extrabold text-slate-700 dark:text-slate-300">
                      Registered 10-Digit Mobile Number *
                    </label>
                    <div className="flex items-center bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden focus-within:border-animex-orange-500">
                      <span className="px-3 py-3 bg-slate-200/70 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold border-r border-slate-200 dark:border-slate-700">
                        +91
                      </span>
                      <input
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        disabled={otpSent}
                        value={otpPhone}
                        onChange={e => {
                          setOtpPhone(sanitizePhoneDigits(e.target.value));
                          resetMessages();
                        }}
                        placeholder="9876543210"
                        className="w-full bg-transparent px-3 py-3 text-slate-900 dark:text-white outline-none font-mono disabled:opacity-60"
                      />
                    </div>
                  </div>

                  {otpSent && (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label className="font-extrabold text-slate-700 dark:text-slate-300">Enter 6-Digit OTP *</label>
                        {otpTimer > 0 ? (
                          <span className="text-[11px] text-slate-400">Resend in {otpTimer}s</span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => issueDemoOtp(otpPhone)}
                            className="text-[11px] font-bold text-animex-orange-500 hover:underline flex items-center gap-1"
                          >
                            <RefreshCw className="w-3 h-3" />
                            <span>Resend OTP</span>
                          </button>
                        )}
                      </div>
                      <input
                        type="tel"
                        inputMode="numeric"
                        maxLength={6}
                        value={enteredOtp}
                        onChange={e => {
                          setEnteredOtp(e.target.value.replace(/\D/g, '').slice(0, 6));
                          setErrorMsg('');
                        }}
                        placeholder="Enter 6-digit OTP"
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-3 text-slate-900 dark:text-white outline-none focus:border-animex-orange-500 font-mono tracking-widest text-center text-sm font-black"
                      />
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row gap-2">
                    {otpSent && (
                      <button
                        type="button"
                        onClick={() => {
                          setOtpSent(false);
                          setGeneratedOtp('');
                          resetMessages();
                        }}
                        className="px-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold"
                      >
                        Change Number
                      </button>
                    )}
                    <button
                      type="submit"
                      className="flex-1 py-3.5 rounded-xl bg-gradient-to-r from-animex-orange-500 to-amber-600 hover:from-animex-orange-600 text-white font-black text-xs shadow-lg transition-all"
                    >
                      {otpSent ? 'Verify OTP & Sign In' : 'Send 6-Digit OTP'}
                    </button>
                  </div>
                </form>
              )}

              <div className="text-center pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500">
                New to ANIMEX?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('signup')}
                  className="font-black text-animex-orange-500 hover:underline"
                >
                  Create Free Account
                </button>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* FLOW 2: CREATE ACCOUNT (SIGN UP + OTP VERIFICATION)             */}
          {/* =============================================================== */}
          {mode === 'signup' && (
            signupOtpStep ? (
              <form onSubmit={handleCompleteSignUp} noValidate className="space-y-4 text-xs">
                <p className="text-slate-600 dark:text-slate-300">
                  We sent a 6-digit verification code to <strong className="text-slate-900 dark:text-white">+91 {signupPhone}</strong>. Enter it below to activate your account.
                </p>

                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="font-extrabold text-slate-700 dark:text-slate-300">Enter 6-Digit OTP *</label>
                    {otpTimer > 0 ? (
                      <span className="text-[11px] text-slate-400">Resend in {otpTimer}s</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => issueDemoOtp(signupPhone)}
                        className="text-[11px] font-bold text-animex-orange-500 hover:underline"
                      >
                        Resend OTP
                      </button>
                    )}
                  </div>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={6}
                    value={enteredOtp}
                    onChange={e => {
                      setEnteredOtp(e.target.value.replace(/\D/g, '').slice(0, 6));
                      setErrorMsg('');
                    }}
                    placeholder="------"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white outline-none focus:border-animex-orange-500 font-mono tracking-[0.5em] text-center text-base font-black"
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSignupOtpStep(false);
                      setOtpSent(false);
                      resetMessages();
                    }}
                    className="px-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold"
                  >
                    ← Edit Details
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3.5 rounded-xl bg-gradient-to-r from-animex-green-600 to-emerald-500 text-white font-black text-xs shadow-lg"
                  >
                    Verify OTP & Complete Sign Up
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleStartSignUp} noValidate autoComplete="off" className="space-y-3.5 text-xs">
                {/* Optional Profile Photo Picker (Defaults cleanly if skipped or synced via email avatar) */}
                <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
                  <UserAvatar
                    user={{ fullName: signupName || 'A', email: signupEmail, avatarUrl: signupAvatarUrl || undefined }}
                    className="w-12 h-12 rounded-2xl shadow-md"
                    textClassName="text-base font-black"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="font-extrabold text-slate-800 dark:text-slate-200 text-xs">
                      Profile Photo <span className="text-[10px] font-semibold text-slate-400">(Optional)</span>
                    </div>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                      Upload photo now, or keep default / email avatar
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <label className="px-3 py-1.5 rounded-xl bg-animex-blue-600/15 hover:bg-animex-blue-600 text-animex-blue-600 dark:text-sky-400 hover:text-white border border-animex-blue-500/30 font-bold cursor-pointer flex items-center gap-1.5 transition-all">
                      <Camera className="w-3.5 h-3.5" />
                      <span>{signupAvatarUrl ? 'Change' : 'Upload'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={async e => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          try {
                            const compressed = await compressProfileImage(file, 256);
                            setSignupAvatarUrl(compressed);
                          } catch (err) {}
                        }}
                        className="hidden"
                      />
                    </label>
                    {signupAvatarUrl && (
                      <button
                        type="button"
                        onClick={() => setSignupAvatarUrl('')}
                        className="px-2 py-1.5 rounded-xl bg-rose-500/15 text-rose-500 font-bold"
                        title="Remove photo"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1">
                    <label className="font-extrabold text-slate-700 dark:text-slate-300">Full Name * (Letters Only)</label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="text"
                        maxLength={60}
                        value={signupName}
                        onChange={e => {
                          setSignupName(sanitizeAlphaText(e.target.value));
                          resetMessages();
                        }}
                        placeholder="e.g. Suresh Patil"
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-slate-900 dark:text-white outline-none focus:border-animex-orange-500"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="font-extrabold text-slate-700 dark:text-slate-300">Account Type *</label>
                    <select
                      value={signupRole}
                      onChange={e => setSignupRole(e.target.value as any)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-slate-900 dark:text-white outline-none focus:border-animex-orange-500 font-bold"
                    >
                      <option value="Farmer / Dairy Owner">Farmer / Dairy Owner</option>
                      <option value="Veterinary Doctor">Veterinary Doctor</option>
                      <option value="Medical Store / Dealer">Medical Store / Dealer</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1">
                    <label className="font-extrabold text-slate-700 dark:text-slate-300">Mobile Number * (10 Digits)</label>
                    <div className="flex items-center bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden focus-within:border-animex-orange-500">
                      <span className="px-2.5 py-2.5 bg-slate-200/70 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold border-r border-slate-200 dark:border-slate-700">
                        +91
                      </span>
                      <input
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        value={signupPhone}
                        onChange={e => {
                          setSignupPhone(sanitizePhoneDigits(e.target.value));
                          resetMessages();
                        }}
                        placeholder="9876543210"
                        className="w-full bg-transparent px-3 py-2.5 text-slate-900 dark:text-white outline-none font-mono"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="font-extrabold text-slate-700 dark:text-slate-300">Email Address *</label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="email"
                        name="signup_email"
                        autoComplete="off"
                        maxLength={80}
                        value={signupEmail}
                        onChange={e => {
                          setSignupEmail(sanitizeEmailInput(e.target.value));
                          resetMessages();
                        }}
                        placeholder="name@gmail.com"
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-slate-900 dark:text-white outline-none focus:border-animex-orange-500"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-extrabold text-slate-700 dark:text-slate-300">District / City * (Letters Only)</label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      maxLength={50}
                      value={signupDistrict}
                      onChange={e => {
                        setSignupDistrict(sanitizeAlphaText(e.target.value));
                        resetMessages();
                      }}
                      placeholder="e.g. Kopargaon, Ahmednagar"
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-slate-900 dark:text-white outline-none focus:border-animex-orange-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1">
                    <label className="font-extrabold text-slate-700 dark:text-slate-300">Create Password * (Min 6)</label>
                    <div className="relative">
                      <input
                        type={showSignupPwd ? 'text' : 'password'}
                        name="signup_password"
                        autoComplete="new-password"
                        value={signupPassword}
                        onChange={e => {
                          setSignupPassword(e.target.value);
                          resetMessages();
                        }}
                        placeholder="Minimum 6 characters"
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-slate-900 dark:text-white outline-none focus:border-animex-orange-500 pr-9"
                      />
                      <button
                        type="button"
                        onClick={() => setShowSignupPwd(!showSignupPwd)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                      >
                        {showSignupPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="font-extrabold text-slate-700 dark:text-slate-300">Confirm Password *</label>
                    <input
                      type={showSignupPwd ? 'text' : 'password'}
                      value={signupConfirmPwd}
                      onChange={e => {
                        setSignupConfirmPwd(e.target.value);
                        resetMessages();
                      }}
                      placeholder="Re-enter password"
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-slate-900 dark:text-white outline-none focus:border-animex-orange-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-animex-blue-600 via-animex-blue-700 to-animex-blue-600 hover:from-animex-blue-500 hover:to-animex-orange-500 text-white font-black text-xs shadow-lg hover:shadow-xl hover:shadow-blue-600/25 hover:-translate-y-0.5 active:scale-[0.99] transition-all duration-300 flex items-center justify-center gap-2"
                >
                  <span>Continue & Verify Mobile OTP</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="text-center pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500">
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('signin')}
                    className="font-black text-animex-blue-600 dark:text-sky-400 hover:underline"
                  >
                    Sign In (Login)
                  </button>
                </div>
              </form>
            )
          )}

          {/* =============================================================== */}
          {/* FLOW 3: FORGOT PASSWORD                                         */}
          {/* =============================================================== */}
          {mode === 'forgot' && (
            forgotOtpStep ? (
              <form onSubmit={handleResetPassword} noValidate className="space-y-4 text-xs">
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="font-extrabold text-slate-700 dark:text-slate-300">Enter 6-Digit OTP *</label>
                    {otpTimer > 0 ? (
                      <span className="text-[11px] text-slate-400">Resend in {otpTimer}s</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => issueDemoOtp(forgotPhone)}
                        className="text-[11px] font-bold text-animex-orange-500 hover:underline"
                      >
                        Resend OTP
                      </button>
                    )}
                  </div>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={6}
                    value={enteredOtp}
                    onChange={e => {
                      setEnteredOtp(e.target.value.replace(/\D/g, '').slice(0, 6));
                      setErrorMsg('');
                    }}
                    placeholder="Enter 6-digit OTP"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-slate-900 dark:text-white font-mono text-center tracking-widest font-black"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-extrabold text-slate-700 dark:text-slate-300">New Password * (Min 6)</label>
                  <div className="relative">
                    <input
                      type={showForgotPwd ? 'text' : 'password'}
                      value={forgotNewPwd}
                      onChange={e => setForgotNewPwd(e.target.value)}
                      placeholder="Enter new password"
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-slate-900 dark:text-white pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowForgotPwd(!showForgotPwd)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                    >
                      {showForgotPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-extrabold text-slate-700 dark:text-slate-300">Confirm New Password *</label>
                  <input
                    type={showForgotPwd ? 'text' : 'password'}
                    value={forgotConfirmPwd}
                    onChange={e => setForgotConfirmPwd(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-slate-900 dark:text-white"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-animex-blue-600 to-animex-blue-700 text-white font-black text-xs shadow-lg"
                >
                  Verify OTP & Save New Password
                </button>
              </form>
            ) : (
              <form onSubmit={handleSendForgotOtp} noValidate className="space-y-4 text-xs">
                <p className="text-slate-600 dark:text-slate-300">
                  Enter your registered 10-digit mobile number to receive a 6-digit OTP and reset your password.
                </p>

                <div className="space-y-1">
                  <label className="font-extrabold text-slate-700 dark:text-slate-300">Registered Mobile Number *</label>
                  <div className="flex items-center bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden focus-within:border-animex-orange-500">
                    <span className="px-3 py-3 bg-slate-200/70 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold border-r border-slate-200 dark:border-slate-700">
                      +91
                    </span>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={forgotPhone}
                      onChange={e => {
                        setForgotPhone(sanitizePhoneDigits(e.target.value));
                        resetMessages();
                      }}
                      placeholder="9876543210"
                      className="w-full bg-transparent px-3 py-3 text-slate-900 dark:text-white outline-none font-mono"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-animex-orange-500 to-amber-600 text-white font-black text-xs shadow-lg"
                >
                  Send Reset OTP
                </button>
              </form>
            )
          )}

        </div>
      </div>
      </div>
    </div>
  );
};
