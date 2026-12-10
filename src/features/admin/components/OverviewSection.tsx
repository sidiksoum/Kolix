// src/features/admin/components/OverviewSection.tsx
import React from 'react';
import {
  TrendingUp,
  Store,
  CreditCard,
  Clock,
  UserPlus,
  Percent,
  AlertCircle,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import type { AdminSection } from '../types';
import type { AdminOverviewResponse, OverviewPeriod } from '../../../api/admin.api';

interface OverviewSectionProps {
  onNavigate: (section: AdminSection, filter?: string) => void;
  overview: AdminOverviewResponse | null;
  period: OverviewPeriod;
  onPeriodChange: (period: OverviewPeriod) => void;
  isLoading?: boolean;
  pendingWithdrawalsCount: number;
  unpaidCount: number;
  trialEndingCount: number;
  suspendedCount: number;
}

const PERIOD_OPTIONS: { id: OverviewPeriod; label: string }[] = [
  { id: 'jour', label: 'Jour' },
  { id: 'semaine', label: 'Semaine' },
  { id: 'mois', label: 'Mois' },
  { id: 'ensemble', label: 'Ensemble' },
];

const PLAN_COLORS: Record<string, string> = {
  Start: '#9B87F5',
  Grow: '#6C4CF1',
  Pro: '#4B2FD6',
  Empire: '#16131F',
};

function formatPrice(val: number): string {
  return Math.round(val).toLocaleString('fr-FR').replace(/\u202f|\u00a0/g, ' ');
}

export const OverviewSection: React.FC<OverviewSectionProps> = ({
  onNavigate,
  overview,
  period,
  onPeriodChange,
  isLoading = false,
  pendingWithdrawalsCount,
  unpaidCount,
  trialEndingCount,
  suspendedCount,
}) => {
  const mrr = overview?.mrr ?? 0;
  const totalMerchants = overview?.total_merchants ?? 0;
  const allMerchantsCount = overview?.all_merchants_count ?? totalMerchants;
  const paidCount = overview?.paid_count ?? 0;
  const trialCount = overview?.trial_count ?? 0;
  const signupsCount = overview?.signups_count ?? 0;
  const signupsTitle = overview?.signups_title ?? 'Inscriptions';
  const conversionRate = overview?.conversion_rate ?? 0;
  const chartTitle = overview?.chart_title ?? 'Nouvelles inscriptions · 6 derniers mois';
  const chartSeries = overview?.chart_series ?? [];
  const plansBreakdown = overview?.plans_breakdown ?? [
    { name: 'Kolix Start', plan_key: 'Start' as const, count: 0, mrr: 0 },
    { name: 'Kolix Grow', plan_key: 'Grow' as const, count: 0, mrr: 0 },
    { name: 'Kolix Pro', plan_key: 'Pro' as const, count: 0, mrr: 0 },
    { name: 'Kolix Empire', plan_key: 'Empire' as const, count: 0, mrr: 0 },
  ];

  const liveUnpaid = overview?.todo?.unpaid_count ?? unpaidCount;
  const liveTrial = overview?.todo?.trial_ending_count ?? trialEndingCount;
  const liveSuspended = overview?.todo?.suspended_count ?? suspendedCount;

  const maxChartVal = Math.max(1, ...chartSeries.map((c) => c.count));
  const totalPaidPlans = Math.max(1, plansBreakdown.reduce((acc, p) => acc + p.count, 0));

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-300">
      {/* Header + Filtre Jour / Semaine / Mois / Ensemble */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-[#16131F] tracking-tight">Vue d’ensemble</h1>
          <p className="text-sm text-[#5E5A70] mt-1 font-medium">
            Suivi temps réel des abonnements, revenus récurrents et actions prioritaires
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          {isLoading && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6C4CF1]">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Actualisation...
            </span>
          )}
          <div
            role="tablist"
            aria-label="Filtrer la vue d’ensemble par période"
            className="inline-flex items-center bg-white border border-[#E2DCF8] rounded-2xl p-1 shadow-xs"
          >
            {PERIOD_OPTIONS.map((opt) => {
              const active = period === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onPeriodChange(opt.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#6C4CF1] text-white shadow-sm shadow-[#6C4CF1]/25'
                      : 'text-[#5E5A70] hover:text-[#16131F] hover:bg-[#F7F5FD]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 6 KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Hero MRR Card */}
        <div className="bg-gradient-to-br from-[#6C4CF1] to-[#5638D6] text-white rounded-3xl p-6 shadow-lg shadow-[#6C4CF1]/20 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-white/80">
              MRR ({overview?.period_label || 'ensemble'})
            </span>
            <span className="w-9 h-9 rounded-2xl bg-white/15 flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-white" />
            </span>
          </div>
          <div>
            <div className="text-3xl font-black tracking-tight">
              {formatPrice(mrr)} <span className="text-base font-bold text-white/85">FCFA</span>
            </div>
            <div className="mt-2 flex items-center gap-2 text-xs text-white/85 font-medium">
              {overview?.mrr_delta_pct !== null && overview?.mrr_delta_pct !== undefined ? (
                <span className="px-2 py-0.5 rounded-full bg-white/20 font-bold text-white">
                  {overview.mrr_delta_pct >= 0 ? '+' : ''}
                  {overview.mrr_delta_pct} %
                </span>
              ) : null}
              <span>Revenus mensuels récurrents actifs</span>
            </div>
          </div>
        </div>

        {/* Marchands inscrits */}
        <div className="bg-white rounded-3xl border border-[#ECE8F9] p-6 shadow-xs flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#5E5A70]">
              Marchands inscrits
            </span>
            <span className="w-9 h-9 rounded-2xl bg-[#F4F1FE] text-[#6C4CF1] flex items-center justify-center">
              <Store className="w-4 h-4" />
            </span>
          </div>
          <div>
            <div className="text-3xl font-black text-[#16131F] tracking-tight">
              {formatPrice(totalMerchants)}
            </div>
            <p className="text-xs text-[#5E5A70] mt-1 font-medium">
              {period === 'ensemble'
                ? 'Comptes marchands actifs et enregistrés'
                : `Sur ${formatPrice(allMerchantsCount)} marchands au total`}
            </p>
          </div>
        </div>

        {/* Abonnés payants */}
        <div className="bg-white rounded-3xl border border-[#ECE8F9] p-6 shadow-xs flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#5E5A70]">
              Abonnés payants
            </span>
            <span className="w-9 h-9 rounded-2xl bg-[#EAF7F0] text-[#1E5E3F] flex items-center justify-center">
              <CreditCard className="w-4 h-4" />
            </span>
          </div>
          <div>
            <div className="text-3xl font-black text-[#16131F] tracking-tight">
              {formatPrice(paidCount)}
            </div>
            <p className="text-xs text-[#5E5A70] mt-1 font-medium">
              Boutiques en statut Actif sur la période
            </p>
          </div>
        </div>

        {/* En essai gratuit */}
        <div className="bg-white rounded-3xl border border-[#ECE8F9] p-6 shadow-xs flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#5E5A70]">
              En essai gratuit
            </span>
            <span className="w-9 h-9 rounded-2xl bg-[#FFF0D6] text-[#6B4100] flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </span>
          </div>
          <div>
            <div className="text-3xl font-black text-[#16131F] tracking-tight">
              {formatPrice(trialCount)}
            </div>
            <p className="text-xs text-[#5E5A70] mt-1 font-medium">
              Comptes en période de découverte
            </p>
          </div>
        </div>

        {/* Inscriptions période */}
        <div className="bg-white rounded-3xl border border-[#ECE8F9] p-6 shadow-xs flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#5E5A70]">
              {signupsTitle}
            </span>
            <span className="w-9 h-9 rounded-2xl bg-[#F4F1FE] text-[#6C4CF1] flex items-center justify-center">
              <UserPlus className="w-4 h-4" />
            </span>
          </div>
          <div>
            <div className="text-3xl font-black text-[#16131F] tracking-tight">
              {formatPrice(signupsCount)}
            </div>
            <p className="text-xs text-[#5E5A70] mt-1 font-medium">
              Nouveaux comptes créés ({overview?.period_label || 'ensemble'})
            </p>
          </div>
        </div>

        {/* Essai -> payant */}
        <div className="bg-white rounded-3xl border border-[#ECE8F9] p-6 shadow-xs flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#5E5A70]">
              Essai → payant
            </span>
            <span className="w-9 h-9 rounded-2xl bg-[#EAF7F0] text-[#1E5E3F] flex items-center justify-center">
              <Percent className="w-4 h-4" />
            </span>
          </div>
          <div>
            <div className="text-3xl font-black text-[#16131F] tracking-tight">
              {conversionRate.toLocaleString('fr-FR')} %
            </div>
            <p className="text-xs text-[#5E5A70] mt-1 font-medium">
              Taux de conversion en abonnement payant
            </p>
          </div>
        </div>
      </div>

      {/* Graphique inscriptions & Répartition par plan */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-3xl border border-[#ECE8F9] p-6 shadow-xs flex flex-col justify-between gap-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-extrabold text-[#16131F]">{chartTitle}</h2>
              <p className="text-xs text-[#5E5A70] mt-0.5 font-medium">
                Évolution des créations de boutiques sur la période sélectionnée
              </p>
            </div>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#F4F1FE] text-[#3F25A8]">
              {formatPrice(chartSeries.reduce((s, c) => s + c.count, 0))} créations
            </span>
          </div>

          {chartSeries.length === 0 ? (
            <div className="h-44 flex items-center justify-center text-sm text-[#5E5A70] font-medium">
              Aucune donnée d’inscription disponible sur cette période.
            </div>
          ) : (
            <div className="h-48 flex items-end justify-between gap-3 pt-6 px-1">
              {chartSeries.map((point) => {
                const heightPct = Math.max(8, Math.round((point.count / maxChartVal) * 100));
                return (
                  <div
                    key={point.label}
                    className="flex-1 flex flex-col items-center justify-end gap-2 h-full group"
                  >
                    <span className="text-xs font-bold text-[#16131F] opacity-85 group-hover:text-[#6C4CF1] transition-colors">
                      {point.count}
                    </span>
                    <div className="w-full max-w-[44px] flex-1 flex items-end">
                      <div
                        style={{ height: `${heightPct}%` }}
                        className="w-full rounded-t-xl bg-gradient-to-t from-[#6C4CF1] to-[#8C72F8] group-hover:from-[#5638D6] group-hover:to-[#6C4CF1] transition-all duration-300 shadow-xs"
                      />
                    </div>
                    <span className="text-[11px] font-semibold text-[#5E5A70] whitespace-nowrap">
                      {point.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Abonnés payants par plan */}
        <div className="bg-white rounded-3xl border border-[#ECE8F9] p-6 shadow-xs flex flex-col gap-5">
          <div>
            <h2 className="text-base font-extrabold text-[#16131F]">Abonnés payants par plan</h2>
            <p className="text-xs text-[#5E5A70] mt-0.5 font-medium">
              Répartition des {formatPrice(paidCount)} comptes actifs
            </p>
          </div>

          <div className="flex flex-col gap-4">
            {plansBreakdown.map((item) => {
              const pct = paidCount > 0 ? Math.round((item.count / totalPaidPlans) * 100) : 0;
              const barColor = PLAN_COLORS[item.plan_key] || '#6C4CF1';
              return (
                <div key={item.name} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#16131F]">{item.name}</span>
                    <span className="text-[#5E5A70] font-semibold">
                      {item.count} · {formatPrice(item.mrr)} F
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-[#F4F1FE] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${pct}%`, backgroundColor: barColor }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* À traiter */}
      <div className="bg-white rounded-3xl border border-[#ECE8F9] p-6 shadow-xs flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-[#6C4CF1]" />
          <h2 className="text-base font-extrabold text-[#16131F]">À traiter</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => onNavigate('withdraw')}
            className="p-4 rounded-2xl border border-[#ECE8F9] hover:border-[#6C4CF1]/40 hover:bg-[#FAF8FF] text-left transition-all flex items-center justify-between gap-3 cursor-pointer"
          >
            <div>
              <div className="text-xl font-black text-[#16131F]">{pendingWithdrawalsCount}</div>
              <div className="text-xs font-semibold text-[#5E5A70] mt-0.5">
                Retraits en attente de validation
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-[#6C4CF1] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('merchants', 'Impayé')}
            className="p-4 rounded-2xl border border-[#ECE8F9] hover:border-[#6C4CF1]/40 hover:bg-[#FAF8FF] text-left transition-all flex items-center justify-between gap-3 cursor-pointer"
          >
            <div>
              <div className="text-xl font-black text-[#A3202F]">{liveUnpaid}</div>
              <div className="text-xs font-semibold text-[#5E5A70] mt-0.5">
                Paiements d’abonnement impayés
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-[#6C4CF1] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('merchants', 'Essai')}
            className="p-4 rounded-2xl border border-[#ECE8F9] hover:border-[#6C4CF1]/40 hover:bg-[#FAF8FF] text-left transition-all flex items-center justify-between gap-3 cursor-pointer"
          >
            <div>
              <div className="text-xl font-black text-[#6B4100]">{liveTrial}</div>
              <div className="text-xs font-semibold text-[#5E5A70] mt-0.5">
                Comptes en essai gratuit
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-[#6C4CF1] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('merchants', 'Suspendu')}
            className="p-4 rounded-2xl border border-[#ECE8F9] hover:border-[#6C4CF1]/40 hover:bg-[#FAF8FF] text-left transition-all flex items-center justify-between gap-3 cursor-pointer"
          >
            <div>
              <div className="text-xl font-black text-[#16131F]">{liveSuspended}</div>
              <div className="text-xs font-semibold text-[#5E5A70] mt-0.5">
                Comptes suspendus à revoir
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-[#6C4CF1] shrink-0" />
          </button>
        </div>
      </div>
    </div>
  );
};
