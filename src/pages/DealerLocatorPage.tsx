import React, { useState } from 'react';
import { Dealer } from '../types';
import { useLanguage } from '../context/LanguageContext';
import {
  INDIAN_STATES,
  sanitizeAlphaText,
  sanitizePhoneDigits,
  isValidIndianPhone,
  formatIndianPhone,
  sanitizeEmailInput,
  isValidEmail,
  hasMinLetters
} from '../utils/validation';
import {
  MapPin,
  Phone,
  Mail,
  Search,
  CheckCircle2,
  UserCheck,
  PlusCircle,
  AlertCircle,
  X
} from 'lucide-react';

interface DealerLocatorPageProps {
  dealers: Dealer[];
  onRegisterDealer: (dealerData: any) => Promise<any> | void;
  autoOpenModal?: boolean;
}

export const DealerLocatorPage: React.FC<DealerLocatorPageProps> = ({ dealers, onRegisterDealer, autoOpenModal = false }) => {
  const { t } = useLanguage();
  const [selectedState, setSelectedState] = useState('ALL');
  const [selectedDistrict, setSelectedDistrict] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [showRegModal, setShowRegModal] = useState(autoOpenModal);

  // Form states
  const [firmName, setFirmName] = useState('');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [district, setDistrict] = useState('');
  const [state, setState] = useState('Maharashtra');
  const [address, setAddress] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [regError, setRegError] = useState('');
  const [regSuccess, setRegSuccess] = useState(false);

  // Approved dealers only on public directory
  const approvedDealers = dealers.filter(d => !d.status || d.status === 'APPROVED');

  const availableDistricts = Array.from(
    new Set(
      approvedDealers
        .filter(d => selectedState === 'ALL' || (d.state || '').trim().toLowerCase() === selectedState.trim().toLowerCase())
        .map(d => (d.district || '').trim())
        .filter(Boolean)
    )
  ).sort((a, b) => a.localeCompare(b));

  // Public directory filters across state, district, and city/address/firm search
  const filteredDealers = approvedDealers.filter(d => {
    const dealerState = (d.state || '').trim().toLowerCase();
    const dealerDistrict = (d.district || '').trim().toLowerCase();

    if (selectedState !== 'ALL' && dealerState !== selectedState.trim().toLowerCase()) return false;
    if (selectedDistrict !== 'ALL' && dealerDistrict !== selectedDistrict.trim().toLowerCase()) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      const matchFirm = (d.firmName || '').toLowerCase().includes(q);
      const matchContact = (d.contactName || '').toLowerCase().includes(q);
      const matchDistrict = dealerDistrict.includes(q);
      const matchState = dealerState.includes(q);
      const matchAddress = (d.address || '').toLowerCase().includes(q);
      const matchPhone = (d.phone || '').toLowerCase().includes(q);
      if (!matchFirm && !matchContact && !matchDistrict && !matchState && !matchAddress && !matchPhone) {
        return false;
      }
    }
    return true;
  });

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!firmName.trim() || firmName.trim().length < 3 || !hasMinLetters(firmName, 2)) {
      newErrors.firmName = 'Enter valid Firm / Shop Name (minimum 3 letters).';
    }
    if (!contactName.trim() || contactName.trim().length < 3 || !hasMinLetters(contactName, 3)) {
      newErrors.contactName = 'Enter valid Contact Person Name (letters only, min 3 chars).';
    }
    if (!isValidIndianPhone(phone)) {
      newErrors.phone = 'Enter valid 10-digit mobile number starting with 6, 7, 8, or 9.';
    }
    if (!email.trim() || !isValidEmail(email)) {
      newErrors.email = 'Enter a valid email address (e.g. store@gmail.com).';
    }
    if (!district.trim() || district.trim().length < 2 || !hasMinLetters(district, 2)) {
      newErrors.district = 'Enter valid District name (letters only, min 2 chars).';
    }
    if (!state.trim()) {
      newErrors.state = 'Please select your State.';
    }
    if (!address.trim() || address.trim().length < 10) {
      newErrors.address = 'Enter complete shop / warehouse address (min 10 characters).';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmitRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    setRegError('');
    try {
      const res = await onRegisterDealer({
        firmName: firmName.trim(),
        contactName: contactName.trim(),
        phone: formatIndianPhone(phone),
        email: email.trim(),
        district: district.trim(),
        state: state.trim(),
        address: address.trim()
      });

      if (!res || res.success === false) {
        setRegError(res?.message || 'Could not submit application right now. Please try again or contact WhatsApp.');
        return;
      }

      setRegSuccess(true);
      setTimeout(() => {
        setRegSuccess(false);
        setShowRegModal(false);
        setFirmName('');
        setContactName('');
        setPhone('');
        setEmail('');
        setDistrict('');
        setState('Maharashtra');
        setAddress('');
        setErrors({});
      }, 3000);
    } catch {
      setRegError('Server unreachable. Please try again or contact us on WhatsApp.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-10">

      {/* Header Banner */}
      <div className="bg-gradient-to-br from-animex-blue-900 via-animex-blue-800 to-emerald-900 p-6 sm:p-12 rounded-3xl text-white shadow-xl border border-animex-blue-700/40 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 bg-animex-green-500/20 text-animex-green-400 px-3 py-1 rounded-full text-xs font-bold border border-animex-green-500/30">
            <MapPin className="w-4 h-4" />
            <span>Pan-India Veterinary Network • {approvedDealers.length} Active Hubs</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black font-sans">
            ANIMEX Authorized Dealer Network
          </h1>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
            Locate authorized veterinary medical stockists, feed stores, and distributors near your farm or district.
          </p>
        </div>

        <button
          onClick={() => {
            setErrors({});
            setShowRegModal(true);
          }}
          className="w-full md:w-auto justify-center bg-gradient-to-r from-animex-orange-500 to-animex-orange-600 hover:from-animex-orange-600 hover:to-animex-orange-700 text-white font-black px-6 py-3.5 rounded-2xl shadow-2xl border border-white/30 transition-all text-xs uppercase tracking-wider flex items-center gap-2 shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Become an Authorized Dealer</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 sm:p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 items-center">

        {/* Search */}
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search firm, city, taluka, district or pincode..."
            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-animex-orange-500"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
        </div>

        {/* State Filter */}
        <div>
          <select
            value={selectedState}
            onChange={(e) => {
              setSelectedState(e.target.value);
              setSelectedDistrict('ALL');
            }}
            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold rounded-xl px-3 py-2.5 outline-none focus:border-animex-orange-500 cursor-pointer"
          >
            <option value="ALL">All Indian States</option>
            {INDIAN_STATES.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        {/* District Filter */}
        <div>
          <select
            value={selectedDistrict}
            onChange={(e) => setSelectedDistrict(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold rounded-xl px-3 py-2.5 outline-none focus:border-animex-orange-500 cursor-pointer"
          >
            <option value="ALL">All Districts ({availableDistricts.length})</option>
            {availableDistricts.map(dist => (
              <option key={dist} value={dist}>{dist}</option>
            ))}
          </select>
        </div>

        <div className="text-xs font-extrabold text-slate-500 text-left lg:text-right flex items-center justify-between lg:justify-end gap-2">
          <span>
            Showing <strong className="text-slate-900 dark:text-white">{filteredDealers.length}</strong> Authorized Stockists
          </span>
          {(selectedState !== 'ALL' || selectedDistrict !== 'ALL' || searchQuery.trim()) && (
            <button
              type="button"
              onClick={() => {
                setSelectedState('ALL');
                setSelectedDistrict('ALL');
                setSearchQuery('');
              }}
              className="text-[11px] font-bold text-animex-orange-500 hover:underline shrink-0"
            >
              Reset
            </button>
          )}
        </div>

      </div>

      {/* Dealer Cards Grid */}
      {filteredDealers.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 p-8 sm:p-10 rounded-3xl border border-slate-200 dark:border-slate-800 text-center space-y-3">
          <MapPin className="w-10 h-10 text-slate-400 mx-auto opacity-50" />
          <h3 className="text-base font-black text-slate-900 dark:text-white">
            No Authorized Stockist Found in This Area Yet
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Try clearing filters, searching another nearby city/district, or apply as an Authorized Dealer for your region.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setSelectedState('ALL');
                setSelectedDistrict('ALL');
                setSearchQuery('');
              }}
              className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-700"
            >
              Show All Dealers
            </button>
            <button
              type="button"
              onClick={() => {
                setErrors({});
                setShowRegModal(true);
              }}
              className="px-4 py-2 rounded-xl bg-animex-orange-500 hover:bg-animex-orange-600 text-white text-xs font-bold"
            >
              Become an Authorized Dealer
            </button>
          </div>
        </div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
        {filteredDealers.map((dealer) => (
          <div
            key={dealer.id}
            className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl transition-all space-y-4 flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[10px] font-black uppercase bg-animex-green-50 dark:bg-emerald-950 text-animex-green-600 dark:text-emerald-400 px-2.5 py-1 rounded-md flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Authorized Stockist</span>
                </span>
                <span className="text-[10px] text-slate-400 font-semibold">{dealer.state}</span>
              </div>

              <h3 className="text-base font-black text-slate-900 dark:text-white">
                {dealer.firmName}
              </h3>

              <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 pt-2">
                <div className="flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-animex-blue-500 shrink-0" />
                  <span>Contact: <strong>{dealer.contactName}</strong></span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-animex-orange-500 shrink-0" />
                  <span>{dealer.phone}</span>
                </div>
                {dealer.email && (
                  <div className="flex items-center gap-2 min-w-0">
                    <Mail className="w-4 h-4 text-animex-green-500 shrink-0" />
                    <span className="break-all">{dealer.email}</span>
                  </div>
                )}
                <div className="flex items-start gap-2 pt-1">
                  <MapPin className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  <span>{dealer.address}</span>
                </div>
              </div>
            </div>

            <a
              href={`tel:${dealer.phone.replace(/[^0-9+]/g, '')}`}
              className="w-full bg-animex-blue-600 hover:bg-animex-blue-700 text-white text-xs font-bold py-2.5 rounded-xl text-center transition-colors flex items-center justify-center gap-2"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Call Dealer Directly</span>
            </a>
          </div>
        ))}
      </div>
      )}

      {/* DEALER REGISTRATION MODAL */}
      {showRegModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 w-full max-w-xl rounded-2xl sm:rounded-3xl p-5 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-2xl relative space-y-5 my-4 sm:my-8">

            <button
              onClick={() => setShowRegModal(false)}
              className="absolute top-4 right-4 p-2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <h2 className="text-xl font-black text-slate-900 dark:text-white">
                Dealer / Stockist Application
              </h2>
              <p className="text-xs text-slate-500">
                Partner with ANIMEX ANIMAL HEALTH CARE PRIVATE LIMITED to distribute products in your region.
              </p>
            </div>

            {regSuccess ? (
              <div className="bg-emerald-500/20 border border-emerald-400 text-emerald-400 p-6 rounded-2xl text-center space-y-2">
                <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                <h4 className="text-sm font-black">Application Submitted Successfully!</h4>
                <p className="text-xs text-slate-300">
                  Our directors will verify your details and approve your dealership from the ANIMEX Admin Portal within 24 hours.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmitRegistration} noValidate className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="font-extrabold text-slate-700 dark:text-slate-300">Firm / Shop Name *</label>
                    <input
                      type="text"
                      value={firmName}
                      maxLength={80}
                      onChange={(e) => {
                        setFirmName(e.target.value);
                        if (errors.firmName) setErrors(prev => ({ ...prev, firmName: '' }));
                      }}
                      placeholder="e.g. Kisan Vet Store"
                      className={`w-full bg-slate-50 dark:bg-slate-800 border rounded-xl px-3 py-2.5 text-slate-900 dark:text-white outline-none focus:border-animex-orange-500 ${
                        errors.firmName ? 'border-rose-500' : 'border-slate-200 dark:border-slate-700'
                      }`}
                    />
                    {errors.firmName && (
                      <p className="text-[10px] text-rose-400 flex items-center gap-1 font-semibold">
                        <AlertCircle className="w-3 h-3 shrink-0" />
                        <span>{errors.firmName}</span>
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label className="font-extrabold text-slate-700 dark:text-slate-300">Contact Person Name * (Letters Only)</label>
                    <input
                      type="text"
                      value={contactName}
                      maxLength={60}
                      onChange={(e) => {
                        setContactName(sanitizeAlphaText(e.target.value));
                        if (errors.contactName) setErrors(prev => ({ ...prev, contactName: '' }));
                      }}
                      placeholder="e.g. Rajesh Kumar"
                      className={`w-full bg-slate-50 dark:bg-slate-800 border rounded-xl px-3 py-2.5 text-slate-900 dark:text-white outline-none focus:border-animex-orange-500 ${
                        errors.contactName ? 'border-rose-500' : 'border-slate-200 dark:border-slate-700'
                      }`}
                    />
                    {errors.contactName && (
                      <p className="text-[10px] text-rose-400 flex items-center gap-1 font-semibold">
                        <AlertCircle className="w-3 h-3 shrink-0" />
                        <span>{errors.contactName}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="font-extrabold text-slate-700 dark:text-slate-300">Phone / Mobile * (10 Digits)</label>
                    <div className={`flex items-center bg-slate-50 dark:bg-slate-800 border rounded-xl overflow-hidden focus-within:border-animex-orange-500 ${
                      errors.phone ? 'border-rose-500' : 'border-slate-200 dark:border-slate-700'
                    }`}>
                      <span className="px-3 py-2.5 bg-slate-200/70 dark:bg-slate-700/60 text-slate-700 dark:text-slate-300 font-bold border-r border-slate-200 dark:border-slate-700">
                        +91
                      </span>
                      <input
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        value={phone}
                        onChange={(e) => {
                          setPhone(sanitizePhoneDigits(e.target.value));
                          if (errors.phone) setErrors(prev => ({ ...prev, phone: '' }));
                        }}
                        placeholder="9876543210"
                        className="w-full bg-transparent px-3 py-2.5 text-slate-900 dark:text-white outline-none font-mono"
                      />
                    </div>
                    {errors.phone && (
                      <p className="text-[10px] text-rose-400 flex items-center gap-1 font-semibold">
                        <AlertCircle className="w-3 h-3 shrink-0" />
                        <span>{errors.phone}</span>
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label className="font-extrabold text-slate-700 dark:text-slate-300">Email Address *</label>
                    <input
                      type="email"
                      value={email}
                      maxLength={80}
                      onChange={(e) => {
                        setEmail(sanitizeEmailInput(e.target.value));
                        if (errors.email) setErrors(prev => ({ ...prev, email: '' }));
                      }}
                      placeholder="dealer@gmail.com"
                      className={`w-full bg-slate-50 dark:bg-slate-800 border rounded-xl px-3 py-2.5 text-slate-900 dark:text-white outline-none focus:border-animex-orange-500 ${
                        errors.email ? 'border-rose-500' : 'border-slate-200 dark:border-slate-700'
                      }`}
                    />
                    {errors.email && (
                      <p className="text-[10px] text-rose-400 flex items-center gap-1 font-semibold">
                        <AlertCircle className="w-3 h-3 shrink-0" />
                        <span>{errors.email}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="font-extrabold text-slate-700 dark:text-slate-300">District * (Letters Only)</label>
                    <input
                      type="text"
                      value={district}
                      maxLength={50}
                      onChange={(e) => {
                        setDistrict(sanitizeAlphaText(e.target.value));
                        if (errors.district) setErrors(prev => ({ ...prev, district: '' }));
                      }}
                      placeholder="e.g. Ahmednagar"
                      className={`w-full bg-slate-50 dark:bg-slate-800 border rounded-xl px-3 py-2.5 text-slate-900 dark:text-white outline-none focus:border-animex-orange-500 ${
                        errors.district ? 'border-rose-500' : 'border-slate-200 dark:border-slate-700'
                      }`}
                    />
                    {errors.district && (
                      <p className="text-[10px] text-rose-400 flex items-center gap-1 font-semibold">
                        <AlertCircle className="w-3 h-3 shrink-0" />
                        <span>{errors.district}</span>
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label className="font-extrabold text-slate-700 dark:text-slate-300">State *</label>
                    <select
                      value={state}
                      onChange={(e) => {
                        setState(e.target.value);
                        if (errors.state) setErrors(prev => ({ ...prev, state: '' }));
                      }}
                      className={`w-full bg-slate-50 dark:bg-slate-800 border rounded-xl px-3 py-2.5 text-slate-900 dark:text-white outline-none focus:border-animex-orange-500 ${
                        errors.state ? 'border-rose-500' : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <option value="">-- Select State --</option>
                      {INDIAN_STATES.map(st => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                    {errors.state && (
                      <p className="text-[10px] text-rose-400 flex items-center gap-1 font-semibold">
                        <AlertCircle className="w-3 h-3 shrink-0" />
                        <span>{errors.state}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-extrabold text-slate-700 dark:text-slate-300">Full Business Address *</label>
                  <textarea
                    rows={3}
                    value={address}
                    maxLength={250}
                    onChange={(e) => {
                      setAddress(e.target.value);
                      if (errors.address) setErrors(prev => ({ ...prev, address: '' }));
                    }}
                    placeholder="Shop number, market yard, taluka, pincode..."
                    className={`w-full bg-slate-50 dark:bg-slate-800 border rounded-xl p-3 text-slate-900 dark:text-white outline-none focus:border-animex-orange-500 resize-none ${
                      errors.address ? 'border-rose-500' : 'border-slate-200 dark:border-slate-700'
                    }`}
                  />
                  {errors.address && (
                    <p className="text-[10px] text-rose-400 flex items-center gap-1 font-semibold">
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      <span>{errors.address}</span>
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-animex-orange-500 hover:bg-animex-orange-600 disabled:opacity-60 text-white font-black text-xs py-3 rounded-xl shadow-lg transition-colors"
                >
                  {isSubmitting ? 'Submitting Application...' : 'Submit Application'}
                </button>
                {regError && (
                  <p className="text-[11px] text-rose-500 font-semibold text-center">{regError}</p>
                )}
              </form>
            )}

          </div>
        </div>
      )}

    </div>
  );
};
