// src/features/admin/components/PartnersSection.tsx
import React, { useMemo, useState } from 'react';
import { Search, X, ShieldCheck, Lock, CheckCircle2, Ban, Loader2 } from 'lucide-react';
import type { PartnerAccessMerchantItem } from '../../../api/admin.api';

interface PartnersSectionProps {
  partnerMerchants: PartnerAccessMerchantItem[];
  onGrantAccess: (merchantId: string) => Promise<void>;
  onRevokeAccess: (merchantId: string) => Promise<void>;
  isLoading?: boolean;
  globalSearchQuery?: string;
}

type PartnerAccessFilter = 'all' | 'granted' | 'locked';

const PLAN_COLORS: Record<string, string> = {
  Start: 'bg-[#F4F1FE] text-[#3F25A8]',
  Grow: 'bg-[#EFEAFF] text-[#5638D6]',
  Pro: 'bg-[#241D5E] text-white',
  Empire: 'bg-[#16131F] text-[#F5C800]',
};

export const PartnersSection: React.FC<PartnersSectionProps> = ({
  partnerMerchants,
  onGrantAccess,
  onRevokeAccess,
  isLoading = false,
  globalSearchQuery = '',
}) => {
  const [searchInput, setSearchInput] = useState('');
  const [accessFilter, setAccessFilter] = useState<PartnerAccessFilter>('all');
  const [pendingId, setPendingId] = useState<string | null>(null);

  const effectiveQuery = (searchInput || globalSearchQuery).trim().toLowerCase();

  const grantedCount = useMemo(
    () => partnerMerchants.filter((m) => m.partner_access).length,
    [partnerMerchants]
  );

  const filteredMerchants = useMemo(() => {
    return partnerMerchants.filter((m) => {
      if (accessFilter === 'granted' && !m.partner_access) return false;
      if (accessFilter === 'locked' && m.partner_access) return false;

      if (!effectiveQuery) return true;
      const haystack = [
        m.shop,
        m.domain,
        m.owner,
        m.email,
        m.phone,
        m.country,
        m.affiliate_code || '',
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(effectiveQuery);
    });
  }, [partnerMerchants, accessFilter, effectiveQuery]);

  const handleToggleAccess = async (m: PartnerAccessMerchantItem) => {
    try {
      setPendingId(m.id);
      if (m.partner_access) {
        await onRevokeAccess(m.id);
      } else {
        await onGrantAccess(m.id);
      }
    } finally {
      setPendingId(null);
    }
  };

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-[#16131F] tracking-tight">Partenaires</h1>
          <p className="text-sm text-[#5E5A70] mt-1 font-medium">
            Attribuez ou révoquez l’accès au menu Partenaire dans le dashboard des marchands.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-[#E3F4EC] text-[#1E5E3F] text-xs font-extrabold">
            <ShieldCheck className="w-4 h-4" />
            {grantedCount} accès attribué{grantedCount > 1 ? 's' : ''}
          </span>
          <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-white border border-[#E2DCF8] text-[#5E5A70] text-xs font-bold">
            {partnerMerchants.length} marchands
          </span>
        </div>
      </div>

      {/* Barre de recherche dédiée en haut + filtres d'accès */}
      <div className="bg-white rounded-[18px] p-4 sm:p-5 shadow-xs border border-[#EEEAFB] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#5E5A70] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Rechercher un marchand (boutique, propriétaire, email, téléphone, pays)..."
            aria-label="Rechercher un marchand dans Partenaires"
            className="w-full pl-11 pr-10 py-2.5 text-sm font-medium bg-[#FAF9FE] border border-[#E2DCF8] focus:border-[#6C4CF1] focus:bg-white rounded-xl text-[#16131F] outline-none transition-colors"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => setSearchInput('')}
              aria-label="Effacer la recherche"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5E5A70] hover:text-[#16131F] p-1 rounded-lg cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {[
            { id: 'all' as const, label: `Tous (${partnerMerchants.length})` },
            { id: 'granted' as const, label: `Accès attribué (${grantedCount})` },
            {
              id: 'locked' as const,
              label: `Sans accès (${Math.max(0, partnerMerchants.length - grantedCount)})`,
            },
          ].map((chip) => {
            const active = accessFilter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => setAccessFilter(chip.id)}
                className={`text-xs px-3.5 py-2 rounded-full font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#6C4CF1] text-white shadow-xs shadow-[#6C4CF1]/25'
                    : 'bg-[#F4F1FE] text-[#3F25A8] hover:bg-[#E9E3FD]'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tableau des marchands */}
      <section className="bg-white rounded-[18px] shadow-sm border border-[#EEEAFB] overflow-hidden">
        {isLoading && partnerMerchants.length === 0 ? (
          <div className="p-12 flex flex-col items-center justify-center gap-3 text-[#5E5A70]">
            <Loader2 className="w-6 h-6 animate-spin text-[#6C4CF1]" />
            <span className="text-sm font-semibold">Chargement des marchands...</span>
          </div>
        ) : filteredMerchants.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center gap-2">
            <Search className="w-8 h-8 text-[#B9AAFF]" />
            <p className="text-sm font-bold text-[#16131F]">Aucun marchand trouvé</p>
            <p className="text-xs text-[#5E5A70]">
              Essayez un autre nom de boutique, propriétaire ou modifiez le filtre d’accès.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm min-w-[780px]">
              <thead>
                <tr className="bg-[#FAF9FE] text-[#5E5A70] text-xs uppercase tracking-wider border-b border-[#F0EDFB]">
                  <th className="py-3.5 px-5 font-bold">Boutique</th>
                  <th className="py-3.5 px-3 font-bold">Propriétaire</th>
                  <th className="py-3.5 px-3 font-bold">Pays</th>
                  <th className="py-3.5 px-3 font-bold">Plan</th>
                  <th className="py-3.5 px-3 font-bold">Accès Partenaire</th>
                  <th className="py-3.5 px-3 font-bold text-right">Filleuls / Gains</th>
                  <th className="py-3.5 px-5 font-bold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EDFB]">
                {filteredMerchants.map((m) => {
                  const isUpdating = pendingId === m.id;
                  return (
                    <tr key={m.id} className="hover:bg-[#FAF9FE]/60 transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="font-bold text-[#16131F]">{m.shop}</div>
                        <div className="text-xs text-[#5E5A70] font-medium">{m.domain}</div>
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="font-semibold text-[#16131F]">{m.owner}</div>
                        <div className="text-xs text-[#5E5A70]">
                          {m.phone !== '—' ? m.phone : m.email}
                        </div>
                      </td>

                      <td className="py-3.5 px-3 text-xs font-medium text-[#3A3647]">
                        {m.country}
                      </td>

                      <td className="py-3.5 px-3">
                        <span
                          className={`text-xs font-bold px-2.5 py-1 rounded-lg ${
                            PLAN_COLORS[m.plan] || 'bg-[#F4F1FE] text-[#3F25A8]'
                          }`}
                        >
                          {m.plan}
                        </span>
                      </td>

                      <td className="py-3.5 px-3">
                        {m.partner_access ? (
                          <div className="flex flex-col items-start gap-1">
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full bg-[#E3F4EC] text-[#1E5E3F]">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Accès attribué
                            </span>
                            {m.affiliate_code && (
                              <span className="text-[11px] font-bold text-[#3F25A8] pl-1">
                                Code : {m.affiliate_code}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full bg-[#F1EFF9] text-[#5E5A70]">
                            <Lock className="w-3.5 h-3.5" />
                            Sans accès (Grisé)
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-3 text-right">
                        <div className="font-bold text-[#16131F]">
                          {m.referrals_count} filleul{m.referrals_count > 1 ? 's' : ''}
                        </div>
                        <div className="text-xs text-[#5E5A70] font-semibold whitespace-nowrap">
                          {Math.round(m.total_earned).toLocaleString('fr-FR')} FCFA
                        </div>
                      </td>

                      <td className="py-3.5 px-5 text-right">
                        {m.partner_access ? (
                          <button
                            type="button"
                            disabled={isUpdating}
                            onClick={() => handleToggleAccess(m)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#FCE3E0] hover:bg-[#F9CECA] text-[#8A2414] transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
                          >
                            {isUpdating ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Ban className="w-3.5 h-3.5" />
                            )}
                            Révoquer l’accès
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={isUpdating}
                            onClick={() => handleToggleAccess(m)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#6C4CF1] hover:bg-[#5638D6] text-white shadow-xs shadow-[#6C4CF1]/20 transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
                          >
                            {isUpdating ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <ShieldCheck className="w-3.5 h-3.5" />
                            )}
                            Attribuer l’accès
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
