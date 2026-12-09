import { apiClient } from './client';
import { API_ENDPOINTS } from './endpoints';
import { Product, ProductStatus, CreateProductDto } from '../types/product';
import { SESSION_CHANGED_EVENT } from '../utils/sessionCleanup';

// Clear any stale mock data in localStorage
try {
  const saved = localStorage.getItem('kolix_products');
  if (saved && (saved.includes('Écouteurs Sans Fil Pro') || saved.includes('Montre connectée') || saved.includes('prd_01'))) {
    localStorage.removeItem('kolix_products');
  }
} catch {}

function normalizeProduct(raw: any): Product {
  return {
    id: String(raw.id),
    shop_id: raw.shop_id ? String(raw.shop_id) : undefined,
    slug: raw.slug || '',
    name: raw.name || '',
    status: (raw.status as ProductStatus) || 'Actif',
    stockMain: raw.stock_main ?? raw.stockMain ?? `${raw.stock_quantity ?? raw.stockQuantity ?? 0} en stock`,
    stockRest: raw.stock_rest ?? raw.stockRest ?? '',
    stockQuantity: Number(raw.stock_quantity ?? raw.stockQuantity ?? 0),
    price: Number(raw.price || 0),
    priceOld: raw.price_old ?? raw.priceOld ? Number(raw.price_old ?? raw.priceOld) : undefined,
    sales30d: Number(raw.sales_30d ?? raw.sales30d ?? 0),
    category: raw.category || 'Électronique',
    type: raw.product_type ?? raw.type ?? 'Simple',
    hasCountdown: Boolean(raw.has_countdown ?? raw.hasCountdown),
    images: Array.isArray(raw.images) ? raw.images : [],
    description: raw.description || '',
    fiche_produit: raw.fiche_produit || undefined,
    ...(raw.shop_name ? { shop_name: raw.shop_name } : {}),
    ...(raw.shop_domain ? { shop_domain: raw.shop_domain } : {}),
    ...(raw.shop_logo ? { shop_logo: raw.shop_logo } : {})
  } as Product;
}

let productsCache: Product[] = (() => {
  if (!localStorage.getItem('kolix_token')) return [];
  const saved = localStorage.getItem('kolix_products');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && !parsed.some(p => p.name.includes('Écouteurs Sans Fil') || p.name.includes('Montre connectée'))) {
        return parsed;
      }
    } catch {}
  }
  return [];
})();

if (typeof window !== 'undefined') {
  window.addEventListener(SESSION_CHANGED_EVENT, () => {
    productsCache = [];
  });
}

function persist() {
  if (!apiClient.getToken()) return;
  localStorage.setItem('kolix_products', JSON.stringify(productsCache));
}

