// src/features/admin/components/UsersSection.tsx
import React, { useMemo, useState } from 'react';
import {
  Search,
  X,
  UserPlus,
  Shield,
  Store,
  Users as UsersIcon,
  Ban,
  CheckCircle2,
  Trash2,
  Loader2,
  Eye,
  EyeOff,
  AlertTriangle,
} from 'lucide-react';
import type {
  AdminPlatformUserItem,
  CreateAdminUserPayload,
} from '../../../api/admin.api';

interface UsersSectionProps {
  users: AdminPlatformUserItem[];
  onCreateUser: (payload: CreateAdminUserPayload) => Promise<void>;
  onUpdateRole: (userId: string, role: string) => Promise<void>;
  onToggleStatus: (userId: string) => Promise<void>;
  onDeleteUser: (userId: string) => Promise<void>;
  isLoading?: boolean;
  globalSearchQuery?: string;
}

type UserFilter = 'all' | 'superadmin' | 'owner' | 'staff' | 'suspended';

const ROLE_OPTIONS = [
  'Superadministrateur',
  'Admin',
  'Propriétaire',
  'Gestionnaire de commandes',
  'Livreur',
  'Comptable',
];

const COUNTRY_OPTIONS = [
  'Côte d’Ivoire',
  'Sénégal',
  'Mali',
  'Burkina Faso',
  'Bénin',
  'Togo',
  'Cameroun',
  'Guinée',
  'Niger',
];

function getRoleBadgeClass(role: string): string {
  if (role === 'Superadministrateur' || role === 'Superadmin') {
    return 'bg-[#16131F] text-[#F5C800]';
  }
  if (role === 'Admin') {
    return 'bg-[#241D5E] text-white';
  }
  if (role === 'Propriétaire') {
    return 'bg-[#F4F1FE] text-[#3F25A8]';
  }
  return 'bg-[#F1EFF9] text-[#5E5A70]';
}

