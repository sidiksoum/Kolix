// src/features/admin/KolixAdminPage.tsx
import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, CheckCircle2, Loader2 } from 'lucide-react';
import { AdminSidebar } from './components/AdminSidebar';
import { AdminHeader } from './components/AdminHeader';
import { OverviewSection } from './components/OverviewSection';
import { MerchantsSection } from './components/MerchantsSection';
import { PartnersSection } from './components/PartnersSection';
import { UsersSection } from './components/UsersSection';
import { WithdrawalsSection } from './components/WithdrawalsSection';
import { ActivityLogSection } from './components/ActivityLogSection';
import {
  adminApi,
  type AdminOverviewResponse,
  type AdminPlatformUserItem,
  type CreateAdminUserPayload,
  type OverviewPeriod,
  type PartnerAccessMerchantItem,
} from '../../api/admin.api';
import {
  AdminSection,
  PlanType,
  INITIAL_WITHDRAWALS,
  MerchantAdminItem,
  WithdrawalAdminItem,
  ActivityLogItem,
} from './types';

export const KolixAdminPage: React.FC = () => {
  const navigate = useNavigate();

  const [currentSection, setCurrentSection] = useState<AdminSection>('overview');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterChip, setFilterChip] = useState('all');

  const [overviewPeriod, setOverviewPeriod] = useState<OverviewPeriod>('ensemble');
  const [overviewData, setOverviewData] = useState<AdminOverviewResponse | null>(null);
  const [isOverviewLoading, setIsOverviewLoading] = useState<boolean>(true);

  const [merchants, setMerchants] = useState<MerchantAdminItem[]>([]);
  const [isMerchantsLoading, setIsMerchantsLoading] = useState<boolean>(true);
  const [selectedMerchantId, setSelectedMerchantId] = useState<string | null>(null);

  const [withdrawals, setWithdrawals] = useState<WithdrawalAdminItem[]>(INITIAL_WITHDRAWALS);
  const [partnerMerchants, setPartnerMerchants] = useState<PartnerAccessMerchantItem[]>([]);
  const [isPartnersLoading, setIsPartnersLoading] = useState<boolean>(true);
  const [platformUsers, setPlatformUsers] = useState<AdminPlatformUserItem[]>([]);
  const [isUsersLoading, setIsUsersLoading] = useState<boolean>(true);
  const [logs, setLogs] = useState<ActivityLogItem[]>([]);
  const [isLogsLoading, setIsLogsLoading] = useState<boolean>(true);

  const [toast, setToast] = useState<string | null>(null);

  const handleAuthError = useCallback(
    (err: any) => {
      if (err?.status === 401 || err?.status === 403) {
        localStorage.removeItem('kolix_admin_token');
        localStorage.removeItem('kolix_admin_user');
        navigate('/admin/login');
        return true;
      }
      return false;
    },
    [navigate]
  );

  const fetchOverview = useCallback(
    async (period: OverviewPeriod) => {
      setIsOverviewLoading(true);
      try {
        const data = await adminApi.getOverview(period);
        setOverviewData(data);
      } catch (err: any) {
        if (!handleAuthError(err)) {
          setToast(err?.message || 'Impossible de charger la vue d’ensemble.');
        }
      } finally {
        setIsOverviewLoading(false);
      }
    },
    [handleAuthError]
  );

  const fetchMerchants = useCallback(async () => {
    setIsMerchantsLoading(true);
    try {
      const res = await adminApi.getMerchants();
      setMerchants(res.items || []);
      setSelectedMerchantId((prev) => {
        if (prev && res.items?.some((item) => item.id === prev)) return prev;
        return res.items && res.items.length > 0 ? res.items[0].id : null;
      });
    } catch (err: any) {
      if (!handleAuthError(err)) {
        setToast(err?.message || 'Impossible de charger la liste des marchands.');
      }
    } finally {
      setIsMerchantsLoading(false);
    }
  }, [handleAuthError]);

  const fetchPartnerMerchants = useCallback(async () => {
    setIsPartnersLoading(true);
    try {
      const res = await adminApi.getPartnerMerchants();
      setPartnerMerchants(res.items || []);
    } catch (err: any) {
      if (!handleAuthError(err)) {
        setToast(err?.message || 'Impossible de charger les accès partenaires.');
      }
    } finally {
      setIsPartnersLoading(false);
    }
  }, [handleAuthError]);

  const fetchPlatformUsers = useCallback(async () => {
    setIsUsersLoading(true);
    try {
      const res = await adminApi.getUsers();
      setPlatformUsers(res.items || []);
    } catch (err: any) {
      if (!handleAuthError(err)) {
        setToast(err?.message || 'Impossible de charger les utilisateurs.');
      }
    } finally {
      setIsUsersLoading(false);
    }
  }, [handleAuthError]);

  const fetchLogs = useCallback(async () => {
    setIsLogsLoading(true);
    try {
      const res = await adminApi.getLogs();
      setLogs(res.items || []);
    } catch (err: any) {
      if (!handleAuthError(err)) {
        setToast(err?.message || 'Impossible de charger le journal d’activité.');
      }
    } finally {
      setIsLogsLoading(false);
    }
  }, [handleAuthError]);

  useEffect(() => {
    const token = localStorage.getItem('kolix_admin_token');
    if (!token || token === 'kolix_admin_session_active') {
      localStorage.removeItem('kolix_admin_token');
      navigate('/admin/login');
      return;
    }
    fetchMerchants();
    fetchPartnerMerchants();
    fetchPlatformUsers();
    fetchLogs();
  }, [fetchMerchants, fetchPartnerMerchants, fetchPlatformUsers, fetchLogs, navigate]);

  useEffect(() => {
    const token = localStorage.getItem('kolix_admin_token');
    if (!token || token === 'kolix_admin_session_active') return;
    fetchOverview(overviewPeriod);
  }, [fetchOverview, overviewPeriod]);

  const formatNow = () => {
    const d = new Date();
    const months = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
    const h = String(d.getHours()).padStart(2, '0');
    const m = String(d.getMinutes()).padStart(2, '0');
    return `${d.getDate()} ${months[d.getMonth()]} · ${h}:${m}`;
  };

  const getAdminName = () => {
    try {
      const raw = localStorage.getItem('kolix_admin_user');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.name) return parsed.name;
      }
    } catch {
      // ignore
    }
    return 'Souleymane S.';
  };

  const addLog = (what: string) => {
    const newEntry: ActivityLogItem = {
      when: formatNow(),
      who: getAdminName(),
      what,
    };
    setLogs((prev) => [newEntry, ...prev]);
    setToast(what.charAt(0).toUpperCase() + what.slice(1));
  };

  // Section 1: Overview Actions
  const handleOverviewNavigate = (section: AdminSection, filter?: string) => {
    setCurrentSection(section);
    if (filter) setFilterChip(filter);
    if (section === 'merchants') {
      fetchMerchants();
    }
  };

  // Section 2: Merchants Actions
  const handleChangePlan = async (id: string, plan: PlanType) => {
    const m = merchants.find((x) => x.id === id);
    if (!m) return;
    try {
      await adminApi.updateMerchantPlan(id, plan);
      setMerchants((prev) =>
        prev.map((x) =>
          x.id === id
            ? { ...x, plan, status: x.status === 'Essai' || x.status === 'Impayé' ? 'Actif' : x.status }
            : x
        )
      );
      addLog(`a passé ${m.shop} au plan ${plan}`);
      fetchOverview(overviewPeriod);
    } catch (err: any) {
      if (!handleAuthError(err)) {
        setToast(err?.message || 'Erreur lors du changement de plan.');
      }
    }
  };

  const handleExtendTrial = async (id: string) => {
    const m = merchants.find((x) => x.id === id);
    if (!m) return;
    try {
      await adminApi.extendMerchantTrial(id);
      setMerchants((prev) =>
        prev.map((x) => (x.id === id ? { ...x, status: 'Essai' } : x))
      );
      addLog(`a prolongé l’essai de ${m.shop} de 7 jours`);
      fetchOverview(overviewPeriod);
    } catch (err: any) {
      if (!handleAuthError(err)) {
        setToast(err?.message || 'Erreur lors de la prolongation de l’essai.');
      }
    }
  };

  const handleToggleSuspend = async (id: string) => {
    const m = merchants.find((x) => x.id === id);
    if (!m) return;
    try {
      const res = await adminApi.toggleMerchantSuspend(id);
      const nextStatus = res.merchant_status;
      setMerchants((prev) =>
        prev.map((x) => (x.id === id ? { ...x, status: nextStatus } : x))
      );
      addLog(`${nextStatus === 'Suspendu' ? 'a suspendu' : 'a réactivé'} ${m.shop}`);
      fetchOverview(overviewPeriod);
    } catch (err: any) {
      if (!handleAuthError(err)) {
        setToast(err?.message || 'Erreur lors de la mise à jour du statut.');
      }
    }
  };

  const handleDeleteMerchant = async (id: string) => {
    const m = merchants.find((x) => x.id === id);
    if (!m) return;
    try {
      await adminApi.deleteMerchant(id);
      setMerchants((prev) => prev.filter((x) => x.id !== id));
      setSelectedMerchantId(null);
      addLog(`a supprimé définitivement le compte ${m.shop}`);
      fetchOverview(overviewPeriod);
    } catch (err: any) {
      if (!handleAuthError(err)) {
        setToast(err?.message || 'Erreur lors de la suppression du compte.');
      }
    }
  };

  const handleExportCsv = () => {
    if (merchants.length === 0) {
      setToast('Aucun marchand à exporter.');
      return;
    }
    const headers = [
      'Boutique',
      'Domaine',
      'Propriétaire',
      'Téléphone',
      'Pays',
      'Plan',
      'Statut',
      'Inscription',
      'Commandes (30 j)',
      'Boutiques',
      'Partenaire référent',
    ];
    const escapeCell = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
    const rows = merchants.map((m) =>
      [
        m.shop,
        m.domain,
        m.owner,
        m.phone,
        m.country,
        m.plan,
        m.status,
        m.since,
        m.orders,
        m.shops,
        m.ref,
      ]
        .map(escapeCell)
        .join(';')
    );
    const csvContent = '\uFEFF' + [headers.map(escapeCell).join(';'), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kolix-marchands-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setToast('Export CSV des marchands téléchargé.');
  };

  // Section 3: Partners Access Actions
  const handleGrantPartnerAccess = async (merchantId: string) => {
    const m = partnerMerchants.find((x) => x.id === merchantId);
    try {
      const res = await adminApi.grantPartnerAccess(merchantId);
      setPartnerMerchants((prev) =>
        prev.map((x) =>
          x.id === merchantId
            ? { ...x, partner_access: true, affiliate_code: res.affiliate_code || x.affiliate_code }
            : x
        )
      );
      addLog(`a attribué l’accès Partenaire à ${m?.shop || 'ce marchand'}`);
    } catch (err: any) {
      if (!handleAuthError(err)) {
        setToast(err?.message || 'Erreur lors de l’attribution de l’accès Partenaire.');
      }
    }
  };

  const handleRevokePartnerAccess = async (merchantId: string) => {
    const m = partnerMerchants.find((x) => x.id === merchantId);
    try {
      await adminApi.revokePartnerAccess(merchantId);
      setPartnerMerchants((prev) =>
        prev.map((x) => (x.id === merchantId ? { ...x, partner_access: false } : x))
      );
      addLog(`a révoqué l’accès Partenaire de ${m?.shop || 'ce marchand'}`);
    } catch (err: any) {
      if (!handleAuthError(err)) {
        setToast(err?.message || 'Erreur lors de la révocation de l’accès Partenaire.');
      }
    }
  };

  // Section Users: Platform Users & Superadmins Actions
  const handleCreateUser = async (payload: CreateAdminUserPayload) => {
    try {
      const res = await adminApi.createUser(payload);
      if (res?.user) {
        setPlatformUsers((prev) => [res.user, ...prev]);
        addLog(`a créé le compte ${res.user.role} de ${res.user.full_name}`);
        if (res.user.role === 'Propriétaire') {
          fetchMerchants();
          fetchOverview(overviewPeriod);
        }
      }
    } catch (err: any) {
      handleAuthError(err);
      throw err;
    }
  };

  const handleUpdateUserRole = async (userId: string, role: string) => {
    const target = platformUsers.find((u) => u.id === userId);
    try {
      await adminApi.updateUserRole(userId, role);
      setPlatformUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role } : u)));
      addLog(`a changé le rôle de ${target?.full_name || 'cet utilisateur'} en ${role}`);
    } catch (err: any) {
      if (!handleAuthError(err)) {
        setToast(err?.message || 'Impossible de modifier le rôle.');
      }
    }
  };

  const handleToggleUserStatus = async (userId: string) => {
    const target = platformUsers.find((u) => u.id === userId);
    try {
      const res = await adminApi.toggleUserStatus(userId);
      setPlatformUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, is_active: res.is_active } : u))
      );
      addLog(
        `${res.is_active ? 'a activé' : 'a suspendu'} l’utilisateur ${target?.full_name || ''}`.trim()
      );
      fetchMerchants();
      fetchOverview(overviewPeriod);
    } catch (err: any) {
      if (!handleAuthError(err)) {
        setToast(err?.message || 'Impossible de modifier le statut de cet utilisateur.');
      }
    }
  };

  const handleDeleteUser = async (userId: string) => {
    const target = platformUsers.find((u) => u.id === userId);
    try {
      await adminApi.deleteUser(userId);
      setPlatformUsers((prev) => prev.filter((u) => u.id !== userId));
      addLog(`a supprimé l’utilisateur ${target?.full_name || ''}`.trim());
      fetchMerchants();
      fetchOverview(overviewPeriod);
    } catch (err: any) {
      if (!handleAuthError(err)) {
        setToast(err?.message || 'Impossible de supprimer cet utilisateur.');
      }
    }
  };

  // Section 4: Withdrawals Actions (laissé tel quel pour le moment)
  const handleApproveWithdrawal = (id: string) => {
    const w = withdrawals.find((x) => x.id === id);
    if (!w) return;
    setWithdrawals((prev) =>
      prev.map((x) => (x.id === id ? { ...x, status: 'Payé' } : x))
    );
    addLog(`a validé le retrait de ${w.amount.toLocaleString('fr-FR')} FCFA de ${w.who}`);
  };

  const handleRejectWithdrawal = (id: string) => {
    const w = withdrawals.find((x) => x.id === id);
    if (!w) return;
    setWithdrawals((prev) =>
      prev.map((x) => (x.id === id ? { ...x, status: 'Rejeté' } : x))
    );
    addLog(`a rejeté le retrait de ${w.amount.toLocaleString('fr-FR')} FCFA de ${w.who}`);
  };

  const handleLogout = () => {
    localStorage.removeItem('kolix_admin_token');
    localStorage.removeItem('kolix_admin_user');
    navigate('/admin/login');
  };

  const pendingWithdrawalsCount = withdrawals.filter((w) => w.status === 'En attente').length;
  const unpaidCount = overviewData?.todo?.unpaid_count ?? merchants.filter((m) => m.status === 'Impayé').length;
  const trialEndingCount = overviewData?.todo?.trial_ending_count ?? merchants.filter((m) => m.status === 'Essai').length;
  const suspendedCount = overviewData?.todo?.suspended_count ?? merchants.filter((m) => m.status === 'Suspendu').length;

  return (
    <div className="min-h-screen bg-[#F7F5FE] text-[#16131F] flex flex-col md:flex-row font-sans">
      {/* Sidebar */}
      <AdminSidebar
        currentSection={currentSection}
        onSelectSection={(sec) => {
          setCurrentSection(sec);
          if (sec === 'merchants') {
            setFilterChip('all');
            fetchMerchants();
          } else if (sec === 'overview') {
            fetchOverview(overviewPeriod);
          } else if (sec === 'partners') {
            fetchPartnerMerchants();
          } else if (sec === 'users') {
            fetchPlatformUsers();
          } else if (sec === 'log') {
            fetchLogs();
          }
        }}
        pendingCount={pendingWithdrawalsCount}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        onLogout={handleLogout}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
        />

        <main className="flex-1 p-6 sm:p-8 max-w-7xl w-full mx-auto flex flex-col gap-5">
          {/* Action Toast Banner */}
          {toast && (
            <div
              role="status"
              className="flex items-center gap-3 bg-[#241D5E] text-white rounded-2xl px-5 py-3.5 shadow-lg animate-in fade-in slide-in-from-top-2"
            >
              <CheckCircle2 className="w-5 h-5 text-[#7CE0AE] shrink-0" />
              <span className="flex-1 text-sm font-semibold">{toast}</span>
              <button
                onClick={() => setToast(null)}
                className="text-white/70 hover:text-white font-bold p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Dynamic Section Rendering */}
          {currentSection === 'overview' && (
            isOverviewLoading && !overviewData ? (
              <div className="bg-white rounded-3xl border border-[#ECE8F9] p-12 flex flex-col items-center justify-center gap-3 text-[#5E5A70]">
                <Loader2 className="w-7 h-7 animate-spin text-[#6C4CF1]" />
                <span className="text-sm font-semibold">Chargement de la vue d’ensemble...</span>
              </div>
            ) : (
              <OverviewSection
                onNavigate={handleOverviewNavigate}
                overview={overviewData}
                period={overviewPeriod}
                onPeriodChange={setOverviewPeriod}
                isLoading={isOverviewLoading}
                pendingWithdrawalsCount={pendingWithdrawalsCount}
                unpaidCount={unpaidCount}
                trialEndingCount={trialEndingCount}
                suspendedCount={suspendedCount}
              />
            )
          )}

          {currentSection === 'merchants' && (
            isMerchantsLoading && merchants.length === 0 ? (
              <div className="bg-white rounded-3xl border border-[#ECE8F9] p-12 flex flex-col items-center justify-center gap-3 text-[#5E5A70]">
                <Loader2 className="w-7 h-7 animate-spin text-[#6C4CF1]" />
                <span className="text-sm font-semibold">Chargement des marchands...</span>
              </div>
            ) : (
              <MerchantsSection
                merchants={merchants}
                selectedId={selectedMerchantId}
                onSelectMerchant={setSelectedMerchantId}
                onChangePlan={handleChangePlan}
                onExtendTrial={handleExtendTrial}
                onToggleSuspend={handleToggleSuspend}
                onDeleteMerchant={handleDeleteMerchant}
                onExportCsv={handleExportCsv}
                filterChip={filterChip}
                onFilterChange={setFilterChip}
                searchQuery={searchQuery}
              />
            )
          )}

          {currentSection === 'partners' && (
            <PartnersSection
              partnerMerchants={partnerMerchants}
              onGrantAccess={handleGrantPartnerAccess}
              onRevokeAccess={handleRevokePartnerAccess}
              isLoading={isPartnersLoading}
              globalSearchQuery={searchQuery}
            />
          )}

          {currentSection === 'users' && (
            <UsersSection
              users={platformUsers}
              onCreateUser={handleCreateUser}
              onUpdateRole={handleUpdateUserRole}
              onToggleStatus={handleToggleUserStatus}
              onDeleteUser={handleDeleteUser}
              isLoading={isUsersLoading}
              globalSearchQuery={searchQuery}
            />
          )}

          {currentSection === 'withdraw' && (
            <WithdrawalsSection
              withdrawals={withdrawals}
              onApprove={handleApproveWithdrawal}
              onReject={handleRejectWithdrawal}
            />
          )}

          {currentSection === 'log' && (
            <ActivityLogSection
              logs={logs}
              onRefresh={fetchLogs}
              isLoading={isLogsLoading}
              globalSearchQuery={searchQuery}
            />
          )}
        </main>
      </div>
    </div>
  );
};
