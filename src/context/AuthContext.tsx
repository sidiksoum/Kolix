import React, { createContext, useContext, useState, useEffect } from 'react';
import { MerchantUser } from '../types/common';
import { INITIAL_USER } from '../api/mockData';
import { authApi, AuthTokens, RegisterStep1Dto } from '../api/auth.api';
import { apiClient } from '../api/client';
import { clearAllAuthAndSessionCaches } from '../utils/sessionCleanup';
import { toast } from 'sonner';

interface AuthContextType {
  user: MerchantUser;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (identifier: string, password: string) => Promise<AuthTokens>;
  registerStep1: (data: RegisterStep1Dto) => Promise<{ user_id: string; email?: string; phone: string; message: string; otp_debug?: string }>;
  verifyOtp: (identifier: string, otp_code: string) => Promise<AuthTokens>;
  logout: () => void;
  switchShop: (
    shopName: string,
    domain: string,
    shopId?: string,
    plan?: MerchantUser['currentShop']['plan']
  ) => void;
  updatePlan: (plan: MerchantUser['currentShop']['plan']) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<MerchantUser>(() => {
    try {
      const saved = localStorage.getItem('kolix_user_profile');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && !parsed.currentShop?.id?.includes('shp_abidjan')) {
          return parsed;
        }
      }
    } catch {}
    return INITIAL_USER;
  });

  const [token, setTokenState] = useState<string | null>(() => localStorage.getItem('kolix_token'));
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Sync token and load user profile on startup
  useEffect(() => {
    const initAuth = async () => {
      const savedToken = localStorage.getItem('kolix_token');
      if (savedToken) {
        apiClient.setToken(savedToken);
        setTokenState(savedToken);
        try {
          const me = await authApi.getMe();
          if (me) {
            setUser(prev => {
              const resolvedName = me.full_name || prev.name || 'Marchand Kolix';
              const initials = resolvedName.trim().split(/\s+/).map((n: string) => n[0]).join('').toUpperCase().slice(0, 2) || 'MK';
              const shopId = me.shop_id || prev?.currentShop?.id || 'shop-1';
              const shopName = me.shop_name || prev?.currentShop?.name || 'Ma Boutique';
              const shopDomain = me.shop_domain || prev?.currentShop?.domain || 'maboutique.kolix.shop';

              const updatedUser: MerchantUser = {
                ...prev,
                id: me.id || prev.id,
                name: resolvedName,
                email: me.email || prev.email,
                phone: me.phone_number || me.phone || prev.phone || '',
                role: (me.role as any) || prev.role || 'Propriétaire',
                permissions: (me as any).permissions || prev.permissions || ((me.role as any) === 'Propriétaire' ? ['*'] : []),
                initials,
                currentShop: {
                  id: shopId,
                  name: shopName,
                  domain: shopDomain,
                  plan: (me as any).shop_plan || prev?.currentShop?.plan || 'Kolix Grow',
                  ordersCount: prev?.currentShop?.ordersCount ?? 0,
                  maxOrders: prev?.currentShop?.maxOrders || 1500
                }
              };
              try {
                localStorage.setItem('kolix_user_profile', JSON.stringify(updatedUser));
              } catch {}
              return updatedUser;
            });
          }
        } catch {
          // Token expired or server unreachable, keep local state
        }
      }
      setIsLoading(false);
    };

    initAuth();

    // Synchronisation inter-onglets si un autre onglet se connecte, s'inscrit ou se déconnecte
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'kolix_token') {
        const nextToken = e.newValue;
        apiClient.setToken(nextToken);
        setTokenState(nextToken);
        if (!nextToken) {
          setUser(INITIAL_USER);
        } else {
          initAuth();
        }
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const login = async (identifier: string, password: string): Promise<AuthTokens> => {
    try {
      const tokens = await authApi.login({ identifier, password });
      setTokenState(tokens.access_token);

      const resolvedName = tokens.name || 'Marchand Kolix';
      const initials = resolvedName.trim().split(/\s+/).map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'MK';

      const updatedUser: MerchantUser = {
        id: tokens.user_id,
        name: resolvedName,
        initials,
        email: tokens.email,
        phone: (tokens as any).phone || (tokens as any).phone_number || '',
        role: (tokens.role as any) || 'Propriétaire',
        permissions: tokens.permissions || (tokens.role === 'Propriétaire' ? ['*'] : []),
        currentShop: {
          id: tokens.shop_id || '',
          name: tokens.shop_domain ? tokens.shop_domain.split('.')[0] : 'Ma Boutique',
          domain: tokens.shop_domain || 'maboutique.kolix.shop',
          plan: 'Kolix Grow',
          ordersCount: 0,
          maxOrders: 1500
        }
      };

      setUser(updatedUser);
      localStorage.setItem('kolix_user_profile', JSON.stringify(updatedUser));
      if (tokens.shop_id) {
        localStorage.setItem('kolix_active_shop_id', tokens.shop_id);
      } else {
        localStorage.removeItem('kolix_active_shop_id');
      }
      return tokens;
    } catch (err: any) {
      throw err;
    }
  };

  const registerStep1 = async (data: RegisterStep1Dto) => {
    return await authApi.registerStep1(data);
  };

  const verifyOtp = async (identifier: string, otp_code: string): Promise<AuthTokens> => {
    const isEmail = identifier.includes('@');
    const tokens = await authApi.verifyOtp({
      phone: isEmail ? undefined : identifier,
      email: isEmail ? identifier : undefined,
      identifier: identifier,
      otp_code
    });
    setTokenState(tokens.access_token);

    const resolvedName = tokens.name || 'Marchand Kolix';
    const initials = resolvedName.trim().split(/\s+/).map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'MK';

    const updatedUser: MerchantUser = {
      id: tokens.user_id,
      name: resolvedName,
      initials,
      email: tokens.email,
      role: (tokens.role as any) || 'Propriétaire',
      permissions: tokens.permissions || ['*'],
      currentShop: {
        id: tokens.shop_id || '',
        name: tokens.shop_domain ? tokens.shop_domain.split('.')[0] : 'Ma Boutique',
        domain: tokens.shop_domain || 'maboutique.kolix.shop',
        plan: 'Kolix Grow',
        ordersCount: 0,
        maxOrders: 1500
      }
    };

    setUser(updatedUser);
    localStorage.setItem('kolix_user_profile', JSON.stringify(updatedUser));
    if (tokens.shop_id) {
      localStorage.setItem('kolix_active_shop_id', tokens.shop_id);
    } else {
      localStorage.removeItem('kolix_active_shop_id');
    }
    return tokens;
  };

  const logout = () => {
    authApi.logout();
    clearAllAuthAndSessionCaches();
    setTokenState(null);
    setUser(INITIAL_USER);
    toast.info('Vous êtes déconnecté.');
  };

  const switchShop = (
    shopName: string,
    domain: string,
    shopId?: string,
    plan?: MerchantUser['currentShop']['plan']
  ) => {
    setUser(prev => {
      const next = {
        ...prev,
        currentShop: {
          ...prev.currentShop,
          ...(shopId ? { id: shopId } : {}),
          name: shopName,
          domain,
          ...(plan ? { plan } : {}),
        }
      };
      localStorage.setItem('kolix_user_profile', JSON.stringify(next));
      return next;
    });
  };

  const updatePlan = (plan: MerchantUser['currentShop']['plan']) => {
    setUser(prev => {
      const next = {
        ...prev,
        currentShop: {
          ...prev.currentShop,
          plan
        }
      };
      localStorage.setItem('kolix_user_profile', JSON.stringify(next));
      return next;
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token,
        isLoading,
        login,
        registerStep1,
        verifyOtp,
        logout,
        switchShop,
        updatePlan
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
