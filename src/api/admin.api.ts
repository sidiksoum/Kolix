import { apiClient } from './client';
import type { ActivityLogItem, MerchantAdminItem, PlanType } from '../features/admin/types';

export type OverviewPeriod = 'jour' | 'semaine' | 'mois' | 'ensemble';

export interface OverviewChartPoint {
  label: string;
  count: number;
}

export interface OverviewPlanBreakdownItem {
  name: string;
  plan_key: PlanType;
  count: number;
  mrr: number;
}

export interface AdminOverviewResponse {
  period: OverviewPeriod;
  period_label: string;
  mrr: number;
  mrr_delta_pct: number | null;
  total_merchants: number;
  all_merchants_count: number;
  paid_count: number;
  trial_count: number;
  signups_count: number;
  signups_title: string;
  conversion_rate: number;
  chart_title: string;
  chart_series: OverviewChartPoint[];
  plans_breakdown: OverviewPlanBreakdownItem[];
  todo: {
    unpaid_count: number;
    trial_ending_count: number;
    suspended_count: number;
  };
}

export interface AdminMerchantsResponse {
  items: MerchantAdminItem[];
  total: number;
}

export interface PartnerAccessMerchantItem {
  id: string;
  shop: string;
  domain: string;
  owner: string;
  email: string;
  phone: string;
  country: string;
  plan: PlanType;
  status: string;
  partner_access: boolean;
  affiliate_code: string | null;
  referrals_count: number;
  total_earned: number;
}

export interface AdminPartnersResponse {
  items: PartnerAccessMerchantItem[];
  total: number;
  granted_count: number;
}

export interface AdminPlatformUserItem {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  country: string;
  role: string;
  is_active: boolean;
  is_verified: boolean;
  shops_count: number;
  shop_name: string;
  since: string;
}

export interface AdminUsersResponse {
  items: AdminPlatformUserItem[];
  summary: {
    total: number;
    superadmins_count: number;
    owners_count: number;
    active_count: number;
    suspended_count: number;
  };
}

export interface CreateAdminUserPayload {
  full_name: string;
  email: string;
  phone_dial: string;
  phone_number: string;
  password: string;
  country: string;
  role: string;
  shop_name?: string;
}

export interface AdminActivityLogsResponse {
  items: ActivityLogItem[];
  total: number;
}

export interface AdminLoginResponse {
  access_token: string;
  token_type: string;
  admin: {
    email: string;
    name: string;
    role: string;
  };
}