export const UsersSection: React.FC<UsersSectionProps> = ({
  users,
  onCreateUser,
  onUpdateRole,
  onToggleStatus,
  onDeleteUser,
  isLoading = false,
  globalSearchQuery = '',
}) => {
  const [searchInput, setSearchInput] = useState('');
  const [filter, setFilter] = useState<UserFilter>('all');
  const [pendingId, setPendingId] = useState<string | null>(null);

  // Create Modal state
  const [createOpen, setCreateOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState<CreateAdminUserPayload>({
    full_name: '',
    email: '',
    phone_dial: '+225',
    phone_number: '',
    password: '',
    country: 'Côte d’Ivoire',
    role: 'Superadministrateur',
    shop_name: '',
  });

  // Delete confirmation modal
  const [userToDelete, setUserToDelete] = useState<AdminPlatformUserItem | null>(null);
  const [confirmText, setConfirmText] = useState('');

  const effectiveQuery = (searchInput || globalSearchQuery).trim().toLowerCase();

  const counts = useMemo(() => {
    const superadmins = users.filter((u) =>
      ['Superadministrateur', 'Superadmin', 'Admin'].includes(u.role)
    ).length;
    const owners = users.filter((u) => u.role === 'Propriétaire').length;
    const staff = users.filter(
      (u) => !['Superadministrateur', 'Superadmin', 'Admin', 'Propriétaire'].includes(u.role)
    ).length;
    const suspended = users.filter((u) => !u.is_active).length;
    return { total: users.length, superadmins, owners, staff, suspended };
  }, [users]);

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      if (
        filter === 'superadmin' &&
        !['Superadministrateur', 'Superadmin', 'Admin'].includes(u.role)
      ) {
        return false;
      }
      if (filter === 'owner' && u.role !== 'Propriétaire') return false;
      if (
        filter === 'staff' &&
        ['Superadministrateur', 'Superadmin', 'Admin', 'Propriétaire'].includes(u.role)
      ) {
        return false;
      }
      if (filter === 'suspended' && u.is_active) return false;

      if (!effectiveQuery) return true;
      const haystack = [
        u.full_name,
        u.email,
        u.phone,
        u.country,
        u.role,
        u.shop_name,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(effectiveQuery);
    });
  }, [users, filter, effectiveQuery]);

  const handleOpenCreate = () => {
    setFormError(null);
    setShowPwd(false);
    setForm({
      full_name: '',
      email: '',
      phone_dial: '+225',
      phone_number: '',
      password: '',
      country: 'Côte d’Ivoire',
      role: 'Superadministrateur',
      shop_name: '',
    });
    setCreateOpen(true);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (form.full_name.trim().length < 2) {
      setFormError('Veuillez renseigner le nom complet.');
      return;
    }
    if (!form.email.trim()) {
      setFormError('Veuillez renseigner une adresse email.');
      return;
    }
    if (!form.phone_number.trim()) {
      setFormError('Veuillez renseigner un numéro de téléphone.');
      return;
    }
    if (form.password.length < 6) {
      setFormError('Le mot de passe doit contenir au moins 6 caractères.');
      return;
    }

    try {
      setIsSubmitting(true);
      await onCreateUser(form);
      setCreateOpen(false);
    } catch (err: any) {
      setFormError(err?.message || 'Erreur lors de la création de l’utilisateur.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRoleChange = async (userId: string, role: string) => {
    try {
      setPendingId(userId);
      await onUpdateRole(userId, role);
    } finally {
      setPendingId(null);
    }
  };

  const handleToggle = async (userId: string) => {
    try {
      setPendingId(userId);
      await onToggleStatus(userId);
    } finally {
      setPendingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete || confirmText !== 'SUPPRIMER') return;
    try {
      setPendingId(userToDelete.id);
      await onDeleteUser(userToDelete.id);
      setUserToDelete(null);
      setConfirmText('');
    } finally {
      setPendingId(null);
    }
  };

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-[#16131F] tracking-tight">Utilisateurs</h1>
          <p className="text-sm text-[#5E5A70] mt-1 font-medium">
            Gérez globalement tous les utilisateurs de la plateforme et créez des comptes Super Admin.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#6C4CF1] hover:bg-[#5638D6] text-white text-sm font-bold shadow-md shadow-[#6C4CF1]/25 transition-all cursor-pointer self-start sm:self-auto"
        >
          <UserPlus className="w-4 h-4" />
          Nouvel utilisateur / Super Admin
        </button>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#EEEAFB] p-4 flex items-center gap-3 shadow-xs">
          <span className="w-10 h-10 rounded-xl bg-[#F4F1FE] text-[#6C4CF1] flex items-center justify-center">
            <UsersIcon className="w-5 h-5" />
          </span>
          <div>
            <div className="text-xl font-black text-[#16131F]">{counts.total}</div>
            <div className="text-xs font-semibold text-[#5E5A70]">Utilisateurs totaux</div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#EEEAFB] p-4 flex items-center gap-3 shadow-xs">
          <span className="w-10 h-10 rounded-xl bg-[#16131F] text-[#F5C800] flex items-center justify-center">
            <Shield className="w-5 h-5" />
          </span>
          <div>
            <div className="text-xl font-black text-[#16131F]">{counts.superadmins}</div>
            <div className="text-xs font-semibold text-[#5E5A70]">Super Admins & Admins</div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#EEEAFB] p-4 flex items-center gap-3 shadow-xs">
          <span className="w-10 h-10 rounded-xl bg-[#EAF7F0] text-[#1E5E3F] flex items-center justify-center">
            <Store className="w-5 h-5" />
          </span>
          <div>
            <div className="text-xl font-black text-[#16131F]">{counts.owners}</div>
            <div className="text-xs font-semibold text-[#5E5A70]">Marchands propriétaires</div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#EEEAFB] p-4 flex items-center gap-3 shadow-xs">
          <span className="w-10 h-10 rounded-xl bg-[#FCE3E0] text-[#8A2414] flex items-center justify-center">
            <Ban className="w-5 h-5" />
          </span>
          <div>
            <div className="text-xl font-black text-[#16131F]">{counts.suspended}</div>
            <div className="text-xs font-semibold text-[#5E5A70]">Comptes suspendus</div>
          </div>
        </div>
      </div>

      {/* Search Bar & Role Filter Chips */}
      <div className="bg-white rounded-[18px] p-4 sm:p-5 shadow-xs border border-[#EEEAFB] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#5E5A70] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Rechercher par nom, email, téléphone, rôle, boutique ou pays..."
            aria-label="Rechercher un utilisateur"
            className="w-full pl-11 pr-10 py-2.5 text-sm font-medium bg-[#FAF9FE] border border-[#E2DCF8] focus:border-[#6C4CF1] focus:bg-white rounded-xl text-[#16131F] outline-none transition-colors"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => setSearchInput('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5E5A70] hover:text-[#16131F] p-1 rounded-lg cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {[
            { id: 'all' as const, label: `Tous (${counts.total})` },
            { id: 'superadmin' as const, label: `Super Admins (${counts.superadmins})` },
            { id: 'owner' as const, label: `Marchands (${counts.owners})` },
            { id: 'staff' as const, label: `Équipes (${counts.staff})` },
            { id: 'suspended' as const, label: `Suspendus (${counts.suspended})` },
          ].map((c) => {
            const active = filter === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setFilter(c.id)}
                className={`text-xs px-3.5 py-2 rounded-full font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#6C4CF1] text-white shadow-xs shadow-[#6C4CF1]/25'
                    : 'bg-[#F4F1FE] text-[#3F25A8] hover:bg-[#E9E3FD]'
                }`}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Users Table */}
      <section className="bg-white rounded-[18px] shadow-sm border border-[#EEEAFB] overflow-hidden">
        {isLoading && users.length === 0 ? (
          <div className="p-12 flex flex-col items-center justify-center gap-3 text-[#5E5A70]">
            <Loader2 className="w-6 h-6 animate-spin text-[#6C4CF1]" />
            <span className="text-sm font-semibold">Chargement des utilisateurs...</span>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center gap-2">
            <UsersIcon className="w-8 h-8 text-[#B9AAFF]" />
            <p className="text-sm font-bold text-[#16131F]">Aucun utilisateur trouvé</p>
            <p className="text-xs text-[#5E5A70]">
              Modifiez votre recherche ou ajoutez un nouvel utilisateur / Super Admin.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm min-w-[880px]">
              <thead>
                <tr className="bg-[#FAF9FE] text-[#5E5A70] text-xs uppercase tracking-wider border-b border-[#F0EDFB]">
                  <th className="py-3.5 px-5 font-bold">Utilisateur</th>
                  <th className="py-3.5 px-3 font-bold">Téléphone & Pays</th>
                  <th className="py-3.5 px-3 font-bold">Rôle</th>
                  <th className="py-3.5 px-3 font-bold">Boutique</th>
                  <th className="py-3.5 px-3 font-bold">Statut</th>
                  <th className="py-3.5 px-3 font-bold">Inscription</th>
                  <th className="py-3.5 px-5 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EDFB]">
                {filteredUsers.map((u) => {
                  const busy = pendingId === u.id;
                  const initials = u.full_name
                    .trim()
                    .split(/\s+/)
                    .map((p) => p[0])
                    .join('')
                    .toUpperCase()
                    .slice(0, 2);

                  return (
                    <tr key={u.id} className="hover:bg-[#FAF9FE]/60 transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <span
                            className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-extrabold shrink-0 ${
                              ['Superadministrateur', 'Superadmin'].includes(u.role)
                                ? 'bg-[#16131F] text-[#F5C800]'
                                : 'bg-[#F4F1FE] text-[#3F25A8]'
                            }`}
                          >
                            {initials || 'U'}
                          </span>
                          <div className="min-w-0">
                            <div className="font-bold text-[#16131F] truncate">{u.full_name}</div>
                            <div className="text-xs text-[#5E5A70] truncate">{u.email}</div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="font-semibold text-[#16131F]">{u.phone}</div>
                        <div className="text-xs text-[#5E5A70]">{u.country}</div>
                      </td>

                      <td className="py-3.5 px-3">
                        <select
                          value={u.role}
                          disabled={busy}
                          onChange={(e) => handleRoleChange(u.id, e.target.value)}
                          aria-label={`Rôle de ${u.full_name}`}
                          className={`text-xs font-bold px-2.5 py-1.5 rounded-lg border-0 outline-none cursor-pointer ${getRoleBadgeClass(
                            u.role
                          )}`}
                        >
                          {ROLE_OPTIONS.map((r) => (
                            <option key={r} value={r} className="bg-white text-[#16131F]">
                              {r}
                            </option>
                          ))}
                          {!ROLE_OPTIONS.includes(u.role) && (
                            <option value={u.role} className="bg-white text-[#16131F]">
                              {u.role}
                            </option>
                          )}
                        </select>
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="font-semibold text-[#16131F]">{u.shop_name}</div>
                        {u.shops_count > 1 && (
                          <div className="text-[11px] text-[#5E5A70]">
                            {u.shops_count} boutiques
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-3">
                        {u.is_active ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-[#E3F4EC] text-[#1E5E3F]">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Actif
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-[#FCE3E0] text-[#8A2414]">
                            <Ban className="w-3.5 h-3.5" />
                            Suspendu
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-3 text-xs font-medium text-[#5E5A70] whitespace-nowrap">
                        {u.since}
                      </td>

                      <td className="py-3.5 px-5 text-right">
                        <div className="inline-flex items-center gap-2 justify-end">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleToggle(u.id)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer disabled:opacity-50 ${
                              u.is_active
                                ? 'bg-[#FFF0D6] hover:bg-[#FFE5B8] text-[#6B4100]'
                                : 'bg-[#E3F4EC] hover:bg-[#CDECD9] text-[#1E5E3F]'
                            }`}
                          >
                            {u.is_active ? 'Suspendre' : 'Activer'}
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => {
                              setConfirmText('');
                              setUserToDelete(u);
                            }}
                            title="Supprimer l’utilisateur"
                            className="p-2 rounded-xl text-[#A3202F] hover:bg-red-50 transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Modal Création Utilisateur / Super Admin */}
      {createOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-lg w-full shadow-2xl flex flex-col gap-5 animate-in zoom-in-95 duration-150 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-2xl bg-[#F4F1FE] text-[#6C4CF1] flex items-center justify-center">
                  <UserPlus className="w-5 h-5" />
                </span>
                <div>
                  <h2 className="text-lg font-extrabold text-[#16131F]">
                    Nouvel utilisateur
                  </h2>
                  <p className="text-xs text-[#5E5A70]">
                    Créez un compte Super Admin, Administrateur ou Marchand.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="p-2 rounded-xl text-[#5E5A70] hover:bg-[#F4F1FE] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-bold text-[#A3202F]">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateSubmit} className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5 text-xs font-bold text-[#5E5A70]">
                Rôle attribué
                <select
                  value={form.role}
                  onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                  className="w-full text-sm font-bold border border-[#E2DCF8] focus:border-[#6C4CF1] rounded-xl px-3.5 py-2.5 bg-white text-[#16131F] outline-none"
                >
                  {ROLE_OPTIONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1.5 text-xs font-bold text-[#5E5A70]">
                Nom complet
                <input
                  type="text"
                  required
                  value={form.full_name}
                  onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))}
                  placeholder="Ex. Aminata Koné"
                  className="w-full text-sm font-semibold border border-[#E2DCF8] focus:border-[#6C4CF1] rounded-xl px-3.5 py-2.5 text-[#16131F] outline-none"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1.5 text-xs font-bold text-[#5E5A70]">
                  Adresse email
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                    placeholder="admin@kolix.ci"
                    className="w-full text-sm font-semibold border border-[#E2DCF8] focus:border-[#6C4CF1] rounded-xl px-3.5 py-2.5 text-[#16131F] outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1.5 text-xs font-bold text-[#5E5A70]">
                  Pays
                  <select
                    value={form.country}
                    onChange={(e) => setForm((f) => ({ ...f, country: e.target.value }))}
                    className="w-full text-sm font-semibold border border-[#E2DCF8] focus:border-[#6C4CF1] rounded-xl px-3.5 py-2.5 bg-white text-[#16131F] outline-none"
                  >
                    {COUNTRY_OPTIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <label className="flex flex-col gap-1.5 text-xs font-bold text-[#5E5A70]">
                  Indicatif
                  <input
                    type="text"
                    value={form.phone_dial}
                    onChange={(e) => setForm((f) => ({ ...f, phone_dial: e.target.value }))}
                    placeholder="+225"
                    className="w-full text-sm font-semibold border border-[#E2DCF8] focus:border-[#6C4CF1] rounded-xl px-3.5 py-2.5 text-[#16131F] outline-none"
                  />
                </label>

                <label className="col-span-2 flex flex-col gap-1.5 text-xs font-bold text-[#5E5A70]">
                  Téléphone
                  <input
                    type="tel"
                    required
                    value={form.phone_number}
                    onChange={(e) => setForm((f) => ({ ...f, phone_number: e.target.value }))}
                    placeholder="0700000001"
                    className="w-full text-sm font-semibold border border-[#E2DCF8] focus:border-[#6C4CF1] rounded-xl px-3.5 py-2.5 text-[#16131F] outline-none"
                  />
                </label>
              </div>

              {form.role === 'Propriétaire' && (
                <label className="flex flex-col gap-1.5 text-xs font-bold text-[#5E5A70]">
                  Nom de la boutique initiale (optionnel)
                  <input
                    type="text"
                    value={form.shop_name || ''}
                    onChange={(e) => setForm((f) => ({ ...f, shop_name: e.target.value }))}
                    placeholder="Ex. Boutique Abidjan"
                    className="w-full text-sm font-semibold border border-[#E2DCF8] focus:border-[#6C4CF1] rounded-xl px-3.5 py-2.5 text-[#16131F] outline-none"
                  />
                </label>
              )}

              <label className="flex flex-col gap-1.5 text-xs font-bold text-[#5E5A70]">
                Mot de passe initial
                <div className="relative">
                  <input
                    type={showPwd ? 'text' : 'password'}
                    required
                    value={form.password}
                    onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                    placeholder="Minimum 6 caractères"
                    className="w-full text-sm font-semibold border border-[#E2DCF8] focus:border-[#6C4CF1] rounded-xl px-3.5 py-2.5 pr-10 text-[#16131F] outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5E5A70] cursor-pointer"
                  >
                    {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </label>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="py-3 px-4 bg-[#F4F1FE] hover:bg-[#E9E3FD] text-[#3F25A8] rounded-xl text-sm font-bold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="py-3 px-4 bg-[#6C4CF1] hover:bg-[#5638D6] text-white rounded-xl text-sm font-bold shadow-md shadow-[#6C4CF1]/25 cursor-pointer disabled:opacity-60 inline-flex items-center justify-center gap-2"
                >
                  {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  Créer le compte
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Suppression Utilisateur */}
      {userToDelete && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-md w-full shadow-2xl flex flex-col gap-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 text-red-600">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h2 className="text-lg font-bold text-[#16131F]">
                Supprimer {userToDelete.full_name} ?
              </h2>
            </div>

            <p className="text-sm text-[#3A3647] leading-relaxed">
              Ce compte ({userToDelete.email}) et ses boutiques éventuelles seront désactivés
              définitivement. Tapez <strong>SUPPRIMER</strong> pour confirmer.
            </p>

            <input
              type="text"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="Tapez SUPPRIMER"
              className="w-full text-base font-bold border-2 border-[#E2DCF8] focus:border-red-500 rounded-xl px-4 py-3 text-[#16131F] outline-none tracking-widest text-center"
            />

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setUserToDelete(null)}
                className="py-3 px-4 bg-[#F4F1FE] hover:bg-[#E9E3FD] text-[#3F25A8] rounded-xl text-sm font-bold cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                disabled={confirmText !== 'SUPPRIMER'}
                onClick={handleConfirmDelete}
                className={`py-3 px-4 rounded-xl text-sm font-bold transition-all ${
                  confirmText === 'SUPPRIMER'
                    ? 'bg-[#A3202F] hover:bg-[#8A1A26] text-white cursor-pointer'
                    : 'bg-[#F2C4C9] text-white cursor-not-allowed'
                }`}
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
