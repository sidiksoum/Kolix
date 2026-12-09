import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useSearchParams, useParams, Link } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import { storeApi } from '../../api/store.api';
import { Product } from '../../types/product';
import { MerchantStore, StoreCustomization } from '../../types/store';
import { 
  Store, 
  ShoppingBag, 
  ShieldCheck, 
  Truck, 
  ArrowRight, 
  CheckCircle2, 
  Search, 
  MessageCircle,
  Banknote,
  RefreshCw
} from 'lucide-react';
import { formatFCFA } from '../../utils/formatters';

export const BoutiqueStorefrontPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const params = useParams<{ shopId?: string }>();
  const { activeStore, stores } = useStore();

  const urlShopParam = searchParams.get('shop') || searchParams.get('s') || searchParams.get('store') || params.shopId || '';

  const [currentStore, setCurrentStore] = useState<MerchantStore | null>(null);
  const [storeCustom, setStoreCustom] = useState<StoreCustomization | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [notFound, setNotFound] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Tous');
  const trackedStoreRef = useRef<string | null>(null);

  const resolvedShopRef = urlShopParam || activeStore?.id || stores[0]?.id || '';

  const loadBoutiqueData = useCallback(async () => {
    if (!resolvedShopRef) {
      setIsLoading(false);
      setNotFound(true);
      return;
    }

    setIsLoading(true);
    setNotFound(false);
    try {
      const publicData = await storeApi.getPublicStore(resolvedShopRef);
      if (publicData) {
        setCurrentStore(publicData.store);
        setStoreCustom(publicData.customization);
        setProducts(publicData.products);

        // Enregistrement réel de la visite sur la boutique publique
        if (trackedStoreRef.current !== publicData.store.id) {
          trackedStoreRef.current = publicData.store.id;
          try {
            sessionStorage.setItem(`kolix_visited_shop_${publicData.store.id}`, '1');
          } catch {}
          storeApi.trackPublicEvent({
            shop_id: publicData.store.id,
            event: 'store_visit'
          });
        }
      } else {
        setCurrentStore(null);
        setStoreCustom(null);
        setProducts([]);
        setNotFound(true);
      }
    } catch (err) {
      console.error('Erreur chargement vitrine boutique', err);
      setNotFound(true);
    } finally {
      setIsLoading(false);
    }
  }, [resolvedShopRef]);

  useEffect(() => {
    loadBoutiqueData();
  }, [loadBoutiqueData]);

  // Nom, initiales et couleurs de la boutique
  const shopName = storeCustom?.shopName || currentStore?.name || "Boutique Officielle";
  const shopSlogan = storeCustom?.slogan || "Votre boutique officielle pour des articles authentiques, soigneusement sélectionnés et garantis. Livraison rapide avec remise en main propre partout en Côte d’Ivoire.";
  const shopWhatsapp = storeCustom?.whatsappPhone || "2250708091011";
  const bannerEnabled = storeCustom?.bannerEnabled ?? true;
  const productsEnabled = storeCustom?.productsEnabled ?? true;
  const reassuranceEnabled = storeCustom?.reassuranceEnabled ?? true;

  const shopInitials = shopName
    .trim()
    .split(/\s+/)
    .map((w: string) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'BK';

  const accentColor = storeCustom?.primaryColor || currentStore?.accentColor || '#6C4CF1';
  const logoUrl = storeCustom?.logoUrl || currentStore?.logoUrl;
  const bannerUrl = storeCustom?.bannerUrl;

  // Catégories uniques
  const categories = useMemo(() => {
    const set = new Set<string>();
    products.forEach(p => {
      if (p.category) set.add(p.category);
    });
    return ['Tous', ...Array.from(set)];
  }, [products]);

  // Filtrage des produits réels uniquement (jamais de produit mock BlendGo)
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchCat = selectedCategory === 'Tous' || p.category === selectedCategory;
      const matchSearch = !searchQuery.trim() || 
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [products, selectedCategory, searchQuery]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FAF9FE] flex flex-col items-center justify-center gap-3">
        <div className="w-12 h-12 border-4 border-[#6C4CF1] border-t-transparent rounded-full animate-spin" />
        <span className="text-sm font-bold text-[#241D5E]">Chargement de la boutique en ligne…</span>
      </div>
    );
  }

  if (notFound || !currentStore) {
    return (
      <div className="min-h-screen bg-[#FAF9FE] flex flex-col items-center justify-center p-6 text-center gap-4">
        <div className="w-16 h-16 rounded-3xl bg-[#EEE9FF] text-[#6C4CF1] flex items-center justify-center">
          <Store className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-black text-[#16131F]">Boutique introuvable ou indisponible</h1>
        <p className="text-sm text-[#5E5A70] max-w-md">
          Impossible de récupérer les informations de cette boutique pour le moment. Vérifiez le lien ou réessayez.
        </p>
        <button
          type="button"
          onClick={loadBoutiqueData}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#6C4CF1] hover:bg-[#5B3FD6] text-white text-sm font-extrabold cursor-pointer shadow-kolix-cta"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Réessayer le chargement</span>
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF9FE] text-[#16131F] font-sans flex flex-col selection:bg-[#6C4CF1] selection:text-white">
      {/* 1. Bandeau supérieur Réassurance COD */}
      <div className="bg-[#1D1430] text-white text-[11px] sm:text-xs font-semibold py-2 px-4 text-center flex items-center justify-center gap-3 flex-wrap">
        <span className="flex items-center gap-1.5">
          <Truck className="w-3.5 h-3.5 text-[#F5C800]" />
          <span>Livraison express 24h/48h partout en Côte d’Ivoire</span>
        </span>
        <span className="hidden sm:inline text-white/30">•</span>
        <span className="flex items-center gap-1.5">
          <Banknote className="w-3.5 h-3.5 text-[#A99BFA]" />
          <span>Paiement sécurisé à la livraison (Espèces ou Mobile Money)</span>
        </span>
      </div>

      {/* 2. Header de la boutique */}
      <header className="bg-white border-b border-[#F0EDFB] sticky top-0 z-30 shadow-xs backdrop-blur-md bg-white/95">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-4">
          {/* Logo & Nom */}
          <div className="flex items-center gap-3 min-w-0">
            {logoUrl ? (
              <img
                src={logoUrl}
                alt={shopName}
                className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl object-cover border border-[#E2DCF8] shadow-sm shrink-0"
              />
            ) : (
              <div 
                style={{ backgroundColor: accentColor }}
                className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl text-white font-black text-sm sm:text-base flex items-center justify-center shadow-sm shrink-0"
              >
                {shopInitials}
              </div>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h1 className="text-base sm:text-xl font-black text-[#16131F] tracking-tight truncate">
                  {shopName}
                </h1>
                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" title="Boutique en ligne active" />
              </div>
              <p className="text-[11px] sm:text-xs text-[#5E5A70] font-medium truncate">
                Boutique officielle vérifiée · Cash on Delivery
              </p>
            </div>
          </div>

          {/* Contact WhatsApp & Support */}
          <div className="flex items-center gap-2 sm:gap-3">
            <a
              href={`https://wa.me/${shopWhatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(`Bonjour ${shopName}, je visite votre boutique en ligne et j'aimerais avoir plus de renseignements.`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-full bg-[#E3F4EC] hover:bg-[#D0EEDF] text-[#1E5E3F] text-xs font-bold transition-all shadow-xs"
            >
              <MessageCircle className="w-4 h-4 text-[#1E5E3F]" />
              <span className="hidden sm:inline">WhatsApp</span>
            </a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 flex flex-col gap-8">
        
        {/* 3. SECTION BIEN HORIZONTALE POUR IMAGE DE COUVERTURE & DETAILS DE LA BOUTIQUE */}
        {bannerEnabled && (
        <section className="bg-white rounded-3xl border border-[#E2DCF8] shadow-kolix-sm overflow-hidden flex flex-col">
          {/* A. Bannière horizontale panoramique */}
          <div className="relative w-full h-44 sm:h-64 md:h-72 lg:h-80 bg-gradient-to-r from-[#241D5E] via-[#483594] to-[#6C4CF1] overflow-hidden flex items-center justify-center">
            {bannerUrl ? (
              <img
                src={bannerUrl}
                alt={`Couverture ${shopName}`}
                className="w-full h-full object-cover"
              />
            ) : (
              <div 
                className="w-full h-full relative flex items-center justify-center p-6 text-center text-white"
                style={{
                  background: `linear-gradient(135deg, #1D1430 0%, ${accentColor} 100%)`
                }}
              >
                {/* Motifs abstraits géométriques modernes */}
                <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />
                <div className="relative z-10 max-w-xl flex flex-col items-center gap-2">
                  <span className="text-xs uppercase font-extrabold tracking-[0.2em] bg-white/20 backdrop-blur-sm text-white px-3.5 py-1 rounded-full">
                    Bienvenue dans notre boutique
                  </span>
                  <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight drop-shadow-sm">
                    {shopName}
                  </h2>
                  <p className="text-xs sm:text-sm text-white/90 font-medium max-w-md">
                    Commandez en ligne et payez en toute sécurité à la livraison avec notre garantie Cash on Delivery.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* B. Détails de la boutique (Logo, Titre, Description, Badges) */}
          <div className="p-6 sm:p-8 bg-white flex flex-col md:flex-row md:items-end justify-between gap-6 border-t border-[#F0EDFB] relative">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 -mt-14 sm:-mt-16 relative z-10">
              {/* Grand Logo */}
              {logoUrl ? (
                <img
                  src={logoUrl}
                  alt={shopName}
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl object-cover bg-white border-4 border-white shadow-kolix-md shrink-0"
                />
              ) : (
                <div 
                  style={{ backgroundColor: accentColor }}
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl text-white font-black text-2xl sm:text-3xl flex items-center justify-center border-4 border-white shadow-kolix-md shrink-0"
                >
                  {shopInitials}
                </div>
              )}

              <div className="flex flex-col gap-1 mt-2 sm:mt-4">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-2xl sm:text-3xl font-black text-[#16131F] tracking-tight">
                    {shopName}
                  </h2>
                  <span className="inline-flex items-center gap-1 text-[11px] font-extrabold bg-[#EEE9FF] text-[#6C4CF1] px-2.5 py-0.5 rounded-full border border-[#D9D3F5]">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Vérifié Kolix
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#5E5A70] font-medium max-w-2xl leading-relaxed">
                  {shopSlogan}
                </p>
              </div>
            </div>

            {/* Badges réassurance rapides */}
            <div className="flex flex-wrap items-center gap-2 pt-2 md:pt-0">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#16131F] bg-[#FAF9FE] border border-[#E2DCF8] px-3 py-1.5 rounded-2xl">
                <Truck className="w-3.5 h-3.5 text-[#6C4CF1]" />
                Livraison 24h
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#16131F] bg-[#FAF9FE] border border-[#E2DCF8] px-3 py-1.5 rounded-2xl">
                <Banknote className="w-3.5 h-3.5 text-[#E68A00]" />
                Paiement à la livraison
              </span>
            </div>
          </div>
        </section>
        )}

        {/* 4. SECTION PRODUITS DE LA BOUTIQUE AVEC CARDS DÉTAILLÉES */}
        {productsEnabled && (
        <section className="flex flex-col gap-6">
          {/* En-tête de section avec recherche et filtres */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5">
                <h3 className="text-xl sm:text-2xl font-black text-[#16131F] tracking-tight">
                  Nos Produits Disponibles
                </h3>
                <span className="text-xs font-extrabold bg-[#EEE9FF] text-[#6C4CF1] px-3 py-1 rounded-full">
                  {filteredProducts.length} article(s)
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#5E5A70] font-medium mt-1">
                Choisissez votre produit pour accéder à sa fiche de commande rapide avec paiement à la livraison.
              </p>
            </div>

            {/* Barre de recherche */}
            <div className="flex items-center gap-2 w-full md:w-auto">
              <div className="relative flex-1 md:w-64">
                <Search className="w-4 h-4 text-[#8C869E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Rechercher un produit..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-2xl bg-white border border-[#E2DCF8] text-xs font-semibold text-[#16131F] placeholder:text-[#8C869E] focus:outline-none focus:border-[#6C4CF1] transition-all"
                />
              </div>
            </div>
          </div>

          {/* Filtres par Catégorie */}
          {categories.length > 2 && (
            <div className="flex flex-wrap items-center gap-2 overflow-x-auto pb-1">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`text-xs font-bold px-3.5 py-1.5 rounded-full transition-all cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-[#241D5E] text-white shadow-xs'
                      : 'bg-white border border-[#E2DCF8] text-[#5E5A70] hover:text-[#16131F]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {/* Grille des Cards Produits */}
          {filteredProducts.length === 0 ? (
            <div className="bg-white rounded-3xl border border-dashed border-[#D9D3F5] p-10 text-center flex flex-col items-center gap-3">
              <ShoppingBag className="w-10 h-10 text-[#6C4CF1]/50" />
              <h4 className="font-extrabold text-base text-[#16131F]">
                {products.length === 0 ? 'Aucun produit disponible pour le moment' : 'Aucun article ne correspond à votre recherche'}
              </h4>
              <p className="text-xs text-[#5E5A70] max-w-md">
                {products.length === 0
                  ? 'Cette boutique n’a pas encore publié d’article actif dans son catalogue.'
                  : 'Essayez de modifier votre recherche ou de réinitialiser le filtre de catégorie.'}
              </p>
            </div>
          ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((prod) => {
              const productUrl = `/boutique-en-ligne?shop=${encodeURIComponent(currentStore?.id || 'shop')}&product=${encodeURIComponent(prod.slug || prod.id)}`;
              const mainImage = (Array.isArray(prod.images) && prod.images.length > 0) ? prod.images[0] : null;
              const discountPct = prod.priceOld && prod.priceOld > prod.price 
                ? Math.round(((prod.priceOld - prod.price) / prod.priceOld) * 100) 
                : 0;

              return (
                <div
                  key={prod.id}
                  className="bg-white rounded-3xl border border-[#E2DCF8] shadow-kolix-sm hover:shadow-kolix hover:border-[#6C4CF1]/50 transition-all duration-200 overflow-hidden flex flex-col group"
                >
                  {/* Visuel du produit */}
                  <div className="relative w-full aspect-[4/3] bg-[#FAF8FF] border-b border-[#F0EDFB] overflow-hidden flex items-center justify-center">
                    {mainImage ? (
                      <img
                        src={mainImage}
                        alt={prod.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-gradient-to-br from-[#FAF8FF] to-[#EEE9FF]">
                        <ShoppingBag className="w-12 h-12 text-[#6C4CF1]/40 mb-1" />
                        <span className="text-[11px] font-bold text-[#6C4CF1]">Photo produit</span>
                      </div>
                    )}

                    {/* Badge Catégorie */}
                    <div className="absolute top-3 left-3">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider bg-white/95 backdrop-blur-xs text-[#241D5E] px-2.5 py-1 rounded-full shadow-xs border border-black/5">
                        {prod.category || 'Nouveauté'}
                      </span>
                    </div>

                    {/* Badge Réduction */}
                    {discountPct > 0 && (
                      <div className="absolute top-3 right-3">
                        <span className="text-[10px] font-black bg-[#D21034] text-white px-2 py-0.5 rounded-full shadow-xs">
                          -{discountPct}%
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Détails du produit & Prix */}
                  <div className="p-5 flex flex-col flex-1 justify-between gap-4">
                    <div className="flex flex-col gap-1.5">
                      <h4 
                        className="font-black text-base text-[#16131F] group-hover:text-[#6C4CF1] transition-colors line-clamp-1"
                        title={prod.name}
                      >
                        {prod.name}
                      </h4>

                      {/* Mini détails du produit */}
                      <p className="text-xs text-[#5E5A70] line-clamp-2 min-h-[32px] leading-relaxed">
                        {prod.fiche_produit?.leadSubtitle || prod.description || "Article certifié et testé avant livraison. Qualité garantie."}
                      </p>

                      <div className="flex items-center gap-3 pt-1 text-[11px] font-bold text-[#1E5E3F]">
                        <span className="flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          En stock
                        </span>
                        <span className="flex items-center gap-1 text-[#8A3D0A]">
                          <Truck className="w-3.5 h-3.5" />
                          Livré en 24h
                        </span>
                      </div>
                    </div>

                    {/* Bloc Prix & Bouton Voir la fiche */}
                    <div className="flex flex-col gap-3 pt-3 border-t border-[#F0EDFB]">
                      <div className="flex items-baseline justify-between gap-2">
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-lg sm:text-xl font-black text-[#241D5E] tracking-tight">
                            {formatFCFA(prod.price)}
                          </span>
                          {prod.priceOld && prod.priceOld > prod.price && (
                            <span className="text-xs text-[#8C869E] line-through">
                              {formatFCFA(prod.priceOld)}
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#6C4CF1]">
                          COD
                        </span>
                      </div>

                      {/* Bouton « Voir la fiche » */}
                      <Link
                        to={productUrl}
                        className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-2xl bg-[#241D5E] hover:bg-[#6C4CF1] text-white font-extrabold text-xs transition-all shadow-sm group-hover:shadow-kolix-cta cursor-pointer no-underline active:scale-[0.98]"
                      >
                        <span>Voir la fiche</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          )}
        </section>
        )}

        {/* 5. Section de Réassurance Commerciale */}
        {reassuranceEnabled && (
        <section className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E2DCF8] shadow-kolix-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-start gap-3.5">
            <span className="w-10 h-10 rounded-2xl bg-[#EEE9FF] text-[#6C4CF1] flex items-center justify-center shrink-0">
              <Banknote className="w-5 h-5" />
            </span>
            <div>
              <h5 className="font-extrabold text-sm text-[#16131F]">Paiement à la livraison</h5>
              <p className="text-xs text-[#5E5A70] mt-0.5">Payez après réception et inspection de votre colis.</p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <span className="w-10 h-10 rounded-2xl bg-[#FFF5E6] text-[#D97706] flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5" />
            </span>
            <div>
              <h5 className="font-extrabold text-sm text-[#16131F]">Livraison Express 24h</h5>
              <p className="text-xs text-[#5E5A70] mt-0.5">Partout à Abidjan et expédition dans tout le pays.</p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <span className="w-10 h-10 rounded-2xl bg-[#E3F4EC] text-[#1E5E3F] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <div>
              <h5 className="font-extrabold text-sm text-[#16131F]">Qualité Certifiée</h5>
              <p className="text-xs text-[#5E5A70] mt-0.5">Articles authentiques testés avant toute expédition.</p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <span className="w-10 h-10 rounded-2xl bg-[#FAF8FF] text-[#241D5E] flex items-center justify-center shrink-0">
              <MessageCircle className="w-5 h-5" />
            </span>
            <div>
              <h5 className="font-extrabold text-sm text-[#16131F]">Service Client 7j/7</h5>
              <p className="text-xs text-[#5E5A70] mt-0.5">Assistance réactive sur WhatsApp et par téléphone.</p>
            </div>
          </div>
        </section>
        )}
      </main>

      {/* 6. Footer de la boutique */}
      <footer className="bg-white border-t border-[#F0EDFB] mt-auto py-8 px-4 text-center text-xs text-[#5E5A70]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-black text-sm text-[#16131F]">{shopName}</span>
            <span>· Tous droits réservés</span>
          </div>
          <div className="flex items-center gap-1.5 text-[#6C4CF1] font-bold">
            <span>Propulsé par Kolix</span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#6C4CF1]" />
            <span className="text-[#5E5A70] font-normal">La plateforme e-commerce Cash on Delivery n°1</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
