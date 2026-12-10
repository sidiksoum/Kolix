// Utilitaire centralisé de nettoyage des caches de session et données marchandes

const SESSION_CACHE_KEYS = [
  'kolix_products',
  'kolix_orders',
  'kolix_inventory',
  'kolix_wallet',
  'kolix_transactions',
  'kolix_my_stores',
  'kolix_active_shop_id',
  'kolix_whatsapp_campaigns',
  'kolix_whatsapp_audiences',
  'kolix_default_fiche_produit',
];

export const SESSION_CHANGED_EVENT = 'kolix:session-changed';

export function clearShopScopedCaches(): void {
  try {
    [
      'kolix_products',
      'kolix_orders',
      'kolix_inventory',
      'kolix_wallet',
      'kolix_transactions',
      'kolix_whatsapp_campaigns',
      'kolix_whatsapp_audiences',
    ].forEach((key) => localStorage.removeItem(key));
  } catch {
    // Ignore storage errors
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SESSION_CHANGED_EVENT));
  }
}

export function clearMerchantDataCaches(): void {
  try {
    SESSION_CACHE_KEYS.forEach((key) => localStorage.removeItem(key));
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('kolix_store_custom_')) {
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach((k) => localStorage.removeItem(k));
  } catch {
    // Ignore storage quota / private mode errors
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SESSION_CHANGED_EVENT));
  }
}

export function clearAllAuthAndSessionCaches(): void {
  try {
    localStorage.removeItem('kolix_token');
    localStorage.removeItem('kolix_user');
    localStorage.removeItem('kolix_user_profile');
  } catch {}
  clearMerchantDataCaches();
}
