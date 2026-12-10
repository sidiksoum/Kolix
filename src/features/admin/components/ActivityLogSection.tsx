// src/features/admin/components/ActivityLogSection.tsx
import React, { useMemo, useState } from 'react';
import { RefreshCw, Search, X, Loader2 } from 'lucide-react';
import { ActivityLogItem } from '../types';

interface ActivityLogSectionProps {
  logs: ActivityLogItem[];
  onRefresh?: () => void;
  isLoading?: boolean;
  globalSearchQuery?: string;
}

type LogFilter = 'all' | 'admin' | 'system';

const CATEGORY_BADGES: Record<string, { label: string; cls: string }> = {
  auth: { label: 'Connexion', cls: 'bg-[#F4F1FE] text-[#3F25A8]' },
  merchants: { label: 'Marchands', cls: 'bg-[#FFF0D6] text-[#6B4100]' },
  partners: { label: 'Partenaires', cls: 'bg-[#E3F4EC] text-[#1E5E3F]' },
  users: { label: 'Utilisateurs', cls: 'bg-[#241D5E] text-white' },
  system: { label: 'Système', cls: 'bg-[#F1EFF9] text-[#5E5A70]' },
  admin: { label: 'Admin', cls: 'bg-[#EFEAFF] text-[#5638D6]' },
};

export const ActivityLogSection: React.FC<ActivityLogSectionProps> = ({
  logs,
  onRefresh,
  isLoading = false,
  globalSearchQuery = '',
}) => {
  const [filter, setFilter] = useState<LogFilter>('all');
  const [searchInput, setSearchInput] = useState('');

  const effectiveQuery = (searchInput || globalSearchQuery).trim().toLowerCase();

  const filteredLogs = useMemo(() => {
    return logs.filter((item) => {
      const cat = item.category || 'admin';
      if (filter === 'admin' && cat === 'system') return false;
      if (filter === 'system' && cat !== 'system') return false;

      if (!effectiveQuery) return true;
      return `${item.when} ${item.who} ${item.what}`.toLowerCase().includes(effectiveQuery);
    });
  }, [logs, filter, effectiveQuery]);

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-[#16131F] tracking-tight">Journal d’activité</h1>
          <p className="text-sm text-[#5E5A70] mt-1 font-medium">
            Historique temps réel des actions administrateurs et événements système de la plateforme.
          </p>
        </div>

        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            disabled={isLoading}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-[#E2DCF8] hover:border-[#6C4CF1] text-[#16131F] rounded-2xl text-xs font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-60 self-start sm:self-auto"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#6C4CF1] ${isLoading ? 'animate-spin' : ''}`} />
            Actualiser
          </button>
        )}
      </div>

      {/* Search & Filter */}
      <div className="bg-white rounded-[18px] p-4 sm:p-5 shadow-xs border border-[#EEEAFB] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#5E5A70] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Filtrer le journal (acteur, action, date)..."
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
            { id: 'all' as const, label: `Tout (${logs.length})` },
            { id: 'admin' as const, label: 'Actions admin' },
            { id: 'system' as const, label: 'Événements système' },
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

      {/* Log List */}
      <section className="bg-white rounded-[18px] p-6 shadow-sm border border-[#EEEAFB] flex flex-col">
        {isLoading && logs.length === 0 ? (
          <div className="py-12 flex flex-col items-center justify-center gap-3 text-[#5E5A70]">
            <Loader2 className="w-6 h-6 animate-spin text-[#6C4CF1]" />
            <span className="text-sm font-semibold">Chargement du journal d’activité...</span>
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="py-10 text-center text-xs text-[#8B869C] font-semibold">
            Aucune action consignée pour le moment.
          </div>
        ) : (
          <div className="divide-y divide-[#F0EDFB]">
            {filteredLogs.map((item, idx) => {
              const badge = CATEGORY_BADGES[item.category || 'admin'] || CATEGORY_BADGES.admin;
              return (
                <div
                  key={item.id || idx}
                  className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 py-3.5 text-sm"
                >
                  <span className="w-32 shrink-0 text-xs text-[#5E5A70] font-semibold">
                    {item.when}
                  </span>
                  <span
                    className={`w-fit text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full shrink-0 ${badge.cls}`}
                  >
                    {badge.label}
                  </span>
                  <span className="flex-1 text-[#16131F]">
                    <strong className="font-bold text-[#241D5E]">{item.who}</strong> {item.what}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