function getAdminAuthHeaders(): Record<string, string> {
  const token = localStorage.getItem('kolix_admin_token') || '';
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export const adminApi = {
  login: async (email: string, password: string): Promise<AdminLoginResponse> => {
    const res = await apiClient.post<AdminLoginResponse>(
      '/api/v1/admin/login',
      { email, password },
      { skipAuth: true }
    );
    if (res.access_token) {
      localStorage.setItem('kolix_admin_token', res.access_token);
      localStorage.setItem('kolix_admin_user', JSON.stringify(res.admin));
    }
    return res;
  },

  getOverview: async (period: OverviewPeriod = 'ensemble'): Promise<AdminOverviewResponse> => {
    return apiClient.get<AdminOverviewResponse>(
      '/api/v1/admin/overview',
      { period },
      {
        skipAuth: true,
        headers: getAdminAuthHeaders(),
      }
    );
  },

  getMerchants: async (): Promise<AdminMerchantsResponse> => {
    return apiClient.get<AdminMerchantsResponse>('/api/v1/admin/merchants', undefined, {
      skipAuth: true,
      headers: getAdminAuthHeaders(),
    });
  },

  updateMerchantPlan: async (merchantId: string, plan: PlanType): Promise<{ status: string; plan: PlanType }> => {
    return apiClient.request<{ status: string; plan: PlanType }>(
      `/api/v1/admin/merchants/${merchantId}/plan`,
      {
        method: 'PATCH',
        body: JSON.stringify({ plan }),
        skipAuth: true,
        headers: getAdminAuthHeaders(),
      }
    );
  },

  extendMerchantTrial: async (merchantId: string): Promise<{ status: string; trial_until: string }> => {
    return apiClient.post<{ status: string; trial_until: string }>(
      `/api/v1/admin/merchants/${merchantId}/extend-trial`,
      {},
      {
        skipAuth: true,
        headers: getAdminAuthHeaders(),
      }
    );
  },

  toggleMerchantSuspend: async (merchantId: string): Promise<{ status: string; merchant_status: 'Actif' | 'Suspendu' }> => {
    return apiClient.request<{ status: string; merchant_status: 'Actif' | 'Suspendu' }>(
      `/api/v1/admin/merchants/${merchantId}/suspend`,
      {
        method: 'PATCH',
        skipAuth: true,
        headers: getAdminAuthHeaders(),
      }
    );
  },

  deleteMerchant: async (merchantId: string): Promise<{ status: string; deleted: boolean }> => {
    return apiClient.request<{ status: string; deleted: boolean }>(
      `/api/v1/admin/merchants/${merchantId}`,
      {
        method: 'DELETE',
        skipAuth: true,
        headers: getAdminAuthHeaders(),
      }
    );
  },

  getPartnerMerchants: async (): Promise<AdminPartnersResponse> => {
    return apiClient.get<AdminPartnersResponse>('/api/v1/admin/partners', undefined, {
      skipAuth: true,
      headers: getAdminAuthHeaders(),
    });
  },

  grantPartnerAccess: async (
    merchantId: string
  ): Promise<{ status: string; partner_access: boolean; affiliate_code: string }> => {
    return apiClient.post<{ status: string; partner_access: boolean; affiliate_code: string }>(
      `/api/v1/admin/partners/${merchantId}/grant`,
      {},
      {
        skipAuth: true,
        headers: getAdminAuthHeaders(),
      }
    );
  },

  revokePartnerAccess: async (
    merchantId: string
  ): Promise<{ status: string; partner_access: boolean }> => {
    return apiClient.post<{ status: string; partner_access: boolean }>(
      `/api/v1/admin/partners/${merchantId}/revoke`,
      {},
      {
        skipAuth: true,
        headers: getAdminAuthHeaders(),
      }
    );
  },

  getUsers: async (): Promise<AdminUsersResponse> => {
    return apiClient.get<AdminUsersResponse>('/api/v1/admin/users', undefined, {
      skipAuth: true,
      headers: getAdminAuthHeaders(),
    });
  },

  createUser: async (
    payload: CreateAdminUserPayload
  ): Promise<{ status: string; user: AdminPlatformUserItem }> => {
    return apiClient.post<{ status: string; user: AdminPlatformUserItem }>(
      '/api/v1/admin/users',
      payload,
      {
        skipAuth: true,
        headers: getAdminAuthHeaders(),
      }
    );
  },

  updateUserRole: async (userId: string, role: string): Promise<{ status: string; role: string }> => {
    return apiClient.request<{ status: string; role: string }>(
      `/api/v1/admin/users/${userId}/role`,
      {
        method: 'PATCH',
        body: JSON.stringify({ role }),
        skipAuth: true,
        headers: getAdminAuthHeaders(),
      }
    );
  },

  toggleUserStatus: async (
    userId: string
  ): Promise<{ status: string; is_active: boolean }> => {
    return apiClient.request<{ status: string; is_active: boolean }>(
      `/api/v1/admin/users/${userId}/status`,
      {
        method: 'PATCH',
        skipAuth: true,
        headers: getAdminAuthHeaders(),
      }
    );
  },

  deleteUser: async (userId: string): Promise<{ status: string; deleted: boolean }> => {
    return apiClient.request<{ status: string; deleted: boolean }>(
      `/api/v1/admin/users/${userId}`,
      {
        method: 'DELETE',
        skipAuth: true,
        headers: getAdminAuthHeaders(),
      }
    );
  },

  getLogs: async (): Promise<AdminActivityLogsResponse> => {
    return apiClient.get<AdminActivityLogsResponse>('/api/v1/admin/logs', undefined, {
      skipAuth: true,
      headers: getAdminAuthHeaders(),
    });
  },
};