export const productsApi = {
  async getAll(): Promise<Product[]> {
    if (!apiClient.getToken()) {
      productsCache = [];
      return [];
    }
    try {
      const res = await apiClient.get<any>(API_ENDPOINTS.PRODUCTS.BASE);
      const list = Array.isArray(res.data) ? res.data : (Array.isArray(res) ? res : []);
      const normalized = list.map(normalizeProduct);
      productsCache = normalized;
      persist();
      return normalized;
    } catch (err: any) {
      if (err?.status === 401 || err?.status === 403) {
        productsCache = [];
        return [];
      }
      console.warn('API getAll fallback to cache:', err);
      return [...productsCache];
    }
  },

  async getByIdOrSlug(idOrSlug: string): Promise<Product | null> {
    const cleanRef = idOrSlug.trim();
    if (!cleanRef) return null;

    try {
      // Appel strictement public (sans jeton marchand pour éviter toute fuite cross-tenant)
      const res = await apiClient.get<any>(`/api/v1/public/product/${encodeURIComponent(cleanRef)}`, undefined, { skipAuth: true });
      if (res?.data) {
        return normalizeProduct(res.data);
      }
    } catch (err: any) {
      // Si connecté et que l'ID est un UUID, tenter l'endpoint détaillé du marchand (ex: produit en brouillon)
      if (apiClient.getToken() && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(cleanRef)) {
        try {
          const res = await apiClient.get<any>(API_ENDPOINTS.PRODUCTS.DETAIL(cleanRef));
          if (res?.data) return normalizeProduct(res.data);
        } catch {}
      }
    }
    return null;
  },

  async bulkUpdateStatus(ids: string[], status: ProductStatus): Promise<Product[]> {
    try {
      await apiClient.post(API_ENDPOINTS.PRODUCTS.BULK_STATUS, {
        product_ids: ids,
        new_status: status
      });
      return await this.getAll();
    } catch (err) {
      console.warn('bulkUpdateStatus API failed, updating local state:', err);
      productsCache = productsCache.map(p => ids.includes(p.id) ? { ...p, status } : p);
      persist();
      return [...productsCache];
    }
  },

  async create(dto: CreateProductDto): Promise<Product> {
    try {
      const payload: any = {
        name: dto.name,
        category: dto.category,
        price: dto.price,
        price_old: dto.priceOld || null,
        stock_quantity: dto.stockQuantity,
        stock_main: dto.stockMain || 'Entrepôt Abidjan',
        stock_rest: dto.stockRest || 'Rayon boutique',
        product_type: dto.type || 'Simple',
        has_countdown: dto.hasCountdown || false,
        description: dto.description || '',
        images: dto.images || [],
        fiche_produit: dto.fiche_produit || null
      };
      if (dto.shop_id) {
        payload.shop_id = dto.shop_id;
      }

      const res = await apiClient.post<any>(API_ENDPOINTS.PRODUCTS.BASE, payload);
      const created = normalizeProduct(res.data || res);
      productsCache.unshift(created);
      persist();
      return created;
    } catch (err) {
      console.warn('create product API failed, creating locally:', err);
      const newProduct: Product = {
        id: `prd_${Date.now()}`,
        slug: dto.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + `-${Date.now().toString(36)}`,
        name: dto.name,
        status: 'Actif',
        stockMain: dto.stockMain || `${dto.stockQuantity} en stock`,
        stockRest: dto.stockRest || 'Rayon boutique',
        stockQuantity: dto.stockQuantity,
        price: dto.price,
        priceOld: dto.priceOld,
        sales30d: 0,
        category: dto.category,
        type: dto.type || 'Simple',
        hasCountdown: dto.hasCountdown,
        description: dto.description,
        images: dto.images,
        fiche_produit: dto.fiche_produit
      };
      productsCache.unshift(newProduct);
      persist();
      return newProduct;
    }
  },

  async update(id: string, dto: Partial<CreateProductDto>): Promise<Product> {
    try {
      const payload: any = {};
      if (dto.name !== undefined) payload.name = dto.name;
      if (dto.category !== undefined) payload.category = dto.category;
      if (dto.price !== undefined) payload.price = dto.price;
      if (dto.priceOld !== undefined) payload.price_old = dto.priceOld || null;
      if (dto.stockQuantity !== undefined) payload.stock_quantity = dto.stockQuantity;
      if (dto.stockMain !== undefined) payload.stock_main = dto.stockMain;
      if (dto.stockRest !== undefined) payload.stock_rest = dto.stockRest;
      if (dto.type !== undefined) payload.product_type = dto.type;
      if (dto.hasCountdown !== undefined) payload.has_countdown = dto.hasCountdown;
      if (dto.description !== undefined) payload.description = dto.description;
      if (dto.images !== undefined) payload.images = dto.images;
      if (dto.fiche_produit !== undefined) payload.fiche_produit = dto.fiche_produit;

      const res = await apiClient.put<any>(API_ENDPOINTS.PRODUCTS.DETAIL(id), payload);
      const updated = normalizeProduct(res.data || res);
      productsCache = productsCache.map(p => p.id === id ? updated : p);
      persist();
      return updated;
    } catch (err) {
      console.warn('update product API failed, updating locally:', err);
      productsCache = productsCache.map(p => {
        if (p.id === id) {
          return {
            ...p,
            ...dto,
            stockMain: dto.stockMain || p.stockMain,
            stockQuantity: dto.stockQuantity ?? p.stockQuantity,
            price: dto.price ?? p.price,
            priceOld: dto.priceOld ?? p.priceOld,
            images: dto.images ?? p.images,
            fiche_produit: dto.fiche_produit ?? p.fiche_produit
          };
        }
        return p;
      });
      persist();
      const updated = productsCache.find(p => p.id === id)!;
      return updated;
    }
  },

  async delete(id: string): Promise<void> {
    try {
      await apiClient.delete(API_ENDPOINTS.PRODUCTS.DETAIL(id));
    } catch (err) {
      console.warn('delete product API error:', err);
    }
    productsCache = productsCache.filter(p => p.id !== id);
    persist();
  }
};
