import React, { useState, useEffect } from 'react';
import { CustomerUser, Product, CompanyInfo, Enquiry } from '../types';
import { BrandLogo } from '../components/ui/BrandLogo';
import { UserAvatar, compressProfileImage } from '../components/ui/UserAvatar';
import {
  customerRegisterApi,
  customerLoginApi,
  customerUpdateMeApi,
  customerChangePasswordApi,
  customerMyEnquiriesApi,
  setCustomerToken,
  portalLoginApi,
  setAdminToken,
  ADMIN_AUTH_KEY,
  ADMIN_SESSION_KEY,
} from '../services/api';
import {
  sanitizeAlphaText,
  sanitizePhoneDigits,
  isValidIndianPhone,
  sanitizeEmailInput,
  isValidEmail,
  hasMinLetters,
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
  LogOut,
  PhoneCall,
  Edit3,
  Save,
  Heart,
  Headphones,
  MessageSquare,
  ChevronRight,
  Trash2,
  Calendar,
  Camera,
  FileText,
  Sparkles,
} from 'lucide-react';

export type ProfileSubTab = 'overview' | 'inquiries' | 'favorites' | 'security' | 'support';

interface AuthPageProps {
  currentUser: CustomerUser | null;
  onLoginSuccess: (user: CustomerUser) => void;
  onAdminLoginSuccess: (session: { name: string; role: string; isOwner: boolean; allowedTabs: string[] }) => void;
  onUpdateProfile: (user: CustomerUser) => void;
  onLogout: () => void;
  onNavigateHome: () => void;
  onNavigateTab: (tab: string) => void;
  products: Product[];
  onOpenProductModal: (product: Product) => void;
  initialProfileTab?: ProfileSubTab;
  wishlistIds?: string[];
  onToggleWishlist?: (product: Product) => boolean;
  companyInfo: CompanyInfo;
}

