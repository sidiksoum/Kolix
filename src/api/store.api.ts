import { apiClient } from './client';
import { API_ENDPOINTS } from './endpoints';
import { StoreTemplate, MerchantStore, StoreCustomization, CreateStoreDto, UpdateStoreDto } from '../types/store';
import { Product } from '../types/product';
import { INITIAL_TEMPLATES, INITIAL_CUSTOMIZATION } from './mockData';
import { SESSION_CHANGED_EVENT } from '../utils/sessionCleanup';

// Nettoyage proactif de tout vestige de boutiques mockées dans le navigateur
try {
  const saved = localStorage.getItem('kolix_my_stores');
  if (saved && (saved.includes('shp_abidjan') || saved.includes('Élégance & Tech'))) {
    localStorage.removeItem('kolix_my_stores');
  }
} catch {}

let templatesCache: StoreTemplate[] = [...INITIAL_TEMPLATES];
let storesCache: MerchantStore[] = [];
let customizationCache: StoreCustomization = { ...INITIAL_CUSTOMIZATION };

if (typeof window !== 'undefined') {
  window.addEventListener(SESSION_CHANGED_EVENT, () => {
    storesCache = [];
    customizationCache = { ...INITIAL_CUSTOMIZATION };
  });
}

function getInitials(name: string): string {
  if (!name) return 'BK';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export const storeApi = {
  async getTemplates(): Promise<StoreTemplate[]> {
    try {
      const res = await apiClient.get<{ data: any[] }>(API_ENDPOINTS.STORE.TEMPLATES);
      if (res && Array.isArray(res.data) && res.data.length > 0) {
        return res.data.map((t: any) => ({
          id: String(t.id || t.slug),
          name: t.name,
          niche: t.niche || 'Toutes niches',
          style: t.style || 'Moderne',
          price: t.price || 0,
          priceLabel: t.price_label || (t.is_free ? 'Gratuit' : '9 000 FCFA'),
          isFree: t.is_free ?? true,
          accentColor: t.accent_color || '#6C4CF1',
          heroText: t.hero_text,
          subText: t.sub_text
        }));
      }
      return [...templatesCache];
    } catch {
      return [...templatesCache];
    }
  },

  async getMyStores(): Promise<MerchantStore[]> {
    if (!apiClient.getToken()) {
      storesCache = [];
      return [];
    }
    try {
      const activeSavedId = localStorage.getItem('kolix_active_shop_id');
      const res = await apiClient.get<{ data: any[] }>(API_ENDPOINTS.STORE.MY_STORES);
      const items = res?.data || res;
      if (Array.isArray(items)) {
        const mapped = items.map((s: any, idx: number) => {
          const isAct = activeSavedId ? String(s.id) === activeSavedId : (s.is_active || idx === 0);
          return {
            id: String(s.id),
            name: s.name,
            domain: s.domain,
            slug: s.slug,
            custom_domain: s.custom_domain,
            customDomain: s.custom_domain,
            templateId: s.template_id || 'aura_eclat',
            templateName: s.template_name || 'Kolix Essentiel',
            productsCount: s.products_count ?? 0,
            ordersCount7d: s.orders_count_7d ?? 0,
            status: (s.status || 'En ligne') as any,
            isActive: isAct,
            initials: getInitials(s.name),
            accentColor: s.accent_color || '#6C4CF1',
            plan: s.plan || 'Grow',
            maxOrders: s.max_orders,
            ordersCount: s.orders_count,
            logoUrl: s.logo_url
          };
        });
        storesCache = mapped;
        try {
          localStorage.setItem('kolix_my_stores', JSON.stringify(mapped));
        } catch {}
        return mapped;
      }
    } catch (err: any) {
      if (err?.status === 401 || err?.status === 403) {
        storesCache = [];
        return [];
      }
      // Échec réseau : tentative de lecture du cache réel local
    }

    try {
      const saved = localStorage.getItem('kolix_my_stores');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && !parsed.some(s => s.id === 'shp_abidjan')) {
          return parsed;
        }
      }
    } catch {}

    return storesCache;
  },

  /**
   * Chargement public d'une boutique vitrine (sans jeton marchand) par ID, slug ou domaine.
   */
  async getPublicStore(slugOrId: string): Promise<{
    store: MerchantStore;
    customization: StoreCustomization;
    products: Product[];
  } | null> {
    const cleanRef = slugOrId.trim();
    if (!cleanRef) return null;
    try {
      const res = await apiClient.get<{ data: any }>(`/api/v1/public/store/${encodeURIComponent(cleanRef)}`, undefined, { skipAuth: true });
      const d = res?.data;
      if (!d) return null;

      const store: MerchantStore = {
        id: String(d.id),
        name: d.name,
        slug: d.slug,
        domain: d.domain,
        templateId: d.customization?.template_id || 'aura_eclat',
        templateName: 'Kolix Essentiel',
        productsCount: Array.isArray(d.products) ? d.products.length : 0,
        ordersCount7d: 0,
        status: d.status || 'En ligne',
        isActive: true,
        initials: getInitials(d.name),
        accentColor: d.accent_color || '#6C4CF1',
        logoUrl: d.customization?.logo_url
      };

      const c = d.customization || {};
      const customization: StoreCustomization = {
        storeId: String(d.id),
        logoUrl: c.logo_url,
        bannerUrl: c.banner_url,
        primaryColor: c.primary_color || d.accent_color || '#6C4CF1',
        sections: Array.isArray(c.sections) ? c.sections : INITIAL_CUSTOMIZATION.sections,
        shopName: c.shop_name || d.name,
        slogan: c.slogan || d.settings?.slogan,
        whatsappPhone: c.whatsapp_phone,
        bannerEnabled: c.banner_enabled ?? true,
        productsEnabled: c.products_enabled ?? true,
        reassuranceEnabled: c.reassurance_enabled ?? true
      };

      const products: Product[] = Array.isArray(d.products)
        ? d.products.map((p: any) => ({
            id: String(p.id),
            shop_id: String(p.shop_id || d.id),
            slug: p.slug || '',
            name: p.name || '',
            status: p.status || 'Actif',
            stockMain: p.stock_main || `${p.stock_quantity ?? 0} en stock`,
            stockRest: p.stock_rest || '',
            stockQuantity: Number(p.stock_quantity ?? 0),
            price: Number(p.price || 0),
            priceOld: p.price_old ? Number(p.price_old) : undefined,
            sales30d: Number(p.sales_30d ?? 0),
            category: p.category || 'Général',
            type: p.product_type || 'Simple',
            hasCountdown: Boolean(p.has_countdown),
            images: Array.isArray(p.images) ? p.images : [],
            description: p.description || '',
            fiche_produit: p.fiche_produit || undefined
          }))
        : [];

      return { store, customization, products };
    } catch {
      return null;
    }
  },

  async trackPublicEvent(payload: {
    shop_id?: string;
    product_id?: string;
    event: 'store_visit' | 'product_view' | 'form_open';
  }): Promise<void> {
    try {
      await apiClient.post('/api/v1/public/track', payload, { skipAuth: true });
    } catch {
      // Le suivi ne doit jamais bloquer la navigation du visiteur
    }
  },

  async createStore(data: CreateStoreDto): Promise<MerchantStore> {
    const res = await apiClient.post<{ data: any }>(API_ENDPOINTS.STORE.CREATE, data);
    const s = res.data;
    const newStore: MerchantStore = {
      id: String(s.id),
      name: s.name,
      domain: s.domain,
      custom_domain: s.custom_domain,
      customDomain: s.custom_domain,
      templateId: s.template_id || 'aura_eclat',
      templateName: s.template_name || 'Kolix Essentiel',
      productsCount: s.products_count ?? 0,
      ordersCount7d: s.orders_count_7d ?? 0,
      status: (s.status || 'En ligne') as any,
      isActive: true,
      initials: getInitials(s.name),
      accentColor: s.accent_color || '#6C4CF1',
      plan: s.plan || 'Grow',
      maxOrders: s.max_orders,
      ordersCount: s.orders_count,
      logoUrl: s.logo_url
    };
    storesCache = [newStore, ...storesCache];
    localStorage.setItem('kolix_active_shop_id', newStore.id);
    return newStore;
  },

  async updateStore(storeId: string, data: UpdateStoreDto): Promise<MerchantStore> {
    const res = await apiClient.put<{ data: any }>(API_ENDPOINTS.STORE.DETAIL(storeId), data);
    const s = res?.data || res;
    const updated: MerchantStore = {
      id: String(s.id),
      name: s.name,
      domain: s.domain,
      custom_domain: s.custom_domain,
      customDomain: s.custom_domain,
      templateId: s.template_id || 'aura_eclat',
      templateName: s.template_name || 'Kolix Essentiel',
      productsCount: s.products_count ?? 0,
      ordersCount7d: s.orders_count_7d ?? 0,
      status: (s.status || 'En ligne') as any,
      isActive: true,
      initials: getInitials(s.name),
      accentColor: s.accent_color || '#6C4CF1',
      plan: s.plan || 'Grow',
      maxOrders: s.max_orders,
      ordersCount: s.orders_count,
      logoUrl: s.logo_url
    };
    storesCache = storesCache.map(st => st.id === storeId ? updated : st);
    try {
      localStorage.setItem('kolix_my_stores', JSON.stringify(storesCache));
    } catch {}
    return updated;
  },

  async activateStore(storeId: string): Promise<{
    shop_id: string;
    shop_name: string;
    shop_domain: string;
    plan?: string;
    access_token?: string;
  } | null> {
    const res = await apiClient.post<{ data: any }>(API_ENDPOINTS.STORE.ACTIVATE(storeId), {});
    return res?.data || (res as any) || null;
  },

  async getStoreProducts(storeId: string): Promise<Product[]> {
    try {
      const res = await apiClient.get<{ data: any[] }>(API_ENDPOINTS.STORE.PRODUCTS(storeId));
      if (res && Array.isArray(res.data)) {
        return res.data.map((p: any) => ({
          id: String(p.id),
          name: p.name,
          slug: p.slug,
          category: p.category,
          price: Number(p.price),
          priceOld: p.price_old ? Number(p.price_old) : undefined,
          stockQuantity: p.stock_quantity ?? 0,
          stockMain: p.stock_main ?? '',
          stockRest: p.stock_rest ?? '',
          status: p.status || 'Actif',
          type: p.product_type || p.type || 'Simple',
          sales30d: p.sales_30d ?? 0,
          hasCountdown: Boolean(p.has_countdown),
          description: p.description || '',
          images: p.images || [],
          fiche_produit: p.fiche_produit,
          shop_id: p.shop_id,
          shop_name: p.shop_name,
          shop_domain: p.shop_domain,
          created_at: p.created_at
        }));
      }
      return [];
    } catch {
      return [];
    }
  },

  async getCustomization(storeId: string): Promise<StoreCustomization> {
    try {
      const savedLocal = localStorage.getItem(`kolix_store_custom_${storeId}`);
      let localData: any = null;
      if (savedLocal) {
        try {
          localData = JSON.parse(savedLocal);
        } catch {}
      }

      const res = await apiClient.get<{ data: any }>(API_ENDPOINTS.STORE.CUSTOMIZATION(storeId));
      if (res?.data) {
        const merged: StoreCustomization = {
          storeId: String(res.data.shop_id || storeId),
          logoUrl: res.data.logo_url || localData?.logoUrl,
          bannerUrl: res.data.banner_url || localData?.bannerUrl,
          primaryColor: res.data.primary_color || localData?.primaryColor || '#6C4CF1',
          sections: res.data.sections || localData?.sections || customizationCache.sections,
          shopName: res.data.shop_name || localData?.shopName,
          slogan: res.data.slogan || localData?.slogan,
          whatsappPhone: res.data.whatsapp_phone || localData?.whatsappPhone,
          bannerEnabled: res.data.banner_enabled ?? localData?.bannerEnabled ?? true,
          productsEnabled: res.data.products_enabled ?? localData?.productsEnabled ?? true,
          reassuranceEnabled: res.data.reassurance_enabled ?? localData?.reassuranceEnabled ?? true
        };
        try {
          localStorage.setItem(`kolix_store_custom_${storeId}`, JSON.stringify(merged));
        } catch {}
        return merged;
      }
      return localData || { ...customizationCache, storeId };
    } catch {
      try {
        const savedLocal = localStorage.getItem(`kolix_store_custom_${storeId}`);
        if (savedLocal) {
          return JSON.parse(savedLocal);
        }
      } catch {}
      return { ...customizationCache, storeId };
    }
  },

  async saveCustomization(storeId: string, custom: Partial<StoreCustomization>): Promise<StoreCustomization> {
    try {
      const existing = await this.getCustomization(storeId);
      const updated: StoreCustomization = {
        ...existing,
        ...custom,
        storeId
      };

      const payload: any = {
        primary_color: updated.primaryColor,
        logo_url: updated.logoUrl,
        banner_url: updated.bannerUrl,
        sections: updated.sections,
        shop_name: updated.shopName,
        slogan: updated.slogan,
        whatsapp_phone: updated.whatsappPhone,
        banner_enabled: updated.bannerEnabled,
        products_enabled: updated.productsEnabled,
        reassurance_enabled: updated.reassuranceEnabled
      };

      try {
        await apiClient.put<{ data: any }>(API_ENDPOINTS.STORE.CUSTOMIZATION(storeId), payload);
      } catch (err) {
        console.warn('API saveCustomization warning:', err);
      }

      try {
        localStorage.setItem(`kolix_store_custom_${storeId}`, JSON.stringify(updated));
      } catch {}

      customizationCache = updated;
      return updated;
    } catch {
      const fallback: StoreCustomization = { ...customizationCache, ...custom, storeId };
      try {
        localStorage.setItem(`kolix_store_custom_${storeId}`, JSON.stringify(fallback));
      } catch {}
      customizationCache = fallback;
      return fallback;
    }
  },

  async setActiveTemplate(storeId: string, templateId: string): Promise<void> {
    try {
      await apiClient.put(API_ENDPOINTS.STORE.CUSTOMIZATION(storeId), { template_id: templateId });
    } catch {}
    templatesCache = templatesCache.map(t => ({
      ...t,
      isActive: t.id === templateId
    }));
    const tpl = templatesCache.find(t => t.id === templateId);
    storesCache = storesCache.map(s => {
      if (s.id === storeId && tpl) {
        return { ...s, templateId: tpl.id, templateName: tpl.name, accentColor: tpl.accentColor };
      }
      return s;
    });
  }
};
