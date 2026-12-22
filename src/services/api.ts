// Centralized API configuration supporting both Localhost & Production Render Backend
const isLocalHost =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

export const API_BASE_URL =
  (import.meta as any).env?.VITE_API_URL ||
  (isLocalHost ? 'http://localhost:5000/api' : 'https://animex-backend-tr5q.onrender.com/api');

const fetchCollection = async (endpoint: string, cacheKey: string) => {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, { cache: 'no-store' });
    if (response.ok) {
      const result = await response.json();
      const list = Array.isArray(result) ? result : result.data;
      if (Array.isArray(list) && list.length > 0) {
        localStorage.setItem(cacheKey, JSON.stringify(list));
        return list;
      }
    }
  } catch (error) {
    console.warn(`Backend fetch fallback for ${endpoint}:`, error);
  }

  try {
    const cached = localStorage.getItem(cacheKey);
    if (cached) return JSON.parse(cached);
  } catch {}

  return null;
};

export const fetchProducts = () => fetchCollection('/products', 'animex_live_products');
export const fetchDealers = () => fetchCollection('/dealers', 'animex_live_dealers');
export const fetchDiseases = () => fetchCollection('/diseases', 'animex_live_diseases');
export const fetchBlogs = () => fetchCollection('/blogs', 'animex_live_blogs');
export const fetchCertificates = () => fetchCollection('/certificates', 'animex_live_certificates');
export const fetchTestimonials = () => fetchCollection('/testimonials', 'animex_live_testimonials');
export const fetchFaqs = () => fetchCollection('/faqs', 'animex_live_faqs');

export const fetchCompanyDetails = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/company-details`, { cache: 'no-store' });
    if (response.ok) {
      const result = await response.json();
      const data = result?.data || result;
      if (data && data.name) {
        localStorage.setItem('animex_company_info', JSON.stringify(data));
        return data;
      }
    }
  } catch (error) {
    console.warn('Company details fetch fallback:', error);
  }
  try {
    const cached = localStorage.getItem('animex_company_info');
    if (cached) return JSON.parse(cached);
  } catch {}
  return null;
};

export const fetchProductReviews = async (productId: string) => {
  try {
    const response = await fetch(`${API_BASE_URL}/reviews/product/${encodeURIComponent(productId)}`, {
      cache: 'no-store',
    });
    if (response.ok) {
      const result = await response.json();
      return Array.isArray(result) ? result : result.data || [];
    }
  } catch (error) {
    console.warn('Product reviews fetch fallback:', error);
  }
  return [];
};

export const submitProductReview = async (reviewData: {
  productId: string;
  reviewerName: string;
  location: string;
  animalType: string;
  rating: number;
  comment: string;
}) => {
  try {
    const response = await fetch(`${API_BASE_URL}/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reviewData),
    });
    const json = await response.json().catch(() => null);
    if (!response.ok) return { success: false, message: json?.message || 'Failed to submit review.' };
    return json;
  } catch (error) {
    console.warn('Error submitting review:', error);
    return { success: false, message: 'Server unreachable. Please try again.' };
  }
};

export const submitEnquiry = async (enquiryData: any) => {
  try {
    const response = await fetch(`${API_BASE_URL}/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(enquiryData),
    });
    if (!response.ok) return null;
    return await response.json();
  } catch (error) {
    console.warn('Error submitting enquiry to backend:', error);
    return null;
  }
};

export const registerDealer = async (dealerData: any) => {
  try {
    const response = await fetch(`${API_BASE_URL}/dealers/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dealerData),
    });
    if (!response.ok) return null;
    return await response.json();
  } catch (error) {
    console.warn('Error registering dealer to backend:', error);
    return null;
  }
};

export const CUSTOMER_TOKEN_KEY = 'animex_customer_token';
export const ADMIN_TOKEN_KEY = 'animex_admin_token';
export const ADMIN_AUTH_KEY = 'animex_admin_auth';
export const ADMIN_SESSION_KEY = 'animex_portal_session';

export const setAdminToken = (token: string) => {
  try {
    if (token) localStorage.setItem(ADMIN_TOKEN_KEY, token);
    else localStorage.removeItem(ADMIN_TOKEN_KEY);
  } catch {}
};

export const getAdminToken = (): string => {
  try {
    return localStorage.getItem(ADMIN_TOKEN_KEY) || '';
  } catch {
    return '';
  }
};

export const portalLoginApi = (identifier: string, password: string) =>
  (async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password }),
      });
      const json = await response.json().catch(() => null);
      if (!response.ok) {
        return {
          success: false,
          status: response.status,
          message: json?.message || `Request failed (${response.status})`,
        };
      }
      return json;
    } catch (error) {
      console.warn('Portal auth request failed:', error);
      return null;
    }
  })();

export const getCustomerToken = (): string => {
  try {
    return localStorage.getItem(CUSTOMER_TOKEN_KEY) || '';
  } catch {
    return '';
  }
};

export const setCustomerToken = (token: string) => {
  try {
    if (token) localStorage.setItem(CUSTOMER_TOKEN_KEY, token);
    else localStorage.removeItem(CUSTOMER_TOKEN_KEY);
  } catch {}
};

const customerRequest = async (path: string, options: RequestInit = {}) => {
  const token = getCustomerToken();
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        ...(options.headers || {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    const json = await response.json().catch(() => null);
    if (!response.ok) {
      return {
        success: false,
        status: response.status,
        message: json?.message || `Request failed (${response.status})`,
      };
    }
    return json;
  } catch (error) {
    console.warn(`Customer auth request failed for ${path}:`, error);
    return null;
  }
};

export const customerRegisterApi = (payload: {
  fullName: string;
  phone: string;
  email?: string;
  district?: string;
  role: string;
  password: string;
}) =>
  customerRequest('/customer-auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

export const customerLoginApi = (identifier: string, password: string) =>
  customerRequest('/customer-auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier, password }),
  });

export const customerMeApi = () => customerRequest('/customer-auth/me', { cache: 'no-store' });

export const customerUpdateMeApi = (updates: {
  fullName?: string;
  district?: string;
  role?: string;
  avatarUrl?: string;
}) =>
  customerRequest('/customer-auth/me', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });

export const customerChangePasswordApi = (currentPassword: string, newPassword: string) =>
  customerRequest('/customer-auth/change-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ currentPassword, newPassword }),
  });

export const customerMyEnquiriesApi = () =>
  customerRequest('/customer-auth/my-enquiries', { cache: 'no-store' });

export const recordWebsiteVisit = async (): Promise<void> => {
  try {
    const now = Date.now();
    try {
      const lastPing = Number(sessionStorage.getItem('animex_last_visit_ping') || '0');
      if (now - lastPing < 5000) return;
      sessionStorage.setItem('animex_last_visit_ping', String(now));
    } catch {}

    let visitorId = '';
    try {
      visitorId = localStorage.getItem('animex_visitor_id') || '';
      if (!visitorId) {
        visitorId = `vis-${now}-${Math.random().toString(36).slice(2, 9)}`;
        localStorage.setItem('animex_visitor_id', visitorId);
      }
    } catch {
      visitorId = `vis-${now}-${Math.random().toString(36).slice(2, 9)}`;
    }

    await fetch(`${API_BASE_URL}/analytics/visit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitorId,
        page: window.location.hash || '#/home',
      }),
      keepalive: true,
    });
  } catch (error) {
    console.warn('Visit analytics ping skipped:', error);
  }
};
