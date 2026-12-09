import { apiClient } from './client';
import { API_ENDPOINTS } from './endpoints';
import { WalletSummary, WalletTransaction, PayoutAccount, PaymentProvider } from '../types/wallet';
import { INITIAL_WALLET, INITIAL_TRANSACTIONS, INITIAL_PAYOUT_ACCOUNTS } from './mockData';
import { SESSION_CHANGED_EVENT } from '../utils/sessionCleanup';

// Nettoyer toute donnée mockée stockée
try {
  const saved = localStorage.getItem('kolix_wallet');
  if (saved && (saved.includes('1320000') || saved.includes('845000'))) {
    localStorage.removeItem('kolix_wallet');
  }
  const savedTx = localStorage.getItem('kolix_transactions');
  if (savedTx && (savedTx.includes('Aya Kouassi') || savedTx.includes('Wave Souleymane'))) {
    localStorage.removeItem('kolix_transactions');
  }
} catch {}

let walletCache: WalletSummary = (() => {
  if (!localStorage.getItem('kolix_token')) return { ...INITIAL_WALLET };
  const saved = localStorage.getItem('kolix_wallet');
  if (saved) {
    try { return JSON.parse(saved); } catch {}
  }
  return { ...INITIAL_WALLET };
})();

let transactionsCache: WalletTransaction[] = (() => {
  if (!localStorage.getItem('kolix_token')) return [...INITIAL_TRANSACTIONS];
  const saved = localStorage.getItem('kolix_transactions');
  if (saved) {
    try { return JSON.parse(saved); } catch {}
  }
  return [...INITIAL_TRANSACTIONS];
})();

let accountsCache: PayoutAccount[] = [...INITIAL_PAYOUT_ACCOUNTS];

if (typeof window !== 'undefined') {
  window.addEventListener(SESSION_CHANGED_EVENT, () => {
    walletCache = { ...INITIAL_WALLET };
    transactionsCache = [...INITIAL_TRANSACTIONS];
    accountsCache = [...INITIAL_PAYOUT_ACCOUNTS];
  });
}

function persist() {
  if (!apiClient.getToken()) return;
  localStorage.setItem('kolix_wallet', JSON.stringify(walletCache));
  localStorage.setItem('kolix_transactions', JSON.stringify(transactionsCache));
}

export const walletApi = {
  async getSummary(): Promise<WalletSummary> {
    if (!apiClient.getToken()) return { ...INITIAL_WALLET };
    try {
      const res = await apiClient.get<{ data: WalletSummary }>(API_ENDPOINTS.WALLET.SUMMARY);
      if (res?.data) {
        walletCache = res.data;
        persist();
        return res.data;
      }
      return { ...INITIAL_WALLET };
    } catch {
      return { ...walletCache };
    }
  },

  async getTransactions(): Promise<WalletTransaction[]> {
    if (!apiClient.getToken()) return [];
    try {
      const res = await apiClient.get<{ data: WalletTransaction[] }>(API_ENDPOINTS.WALLET.TRANSACTIONS);
      if (Array.isArray(res?.data)) {
        transactionsCache = res.data;
        persist();
        return res.data;
      }
      return [];
    } catch {
      return [...transactionsCache];
    }
  },

  async getAccounts(): Promise<PayoutAccount[]> {
    if (!apiClient.getToken()) return [];
    try {
      const res = await apiClient.get<{ data: PayoutAccount[] }>(API_ENDPOINTS.WALLET.ACCOUNTS);
      if (Array.isArray(res?.data)) {
        accountsCache = res.data;
        return res.data;
      }
      return [];
    } catch {
      return [...accountsCache];
    }
  },

  async withdrawFunds(amount: number, accountId: string): Promise<WalletTransaction> {
    try {
      const res = await apiClient.post<{ data: WalletTransaction }>(API_ENDPOINTS.WALLET.WITHDRAW, { amount, accountId });
      return res.data;
    } catch {
      if (amount > walletCache.digitalBalance) {
        throw new Error('Solde insuffisant pour ce montant');
      }

      const acc = accountsCache.find(a => a.id === accountId) || accountsCache[0];
      walletCache.digitalBalance -= amount;
      walletCache.withdrawnThisMonth += amount;

      const newTx: WalletTransaction = {
        id: `tx_${Date.now()}`,
        date: 'Aujourd’hui · ' + new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
        ref: `Retrait vers ${acc.name}`,
        who: acc.num,
        mode: acc.provider,
        status: 'Validé',
        amount: -amount,
        isCredit: false,
        isCash: false
      };

      transactionsCache.unshift(newTx);
      persist();
      return newTx;
    }
  },

  async addAccount(account: Omit<PayoutAccount, 'id'>): Promise<PayoutAccount> {
    const newAcc: PayoutAccount = {
      ...account,
      id: `acc_${Date.now()}`
    };
    if (newAcc.isDefault) {
      accountsCache.forEach(a => a.isDefault = false);
    }
    accountsCache.push(newAcc);
    return newAcc;
  }
};