const formatAccountDate = (dateStr?: string): string => {
  if (!dateStr) return 'Active';
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (isoMatch) {
    const [, y, m, d] = isoMatch;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${d} ${months[Number(m) - 1] || m} ${y}`;
  }
  return dateStr;
};

export const AuthPage: React.FC<AuthPageProps> = ({
  currentUser,
  onLoginSuccess,
  onAdminLoginSuccess,
  onUpdateProfile,
  onLogout,
  onNavigateTab,
  products = [],
  onOpenProductModal,
  initialProfileTab = 'overview',
  wishlistIds = [],
  onToggleWishlist,
  companyInfo,
}) => {
  const [mode, setMode] = useState<'signin' | 'signup' | 'help'>('signin');
  const [profileTab, setProfileTab] = useState<ProfileSubTab>(initialProfileTab);

  // Sign In states
  const [identifier, setIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPwd, setShowLoginPwd] = useState(false);

  // Sign Up states
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [district, setDistrict] = useState('');
  const [role, setRole] = useState<CustomerUser['role']>('Farmer / Dairy Owner');
  const [regPassword, setRegPassword] = useState('');
  const [confirmRegPassword, setConfirmRegPassword] = useState('');
  const [showRegPwd, setShowRegPwd] = useState(false);

  // Feedback states
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Profile edit & dashboard states
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editName, setEditName] = useState(currentUser?.fullName || '');
  const [editDistrict, setEditDistrict] = useState(currentUser?.district || '');
  const [editRole, setEditRole] = useState<CustomerUser['role']>(currentUser?.role || 'Farmer / Dairy Owner');
  const [profileMsg, setProfileMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Password change states
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmNewPwd, setConfirmNewPwd] = useState('');
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [pwdMsg, setPwdMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Customer inquiries
  const [myEnquiries, setMyEnquiries] = useState<Enquiry[]>([]);
  const [enquiriesLoading, setEnquiriesLoading] = useState(false);

  useEffect(() => {
    setProfileTab(initialProfileTab);
  }, [initialProfileTab]);

  useEffect(() => {
    if (currentUser) {
      setEditName(currentUser.fullName);
      setEditDistrict(currentUser.district || '');
      setEditRole(currentUser.role);
    }
  }, [currentUser]);

  useEffect(() => {
    if (currentUser && profileTab === 'inquiries') {
      setEnquiriesLoading(true);
      customerMyEnquiriesApi()
        .then((res) => {
          if (res && Array.isArray(res.data)) {
            setMyEnquiries(res.data);
          }
        })
        .finally(() => setEnquiriesLoading(false));
    }
  }, [currentUser, profileTab]);

  const rawSupportPhone = (companyInfo.phone || '8999323908').replace(/^\+?91\s*/, '');
  const waSupportHref = `https://wa.me/91${rawSupportPhone.replace(/\D/g, '')}?text=${encodeURIComponent(
    'Hello ANIMEX Support, I need assistance with my account or order inquiry.'
  )}`;

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!identifier.trim() || !loginPassword.trim()) {
      setAuthError('Please enter your mobile number or email and password.');
      return;
    }
    setAuthLoading(true);
    try {
      const res = await customerLoginApi(identifier.trim(), loginPassword);
      if (res?.success && res.token && res.user) {
        setCustomerToken(res.token);
        setLoginPassword('');
        onLoginSuccess(res.user);
        return;
      }

      const portalRes = await portalLoginApi(identifier.trim(), loginPassword);
      if (portalRes?.success && portalRes.token && portalRes.user) {
        const portalUser = portalRes.user;
        const role = String(portalUser.role || '').trim().toUpperCase();
        const isOwner = Boolean(portalUser.isOwner || portalUser.allowedTabs?.includes('ALL'));
        if (role === 'ADMIN' && isOwner) {
          const session = {
            name: portalUser.name || 'Administrator',
            role,
            isOwner,
            allowedTabs: Array.isArray(portalUser.allowedTabs) ? portalUser.allowedTabs : ['overview'],
          };
          setAdminToken(portalRes.token);
          localStorage.setItem(ADMIN_AUTH_KEY, 'true');
          localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(session));
          setLoginPassword('');
          onAdminLoginSuccess(session);
          return;
        }
        setAuthError('This account does not have full administrator dashboard access.');
        return;
      }

      if (!res && !portalRes) {
        setAuthError('Server unreachable. Please try again in a moment.');
        return;
      }
      setAuthError(portalRes?.message || res?.message || 'Invalid mobile/email or password.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!fullName.trim() || !hasMinLetters(fullName, 2)) {
      setAuthError('Please enter your full name (minimum 2 letters).');
      return;
    }
    if (!isValidIndianPhone(phone)) {
      setAuthError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (email.trim() && !isValidEmail(email)) {
      setAuthError('Please enter a valid email address.');
      return;
    }
    if (regPassword.length < 6) {
      setAuthError('Password must be at least 6 characters long.');
      return;
    }
    if (regPassword !== confirmRegPassword) {
      setAuthError('Passwords do not match.');
      return;
    }

    setAuthLoading(true);
    try {
      const res = await customerRegisterApi({
        fullName: fullName.trim(),
        phone: sanitizePhoneDigits(phone),
        email: email.trim(),
        district: district.trim(),
        role,
        password: regPassword,
      });
      if (!res) {
        setAuthError('Server unreachable. Please try again in a moment.');
        return;
      }
      if (!res.success || !res.token || !res.user) {
        setAuthError(res.message || 'Could not create account.');
        return;
      }
      setCustomerToken(res.token);
      setRegPassword('');
      setConfirmRegPassword('');
      onLoginSuccess(res.user);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    if (!editName.trim() || !hasMinLetters(editName, 2)) {
      setProfileMsg({ type: 'error', text: 'Please enter a valid name.' });
      return;
    }
    const res = await customerUpdateMeApi({
      fullName: editName.trim(),
      district: editDistrict.trim(),
      role: editRole,
    });
    if (!res || res.success === false || !res.data) {
      setProfileMsg({ type: 'error', text: res?.message || 'Failed to update profile.' });
      return;
    }
    onUpdateProfile(res.data);
    setIsEditingProfile(false);
    setProfileMsg({ type: 'success', text: 'Profile updated successfully.' });
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const avatarUrl = await compressProfileImage(file);
      const res = await customerUpdateMeApi({ avatarUrl });
      if (res && res.success !== false && res.data) {
        onUpdateProfile(res.data);
        setProfileMsg({ type: 'success', text: 'Profile photo updated.' });
      }
    } catch (err: any) {
      setProfileMsg({ type: 'error', text: err?.message || 'Failed to upload photo.' });
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdMsg(null);
    if (newPwd.length < 6) {
      setPwdMsg({ type: 'error', text: 'New password must be at least 6 characters.' });
      return;
    }
    if (newPwd !== confirmNewPwd) {
      setPwdMsg({ type: 'error', text: 'New passwords do not match.' });
      return;
    }
    const res = await customerChangePasswordApi(currentPwd, newPwd);
    if (!res || res.success === false) {
      setPwdMsg({ type: 'error', text: res?.message || 'Could not update password.' });
      return;
    }
    setCurrentPwd('');
    setNewPwd('');
    setConfirmNewPwd('');
    setPwdMsg({ type: 'success', text: 'Password changed successfully.' });
  };

  const savedProducts = products.filter((p) => wishlistIds.includes(p.id));

  // ───────────────────────────────────────────────────────────────────────────
  // LOGGED-IN ACCOUNT DASHBOARD
  // ───────────────────────────────────────────────────────────────────────────
  if (currentUser) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="bg-gradient-to-r from-animex-blue-800 via-animex-blue-700 to-emerald-700 p-6 sm:p-8 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="relative group">
                <UserAvatar
                  user={currentUser}
                  className="w-16 h-16 rounded-2xl shadow-lg border-2 border-white/30"
                  textClassName="text-2xl font-black"
                />
                <label
                  title="Change Profile Photo"
                  className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-white text-animex-blue-700 shadow flex items-center justify-center cursor-pointer hover:scale-105 transition-transform"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
                </label>
              </div>
              <div>
                <span className="inline-block text-[10px] font-black uppercase tracking-wider bg-white/15 px-2.5 py-0.5 rounded-full">
                  {currentUser.role}
                </span>
                <h1 className="text-xl sm:text-2xl font-black mt-1">{currentUser.fullName}</h1>
                <p className="text-xs text-sky-100">
                  {currentUser.phone} {currentUser.email ? `• ${currentUser.email}` : ''}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-rose-500 text-white text-xs font-bold border border-white/25 transition-colors self-start sm:self-center"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>

          {/* Account Navigation Tabs */}
          <div className="flex flex-wrap items-center gap-1 p-3 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800">
            {[
              { id: 'overview' as ProfileSubTab, label: 'My Profile', icon: User },
              { id: 'inquiries' as ProfileSubTab, label: 'My Inquiries', icon: FileText },
              { id: 'favorites' as ProfileSubTab, label: `Saved Favorites (${savedProducts.length})`, icon: Heart },
              { id: 'security' as ProfileSubTab, label: 'Security & Password', icon: Lock },
              { id: 'support' as ProfileSubTab, label: 'Vet Support', icon: Headphones },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = profileTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setProfileTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                    active
                      ? 'bg-animex-blue-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="p-6 sm:p-8">
            {profileTab === 'overview' && (
              <div className="space-y-6">
                {profileMsg && (
                  <div
                    className={`p-3 rounded-xl text-xs font-bold ${
                      profileMsg.type === 'success'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
                        : 'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800'
                    }`}
                  >
                    {profileMsg.text}
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-black text-slate-900 dark:text-white">Account Information</h2>
                  {!isEditingProfile && (
                    <button
                      type="button"
                      onClick={() => setIsEditingProfile(true)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-animex-blue-50 text-xs font-bold text-slate-700 dark:text-slate-200"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit Profile</span>
                    </button>
                  )}
                </div>

                {isEditingProfile ? (
                  <form onSubmit={handleSaveProfile} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="space-y-1">
                      <label className="font-bold text-slate-500">Full Name</label>
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(sanitizeAlphaText(e.target.value))}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-bold text-slate-500">District / Taluka</label>
                      <input
                        type="text"
                        value={editDistrict}
                        onChange={(e) => setEditDistrict(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                      />
                    </div>
                    <div className="space-y-1 sm:col-span-2">
                      <label className="font-bold text-slate-500">Account Category</label>
                      <select
                        value={editRole}
                        onChange={(e) => setEditRole(e.target.value as CustomerUser['role'])}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                      >
                        <option value="Farmer / Dairy Owner">Farmer / Dairy Owner</option>
                        <option value="Veterinary Doctor">Veterinary Doctor</option>
                        <option value="Medical Store / Dealer">Medical Store / Dealer</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2 flex gap-3 pt-2">
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-animex-blue-600 hover:bg-animex-blue-700 text-white font-bold"
                      >
                        <Save className="w-4 h-4" />
                        <span>Save Changes</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsEditingProfile(false)}
                        className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                      <span className="text-[10px] font-extrabold uppercase text-slate-400">Mobile Number</span>
                      <div className="font-black text-slate-900 dark:text-white">{currentUser.phone}</div>
                    </div>
                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                      <span className="text-[10px] font-extrabold uppercase text-slate-400">Email Address</span>
                      <div className="font-black text-slate-900 dark:text-white break-all">{currentUser.email || 'Not added'}</div>
                    </div>
                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                      <span className="text-[10px] font-extrabold uppercase text-slate-400">District / Location</span>
                      <div className="font-black text-slate-900 dark:text-white">{currentUser.district || 'Maharashtra'}</div>
                    </div>
                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                      <span className="text-[10px] font-extrabold uppercase text-slate-400">Member Since</span>
                      <div className="font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-animex-blue-600" />
                        <span>{formatAccountDate(currentUser.createdAt)}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {profileTab === 'inquiries' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-black text-slate-900 dark:text-white">My Product Inquiries &amp; Quotes</h2>
                    <p className="text-xs text-slate-500">Track status of inquiries submitted with {currentUser.phone}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('products')}
                    className="px-4 py-2 rounded-xl bg-animex-blue-600 hover:bg-animex-blue-700 text-white text-xs font-bold"
                  >
                    Browse Products
                  </button>
                </div>

                {enquiriesLoading ? (
                  <p className="text-xs text-slate-500">Loading your inquiries...</p>
                ) : myEnquiries.length === 0 ? (
                  <div className="p-8 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-center space-y-2">
                    <FileText className="w-8 h-8 text-slate-400 mx-auto" />
                    <p className="text-sm font-bold text-slate-700 dark:text-slate-200">No inquiries submitted yet</p>
                    <p className="text-xs text-slate-500">When you submit a product quote or contact form using your registered mobile/email, it will appear here.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {myEnquiries.map((enq) => (
                      <div key={enq.id} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="text-xs font-black text-slate-900 dark:text-white">{enq.message}</div>
                          <div className="text-[11px] text-slate-500">Date: {enq.createdAt || 'Recent'}</div>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase self-start sm:self-center ${
                          enq.status === 'COMPLETED'
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                            : enq.status === 'IN_PROGRESS'
                            ? 'bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300'
                            : 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                        }`}>
                          {enq.status.replace('_', ' ')}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {profileTab === 'favorites' && (
              <div className="space-y-4">
                <h2 className="text-lg font-black text-slate-900 dark:text-white">Saved Favorite Products ({savedProducts.length})</h2>
                {savedProducts.length === 0 ? (
                  <div className="p-8 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-center space-y-3">
                    <Heart className="w-8 h-8 text-slate-400 mx-auto" />
                    <p className="text-xs text-slate-500">No favorite products saved yet.</p>
                    <button
                      type="button"
                      onClick={() => onNavigateTab('products')}
                      className="px-4 py-2 rounded-xl bg-animex-blue-600 text-white text-xs font-bold"
                    >
                      Explore Catalog
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {savedProducts.map((p) => (
                      <div key={p.id} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center gap-3">
                        <img src={p.image} alt={p.title} className="w-16 h-16 rounded-xl object-cover shrink-0" />
                        <div className="min-w-0 flex-1 space-y-1">
                          <h4 className="text-xs font-black text-slate-900 dark:text-white truncate">{p.title}</h4>
                          <p className="text-[10px] text-slate-500">{p.category}</p>
                          <div className="flex items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => onOpenProductModal(p)}
                              className="text-[11px] font-bold text-animex-blue-600 hover:underline"
                            >
                              View Details
                            </button>
                            {onToggleWishlist && (
                              <button
                                type="button"
                                onClick={() => onToggleWishlist(p)}
                                className="text-[11px] font-bold text-rose-500 hover:underline flex items-center gap-0.5"
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>Remove</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {profileTab === 'security' && (
              <form onSubmit={handlePasswordChange} className="max-w-md space-y-4 text-xs">
                <h2 className="text-lg font-black text-slate-900 dark:text-white">Change Account Password</h2>
                {pwdMsg && (
                  <div
                    className={`p-3 rounded-xl font-bold ${
                      pwdMsg.type === 'success'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-rose-50 text-rose-700 border border-rose-200'
                    }`}
                  >
                    {pwdMsg.text}
                  </div>
                )}
                <div className="space-y-1">
                  <label className="font-bold text-slate-600 dark:text-slate-300">Current Password</label>
                  <input
                    type="password"
                    value={currentPwd}
                    onChange={(e) => setCurrentPwd(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-600 dark:text-slate-300">New Password (min 6 chars)</label>
                  <div className="relative">
                    <input
                      type={showNewPwd ? 'text' : 'password'}
                      value={newPwd}
                      onChange={(e) => setNewPwd(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPwd(!showNewPwd)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                    >
                      {showNewPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-600 dark:text-slate-300">Confirm New Password</label>
                  <input
                    type="password"
                    value={confirmNewPwd}
                    onChange={(e) => setConfirmNewPwd(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-animex-blue-600 hover:bg-animex-blue-700 text-white font-bold"
                >
                  Update Password
                </button>
              </form>
            )}

            {profileTab === 'support' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
                  <h3 className="text-base font-black text-slate-900 dark:text-white">Direct Veterinary &amp; Order Desk</h3>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    Need help with dosage, bulk pricing, or dealership onboarding? Reach our Kopargaon corporate desk directly.
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <a
                      href={waSupportHref}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>WhatsApp Support</span>
                    </a>
                    <a
                      href={`tel:+91${rawSupportPhone.replace(/\D/g, '')}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-animex-blue-600 hover:bg-animex-blue-700 text-white font-bold"
                    >
                      <PhoneCall className="w-4 h-4" />
                      <span>Call +91 {rawSupportPhone}</span>
                    </a>
                  </div>
                </div>
                <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                  <h3 className="text-base font-black text-slate-900 dark:text-white">Quick Links</h3>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('disease-solutions')}
                    className="w-full flex items-center justify-between p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-slate-700 dark:text-slate-200 hover:border-animex-blue-500"
                  >
                    <span>Disease &amp; Treatment Directory</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('dealer-locator')}
                    className="w-full flex items-center justify-between p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-slate-700 dark:text-slate-200 hover:border-animex-blue-500"
                  >
                    <span>Authorized Dealer Locator</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ───────────────────────────────────────────────────────────────────────────
  // SIGN IN / CREATE ACCOUNT GATE (CLEAN BIG-BRAND LAYOUT)
  // ───────────────────────────────────────────────────────────────────────────
  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:py-12">
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Brand Trust Panel */}
        <div className="lg:col-span-5 bg-gradient-to-br from-animex-blue-900 via-animex-blue-800 to-emerald-900 p-7 sm:p-9 text-white flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div className="bg-white inline-block p-2 rounded-2xl shadow-md">
              <BrandLogo size="sm" />
            </div>
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-emerald-300 bg-white/10 px-3 py-1 rounded-full">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Customer &amp; Dealer Account</span>
              </span>
              <h1 className="text-2xl sm:text-3xl font-black leading-tight">
                Manage Inquiries, Favorites &amp; Orders
              </h1>
              <p className="text-xs text-sky-100 leading-relaxed">
                Sign in with your ANIMEX Farmer, Veterinarian, or Dealer account to track bulk quotations, save favorite formulations, and get faster support across all devices.
              </p>
            </div>
            <ul className="space-y-2.5 text-xs text-sky-100">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                <span>Real-time inquiry &amp; quote status tracking</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                <span>Save favorite veterinary supplements &amp; brochures</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                <span>Secure encrypted account sync across mobile &amp; desktop</span>
              </li>
            </ul>
          </div>

          <div className="pt-4 border-t border-white/15 text-[11px] text-sky-200 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-300 shrink-0" />
            <span>{companyInfo.name}</span>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 p-6 sm:p-9 space-y-6">
          <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl">
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setAuthError('');
              }}
              className={`flex-1 py-2.5 rounded-xl text-xs font-black transition-all ${
                mode === 'signin'
                  ? 'bg-white dark:bg-slate-900 text-animex-blue-700 dark:text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setAuthError('');
              }}
              className={`flex-1 py-2.5 rounded-xl text-xs font-black transition-all ${
                mode === 'signup'
                  ? 'bg-white dark:bg-slate-900 text-animex-blue-700 dark:text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
              }`}
            >
              Create Account
            </button>
          </div>

          {authError && (
            <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          {mode === 'signin' && (
            <form onSubmit={handleSignIn} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-extrabold text-slate-700 dark:text-slate-300">
                  Mobile Number or Email *
                </label>
                <div className="relative">
                  <Smartphone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    autoComplete="username"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="e.g. 9876543210 or name@gmail.com"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-animex-blue-600"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="font-extrabold text-slate-700 dark:text-slate-300">Password *</label>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('help');
                      setAuthError('');
                    }}
                    className="text-[11px] font-bold text-animex-blue-600 hover:underline"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showLoginPwd ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-10 pr-10 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-animex-blue-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPwd(!showLoginPwd)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  >
                    {showLoginPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3.5 rounded-xl bg-animex-blue-600 hover:bg-animex-blue-700 disabled:opacity-60 text-white font-black text-xs uppercase tracking-wider shadow-md flex items-center justify-center gap-2 transition-colors"
              >
                <span>{authLoading ? 'Signing In...' : 'Sign In to ANIMEX'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {mode === 'signup' && (
            <form onSubmit={handleSignUp} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-extrabold text-slate-700 dark:text-slate-300">Full Name *</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(sanitizeAlphaText(e.target.value))}
                      placeholder="e.g. Rajesh Patil"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="font-extrabold text-slate-700 dark:text-slate-300">10-Digit Mobile *</label>
                  <div className="flex items-center bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
                    <span className="px-2.5 py-2.5 bg-slate-200/70 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold">+91</span>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={phone}
                      onChange={(e) => setPhone(sanitizePhoneDigits(e.target.value))}
                      placeholder="9876543210"
                      className="w-full px-3 py-2.5 bg-transparent text-slate-900 dark:text-white font-mono outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-extrabold text-slate-700 dark:text-slate-300">Email (Optional)</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(sanitizeEmailInput(e.target.value))}
                      placeholder="name@gmail.com"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="font-extrabold text-slate-700 dark:text-slate-300">District / Taluka</label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      placeholder="e.g. Kopargaon, Ahilyanagar"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-extrabold text-slate-700 dark:text-slate-300">Account Type</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as CustomerUser['role'])}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                >
                  <option value="Farmer / Dairy Owner">Farmer / Dairy Owner</option>
                  <option value="Veterinary Doctor">Veterinary Doctor</option>
                  <option value="Medical Store / Dealer">Medical Store / Dealer</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-extrabold text-slate-700 dark:text-slate-300">Password (min 6 chars) *</label>
                  <div className="relative">
                    <input
                      type={showRegPwd ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Create password"
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white pr-9"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPwd(!showRegPwd)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                    >
                      {showRegPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="font-extrabold text-slate-700 dark:text-slate-300">Confirm Password *</label>
                  <input
                    type="password"
                    autoComplete="new-password"
                    value={confirmRegPassword}
                    onChange={(e) => setConfirmRegPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3.5 rounded-xl bg-animex-green-600 hover:bg-animex-green-700 disabled:opacity-60 text-white font-black text-xs uppercase tracking-wider shadow-md flex items-center justify-center gap-2 transition-colors"
              >
                <span>{authLoading ? 'Creating Account...' : 'Create ANIMEX Account'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {mode === 'help' && (
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-4 text-xs">
              <h3 className="text-base font-black text-slate-900 dark:text-white">Need Help Accessing Your Account?</h3>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                For password reset or mobile number verification, contact our Kopargaon support desk on WhatsApp or phone so we can verify your account safely.
              </p>
              <div className="flex flex-wrap gap-2">
                <a
                  href={waSupportHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Contact on WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => setMode('signin')}
                  className="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-slate-700 dark:text-slate-200"
                >
                  Back to Sign In
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
