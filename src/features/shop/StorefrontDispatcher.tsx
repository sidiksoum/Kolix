import React from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { ProductPage } from './ProductPage';
import { BoutiqueStorefrontPage } from './BoutiqueStorefrontPage';

/**
 * Dispatcher intelligent pour la vitrine publique :
 * - Si un produit spécifique est demandé (?product=..., ?p=..., ?slug=... ou /produit/:productId) : Affiche la Fiche Produit (ProductPage)
 * - Sinon (?shop=... ou /boutique-en-ligne/:shopId) : Affiche la Page Boutique complète (BoutiqueStorefrontPage)
 */
export const StorefrontDispatcher: React.FC = () => {
  const [searchParams] = useSearchParams();
  const params = useParams<{ productId?: string }>();
  const hasProductParam = Boolean(
    searchParams.get('product') ||
    searchParams.get('p') ||
    searchParams.get('slug') ||
    params.productId
  );

  if (hasProductParam) {
    return <ProductPage />;
  }

  return <BoutiqueStorefrontPage />;
};
