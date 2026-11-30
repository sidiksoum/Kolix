import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { ProductPage } from './ProductPage';
import { BoutiqueStorefrontPage } from './BoutiqueStorefrontPage';

/**
 * Dispatcher intelligent pour la vitrine publique :
 * - Si un produit spécifique est demandé (?product=... ou ?p=... ou ?slug=...) : Affiche la Fiche Produit (ProductPage)
 * - Sinon (?shop=... ou lien général de la boutique) : Affiche la Page Boutique complète (BoutiqueStorefrontPage)
 */
export const StorefrontDispatcher: React.FC = () => {
  const [searchParams] = useSearchParams();
  const hasProductParam = Boolean(
    searchParams.get('product') || 
    searchParams.get('p') || 
    searchParams.get('slug')
  );

  if (hasProductParam) {
    return <ProductPage />;
  }

  return <BoutiqueStorefrontPage />;
};
