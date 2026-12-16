// Centralized API configuration supporting both Localhost & Production Render Backend
export const API_BASE_URL = (import.meta as any).env?.VITE_API_URL || 'https://animex-backend-tr5q.onrender.com/api';

export const fetchProducts = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/products`, { cache: 'no-store' });
    if (response.ok) {
      const result = await response.json();
      const list = Array.isArray(result) ? result : result.data;
      if (Array.isArray(list) && list.length > 0) {
        localStorage.setItem('animex_live_products', JSON.stringify(list));
        return list;
      }
    }
  } catch (error) {
    console.warn('Backend API offline or sleeping, checking cached bridge:', error);
  }

  // Fallback to shared localStorage if updated via admin portal on same browser
  try {
    const cached = localStorage.getItem('animex_live_products');
    if (cached) return JSON.parse(cached);
  } catch (e) {}

  return null;
};

export const fetchDealers = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/dealers`, { cache: 'no-store' });
    if (response.ok) {
      const result = await response.json();
      const list = Array.isArray(result) ? result : result.data;
      if (Array.isArray(list) && list.length > 0) {
        localStorage.setItem('animex_live_dealers', JSON.stringify(list));
        return list;
      }
    }
  } catch (error) {
    console.warn('Dealers backend fetch fallback:', error);
  }

  try {
    const cached = localStorage.getItem('animex_live_dealers');
    if (cached) return JSON.parse(cached);
  } catch (e) {}

  return null;
};

export const fetchDiseases = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/diseases`, { cache: 'no-store' });
    if (response.ok) {
      const result = await response.json();
      const list = Array.isArray(result) ? result : result.data;
      if (Array.isArray(list) && list.length > 0) {
        localStorage.setItem('animex_live_diseases', JSON.stringify(list));
        return list;
      }
    }
  } catch (error) {
    console.warn('Diseases backend fetch fallback:', error);
  }

  try {
    const cached = localStorage.getItem('animex_live_diseases');
    if (cached) return JSON.parse(cached);
  } catch (e) {}

  return null;
};

export const fetchBlogs = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/blogs`, { cache: 'no-store' });
    if (response.ok) {
      const result = await response.json();
      const list = Array.isArray(result) ? result : result.data;
      if (Array.isArray(list) && list.length > 0) {
        localStorage.setItem('animex_live_blogs', JSON.stringify(list));
        return list;
      }
    }
  } catch (error) {
    console.warn('Blogs backend fetch fallback:', error);
  }

  try {
    const cached = localStorage.getItem('animex_live_blogs');
    if (cached) return JSON.parse(cached);
  } catch (e) {}

  return null;
};

export const submitEnquiry = async (enquiryData: any) => {
  try {
    const response = await fetch(`${API_BASE_URL}/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(enquiryData)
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
      body: JSON.stringify(dealerData)
    });
    if (!response.ok) return null;
    return await response.json();
  } catch (error) {
    console.warn('Error registering dealer to backend:', error);
    return null;
  }
};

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
