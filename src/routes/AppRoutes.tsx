import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from '../components/layout/Layout';
import { LandingPage } from '../features/landing/LandingPage';
import { LoginPage } from '../features/auth/LoginPage';
import { RegisterPage } from '../features/auth/RegisterPage';
import { AccueilPage } from '../features/accueil/AccueilPage';
import { CommandesPage } from '../features/commandes/CommandesPage';
import { BoutiquePage } from '../features/boutique/BoutiquePage';
import { ProduitsPage } from '../features/produits/ProduitsPage';
import { StockPage } from '../features/stock/StockPage';
import { PortefeuillePage } from '../features/portefeuille/PortefeuillePage';
import { ComptabilitePage } from '../features/comptabilite/ComptabilitePage';
import { ClientsPage } from '../features/clients/ClientsPage';
import { WhatsAppMarketingPage } from '../features/whatsapp/WhatsAppMarketingPage';
import { AnalyticsPage } from '../features/analytics/AnalyticsPage';
import { PartenairePage } from '../features/partenaire/PartenairePage';
import { UtilisateursPage } from '../features/utilisateurs/UtilisateursPage';
import { ParametresPage } from '../features/parametres/ParametresPage';
import { ProductPage } from '../features/shop/ProductPage';
import { StorefrontDispatcher } from '../features/shop/StorefrontDispatcher';
import { AdminLoginPage } from '../features/admin/AdminLoginPage';
import { KolixAdminPage } from '../features/admin/KolixAdminPage';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Public Pages */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/boutique-en-ligne" element={<StorefrontDispatcher />} />
      <Route path="/boutique-en-ligne/:shopId" element={<StorefrontDispatcher />} />
      <Route path="/shop" element={<StorefrontDispatcher />} />
      <Route path="/shop/:shopId" element={<StorefrontDispatcher />} />
      <Route path="/produit/:productId" element={<ProductPage />} />

      {/* Admin Dedicated Pages */}
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route path="/admin" element={<KolixAdminPage />} />
      <Route path="/admin/dashboard" element={<Navigate to="/admin" replace />} />

      {/* Authenticated / Dashboard Pages */}
      <Route element={<Layout />}>
        <Route path="/dashboard" element={<AccueilPage />} />
        <Route path="/accueil" element={<Navigate to="/dashboard" replace />} />
        <Route path="/commandes" element={<CommandesPage />} />
        <Route path="/boutique" element={<BoutiquePage />} />
        <Route path="/produits" element={<ProduitsPage />} />
        <Route path="/stock" element={<StockPage />} />
        <Route path="/portefeuille" element={<PortefeuillePage />} />
        <Route path="/comptabilite" element={<ComptabilitePage />} />
        <Route path="/clients" element={<ClientsPage />} />
        <Route path="/whatsapp" element={<WhatsAppMarketingPage />} />
        <Route path="/analytics" element={<AnalyticsPage />} />
        <Route path="/partenaires" element={<PartenairePage />} />
        <Route path="/utilisateurs" element={<UtilisateursPage />} />
        <Route path="/parametres" element={<ParametresPage />} />
        <Route path="/ai" element={<AccueilPage />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
