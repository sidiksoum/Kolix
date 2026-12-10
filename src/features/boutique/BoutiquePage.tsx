import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';
import { useRealtime } from '../../context/RealtimeContext';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { 
  Store, 
  ExternalLink, 
  Palette, 
  Globe, 
  Smartphone, 
  Monitor,
  Upload, 
  ChevronUp, 
  ChevronDown, 
  Check, 
  ShoppingBag,
  Sparkles,
  ArrowRight,
  Plus,
  Copy,
  Layers,
  Settings,
  Eye,
  X,
  CreditCard,
  ShieldCheck,
  Tag,
  Box,
  Pencil,
  Trash2,
  Loader2,
  CheckCircle2,
  Image as ImageIcon,
  MessageCircle,
  Clock,
  Send,
  Star
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '../../utils/cn';
import { MerchantStore } from '../../types/store';
import { Product, FicheProduitFormField, FicheProduitData } from '../../types/product';
import { productsApi } from '../../api/products.api';
import { ProductCreateModal } from '../../components/products/ProductCreateModal';

export const BoutiquePage: React.FC = () => {
  const navigate = useNavigate();
  const { user, switchShop } = useAuth();
  const {
    stores,
    activeStore,
    activeTemplate,
    customization,
    templates,
    storeProducts,
    switchActiveStore,
    createStore,
    updateStore,
    loadStoreProducts,
    updateCustomColor,
    saveCustomization,
    moveSection,
    refreshStoreData,
    isLoading
  } = useStore();
  const { subscribe } = useRealtime();

  const [pageLoading, setPageLoading] = useState(stores.length === 0);
  const [activeTab, setActiveTab] = useState<'shops' | 'editor' | 'domains'>('shops');
  const [selectedStore, setSelectedStore] = useState<MerchantStore | null>(activeStore || stores[0] || null);

  useEffect(() => {
    let isMounted = true;
    refreshStoreData().finally(() => {
      if (isMounted) setPageLoading(false);
    });

    // Timeout de sécurité pour éviter tout blocage indéfini
    const timer = setTimeout(() => {
      if (isMounted) setPageLoading(false);
    }, 1200);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, []);

  // Sous-onglets CMS et Simulateur en temps réel
  const [cmsSubTab, setCmsSubTab] = useState<'product' | 'store'>('product');
  const [previewDevice, setPreviewDevice] = useState<'mobile' | 'desktop'>('mobile');

  // Produit sélectionné pour personnalisation
  const [selectedProductId, setSelectedProductId] = useState<string>('');

  // États CMS Fiche Produit
  const [fichePrimaryColor, setFichePrimaryColor] = useState<string>('#6C4CF1');
  const [ficheLogoUrl, setFicheLogoUrl] = useState<string>('');
  const [ficheBannerUrl, setFicheBannerUrl] = useState<string>('');
  const [galleryEnabled, setGalleryEnabled] = useState<boolean>(true);
  const [countdownEnabled, setCountdownEnabled] = useState<boolean>(true);
  const [orderFormEnabled, setOrderFormEnabled] = useState<boolean>(true);
  const [benefitsEnabled, setBenefitsEnabled] = useState<boolean>(true);
  const [reviewsEnabled, setReviewsEnabled] = useState<boolean>(true);
  const [faqEnabled, setFaqEnabled] = useState<boolean>(true);
  const [orderButtonText, setOrderButtonText] = useState<string>('Commander et payer à la livraison');
  const [orderButtonColor, setOrderButtonColor] = useState<string>('#6C4CF1');
  const [benefitsTitle, setBenefitsTitle] = useState<string>('Bénéfices & caractéristiques techniques');
  const [benefitsText, setBenefitsText] = useState<string>('Qualité supérieure garantie, testée et approuvée. Résistant, compact et performant.');
  const [formFields, setFormFields] = useState<FicheProduitFormField[]>([
    { id: 'name', label: 'Nom complet', placeholder: 'Ex: Awa Traoré', required: true },
    { id: 'phone', label: 'Numéro WhatsApp / Téléphone', placeholder: 'Ex: 07 08 09 10 11', required: true },
    { id: 'city', label: 'Ville et commune de livraison', placeholder: 'Ex: Abidjan, Cocody Angré', required: true },
    { id: 'address', label: 'Quartier & repère précis', placeholder: 'Ex: Rue L12, près de la pharmacie', required: true },
  ]);
  const [newFieldLabel, setNewFieldLabel] = useState<string>('');
  const [newFieldPlaceholder, setNewFieldPlaceholder] = useState<string>('');
  const [isPublishingProduct, setIsPublishingProduct] = useState<boolean>(false);

  // États CMS Boutique Vitrine
  const [storeShopName, setStoreShopName] = useState<string>('');
  const [storeSlogan, setStoreSlogan] = useState<string>('');
  const [storeWhatsapp, setStoreWhatsapp] = useState<string>('2250708091011');
  const [storeLogoUrl, setStoreLogoUrl] = useState<string>('');
  const [storeBannerUrl, setStoreBannerUrl] = useState<string>('');
  const [storePrimaryColor, setStorePrimaryColor] = useState<string>('#6C4CF1');
  const [storeBannerEnabled, setStoreBannerEnabled] = useState<boolean>(true);
  const [storeProductsEnabled, setStoreProductsEnabled] = useState<boolean>(true);
  const [storeReassuranceEnabled, setStoreReassuranceEnabled] = useState<boolean>(true);
  const [isPublishingStore, setIsPublishingStore] = useState<boolean>(false);

  // Custom domain edit state
  const [customDomainInput, setCustomDomainInput] = useState<string>('');
  const [isSavingDomain, setIsSavingDomain] = useState<boolean>(false);

  // État de modification du lien Kolix de la boutique
  const [isEditingDomain, setIsEditingDomain] = useState<boolean>(false);
  const [editDomainInput, setEditDomainInput] = useState<string>('');
  const [isSavingKolixDomain, setIsSavingKolixDomain] = useState<boolean>(false);

  const handleStartEditDomain = () => {
    if (!selectedStore) return;
    const currentSub = selectedStore.domain
      ? selectedStore.domain.replace('.kolix.shop', '').replace('.kolix.ci', '')
      : (selectedStore.slug || '');
    setEditDomainInput(currentSub);
    setIsEditingDomain(true);
  };

  const handleSaveKolixDomain = async () => {
    if (!selectedStore || !editDomainInput.trim()) return;
    const cleanSub = editDomainInput.trim().toLowerCase().replace(/[^a-z0-9\-]/g, '-').replace(/^-+|-+$/g, '');
    if (!cleanSub) {
      toast.error('Veuillez saisir un nom de lien valide (lettres, chiffres, tirets)');
      return;
    }
    const newDomain = `${cleanSub}.kolix.shop`;
    try {
      setIsSavingKolixDomain(true);
      const updated = await updateStore(selectedStore.id, {
        slug: cleanSub,
        domain: newDomain
      });
      setSelectedStore(updated);
      setIsEditingDomain(false);
      switchShop(updated.name, newDomain);
      toast.success(`Lien de votre boutique mis à jour : https://${newDomain}`);
    } catch (err: any) {
      toast.error(err.message || 'Impossible de mettre à jour le lien de la boutique');
    } finally {
      setIsSavingKolixDomain(false);
    }
  };

  // Modal: Create Store
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [newStoreName, setNewStoreName] = useState<string>('');
  const [newStoreActivity, setNewStoreActivity] = useState<string>('Mode & Vêtements');
  const [newStorePlan, setNewStorePlan] = useState<string>('Grow');
  const [newStoreColor, setNewStoreColor] = useState<string>('#6C4CF1');
  const [isSubmittingStore, setIsSubmittingStore] = useState<boolean>(false);

  // Modal: Add Product to selected store
  const [showAddProductModal, setShowAddProductModal] = useState<boolean>(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const handleEditProduct = (prod: Product) => {
    setEditingProduct(prod);
    setShowAddProductModal(true);
  };

  const handleDeleteProduct = async (prodId: string, prodName: string) => {
    if (!window.confirm(`Confirmer la suppression du produit « ${prodName} » ?`)) return;
    try {
      await productsApi.delete(prodId);
      toast.success(`Produit « ${prodName} » supprimé.`);
      if (selectedStore?.id) {
        loadStoreProducts(selectedStore.id);
      }
    } catch {
      toast.error('Erreur lors de la suppression');
    }
  };

  useEffect(() => {
    if (activeStore) {
      setSelectedStore(activeStore);
      if (activeStore.customDomain || activeStore.custom_domain) {
        setCustomDomainInput(activeStore.customDomain || activeStore.custom_domain || '');
      }
    } else if (stores.length > 0 && !selectedStore) {
      setSelectedStore(stores[0]);
    }
  }, [activeStore, stores]);

  useEffect(() => {
    if (selectedStore?.id) {
      loadStoreProducts(selectedStore.id);
    }
  }, [selectedStore?.id]);

  // Écoute des événements temps réel via WebSocket pour rafraîchir boutiques et produits
  useEffect(() => {
    const onRealtimeUpdate = () => {
      refreshStoreData();
      if (selectedStore?.id) {
        loadStoreProducts(selectedStore.id);
      }
    };

    const unsubStore = subscribe('STORE_UPDATED', onRealtimeUpdate);
    const unsubProduct = subscribe('PRODUCT_CREATED', onRealtimeUpdate);
    const unsubOrder = subscribe('ORDER_CREATED', onRealtimeUpdate);

    return () => {
      unsubStore();
      unsubProduct();
      unsubOrder();
    };
  }, [subscribe, refreshStoreData, selectedStore?.id]);

  const currentProducts: Product[] = selectedStore ? (storeProducts[selectedStore.id] || []) : [];

  const storePublicUrl = selectedStore?.id
    ? `/boutique-en-ligne?shop=${encodeURIComponent(selectedStore.id)}`
    : '/boutique-en-ligne';

  const colorSwatches = [
    { name: 'Kolix Violet', hex: '#6C4CF1' },
    { name: 'Bleu Tech', hex: '#0EA5E9' },
    { name: 'Émeraude Santé', hex: '#10B981' },
    { name: 'Rose Glamour', hex: '#F43F5E' },
    { name: 'Or & Prestige', hex: '#F59E0B' },
    { name: 'Noir Luxe', hex: '#16131F' }
  ];

  const handleCopyLink = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Lien copié dans le presse-papier !');
  };

  const handleSaveCustomDomain = async () => {
    if (!selectedStore) return;
    try {
      setIsSavingDomain(true);
      await updateStore(selectedStore.id, {
        custom_domain: customDomainInput.trim() || undefined
      });
      toast.success('Nom de domaine enregistré avec succès !');
    } catch (err: any) {
      toast.error(err.message || 'Erreur lors de la mise à jour du domaine');
    } finally {
      setIsSavingDomain(false);
    }
  };

  const handleCreateStoreSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStoreName.trim()) {
      toast.error('Veuillez saisir un nom pour votre nouvelle boutique');
      return;
    }
    try {
      setIsSubmittingStore(true);
      const created = await createStore({
        name: newStoreName.trim(),
        activity: newStoreActivity,
        plan: newStorePlan,
        accent_color: newStoreColor
      });
      setSelectedStore(created);
      setShowCreateModal(false);
      setNewStoreName('');
    } catch {
      // toast already handled in context
    } finally {
      setIsSubmittingStore(false);
    }
  };

  // Synchronisation auto du produit sélectionné pour le CMS
  useEffect(() => {
    if (currentProducts.length > 0 && !selectedProductId) {
      setSelectedProductId(currentProducts[0].id);
    }
  }, [currentProducts, selectedProductId]);

  // Synchronisation de l'état Fiche Produit lors du changement de produit sélectionné
  useEffect(() => {
    if (selectedProductId) {
      const prod = currentProducts.find(p => p.id === selectedProductId);
      if (prod?.fiche_produit) {
        const fp = prod.fiche_produit;
        setFichePrimaryColor(fp.primaryColor || fp.orderButtonColor || selectedStore?.accentColor || '#6C4CF1');
        setFicheLogoUrl(fp.logoUrl || selectedStore?.logoUrl || '');
        setFicheBannerUrl(fp.bannerUrl || '');
        setGalleryEnabled(fp.galleryEnabled ?? true);
        setCountdownEnabled(fp.countdownEnabled ?? true);
        setOrderFormEnabled(fp.orderFormEnabled ?? true);
        setBenefitsEnabled(fp.benefitsEnabled ?? true);
        setReviewsEnabled(fp.reviewsEnabled ?? true);
        setFaqEnabled(fp.faqEnabled ?? true);
        setOrderButtonText(fp.orderButtonText || 'Commander et payer à la livraison');
        setOrderButtonColor(fp.orderButtonColor || fp.primaryColor || selectedStore?.accentColor || '#6C4CF1');
        if (Array.isArray(fp.formFields) && fp.formFields.length > 0) {
          setFormFields(fp.formFields);
        }
        if (fp.benefits && fp.benefits.length > 0) {
          setBenefitsTitle(fp.benefits[0].title || 'Bénéfices & caractéristiques techniques');
          setBenefitsText(fp.benefits[0].description || '');
        }
      } else if (prod) {
        setFichePrimaryColor(selectedStore?.accentColor || '#6C4CF1');
        setFicheLogoUrl(selectedStore?.logoUrl || '');
        setFicheBannerUrl('');
        setOrderButtonText('Commander et payer à la livraison');
        setOrderButtonColor(selectedStore?.accentColor || '#6C4CF1');
      }
    }
  }, [selectedProductId, currentProducts, selectedStore]);

  // Synchronisation de l'état Boutique Vitrine lors du changement de boutique
  useEffect(() => {
    if (selectedStore) {
      setStoreShopName(customization.shopName || selectedStore.name || '');
      setStoreSlogan(customization.slogan || "Votre boutique officielle pour des articles authentiques, soigneusement sélectionnés et garantis. Livraison rapide partout en Côte d’Ivoire.");
      setStoreWhatsapp(customization.whatsappPhone || '2250708091011');
      setStoreLogoUrl(customization.logoUrl || selectedStore.logoUrl || '');
      setStoreBannerUrl(customization.bannerUrl || '');
      setStorePrimaryColor(customization.primaryColor || selectedStore.accentColor || '#6C4CF1');
      setStoreBannerEnabled(customization.bannerEnabled ?? true);
      setStoreProductsEnabled(customization.productsEnabled ?? true);
      setStoreReassuranceEnabled(customization.reassuranceEnabled ?? true);
    }
  }, [selectedStore, customization]);

  // Gestion des champs dynamiques du formulaire COD
  const handleAddFormField = () => {
    if (!newFieldLabel.trim()) {
      toast.error('Veuillez entrer le nom du champ à ajouter');
      return;
    }
    const newField: FicheProduitFormField = {
      id: `custom_${Date.now()}`,
      label: newFieldLabel.trim(),
      placeholder: newFieldPlaceholder.trim() || `Entrez votre ${newFieldLabel.trim().toLowerCase()}`,
      required: false
    };
    setFormFields(prev => [...prev, newField]);
    setNewFieldLabel('');
    setNewFieldPlaceholder('');
    toast.success(`Champ « ${newField.label} » ajouté au formulaire COD !`);
  };

  const handleRemoveFormField = (id: string) => {
    if (formFields.length <= 1) {
      toast.error('Le formulaire COD doit contenir au moins un champ');
      return;
    }
    setFormFields(prev => prev.filter(f => f.id !== id));
    toast.success('Champ supprimé du formulaire');
  };

  const handleUpdateFormField = (id: string, updates: Partial<FicheProduitFormField>) => {
    setFormFields(prev => prev.map(f => f.id === id ? { ...f, ...updates } : f));
  };

  // Publication de la Fiche Produit
  const handlePublishProductFiche = async () => {
    setIsPublishingProduct(true);
    try {
      const targetProduct = currentProducts.find(p => p.id === selectedProductId);
      const updatedFiche: FicheProduitData = {
        ...(targetProduct?.fiche_produit || {}),
        primaryColor: fichePrimaryColor,
        logoUrl: ficheLogoUrl,
        bannerUrl: ficheBannerUrl,
        galleryEnabled,
        countdownEnabled,
        orderFormEnabled,
        benefitsEnabled,
        reviewsEnabled,
        faqEnabled,
        orderButtonText,
        orderButtonColor,
        formFields,
        benefits: [
          {
            icon: 'ShieldCheck',
            title: benefitsTitle,
            description: benefitsText
          }
        ]
      };

      if (targetProduct) {
        await productsApi.update(targetProduct.id, {
          fiche_produit: updatedFiche
        });
        if (selectedStore?.id) {
          await loadStoreProducts(selectedStore.id);
        }
        toast.success(`Fiche produit de « ${targetProduct.name} » enregistrée et publiée en ligne !`);
      } else {
        localStorage.setItem('kolix_default_fiche_produit', JSON.stringify(updatedFiche));
        toast.success('Apparence de la fiche produit publiée avec succès !');
      }
    } catch (err: any) {
      toast.error(err.message || 'Erreur lors de la publication de la fiche');
    } finally {
      setIsPublishingProduct(false);
    }
  };

  // Publication de la Boutique Vitrine
  const handlePublishStore = async () => {
    if (!selectedStore) return;
    setIsPublishingStore(true);
    try {
      await saveCustomization({
        shopName: storeShopName,
        slogan: storeSlogan,
        whatsappPhone: storeWhatsapp,
        logoUrl: storeLogoUrl,
        bannerUrl: storeBannerUrl,
        primaryColor: storePrimaryColor,
        bannerEnabled: storeBannerEnabled,
        productsEnabled: storeProductsEnabled,
        reassuranceEnabled: storeReassuranceEnabled
      });

      if (storeShopName !== selectedStore.name || storePrimaryColor !== selectedStore.accentColor) {
        const updated = await updateStore(selectedStore.id, {
          name: storeShopName,
          accent_color: storePrimaryColor
        });
        setSelectedStore(updated);
      }
      toast.success('Vitrine de la boutique enregistrée et publiée en ligne avec succès !');
    } catch (err: any) {
      toast.error(err.message || 'Erreur lors de la publication de la boutique');
    } finally {
      setIsPublishingStore(false);
    }
  };

  // Produit cible utilisé pour la prévisualisation
  const targetProductForPreview: Product = currentProducts.find(p => p.id === selectedProductId) || {
    id: 'blendgo-default',
    name: 'BlendGo – Mixeur portable 400 ml',
    price: 15900,
    priceOld: 25000,
    category: 'Maison & Électronique',
    status: 'Actif',
    stockQuantity: 14,
    stockMain: '14 en stock',
    stockRest: 'Rayon boutique',
    sales30d: 48,
    type: 'Simple',
    hasCountdown: true,
    description: 'Préparez vos smoothies et jus frais où que vous soyez en 30 secondes chrono.',
    images: []
  };

  const productPreviewUrl = selectedStore?.id
    ? `/boutique-en-ligne?shop=${encodeURIComponent(selectedStore.id)}${targetProductForPreview.id !== 'blendgo-default' ? `&product=${encodeURIComponent(targetProductForPreview.id)}` : ''}`
    : `/boutique-en-ligne`;

  if (pageLoading && stores.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <div className="w-10 h-10 border-4 border-[#6C4CF1] border-t-transparent rounded-full animate-spin" />
        <span className="text-sm font-semibold text-[#5E5A70]">Chargement de votre univers boutique...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-300">
      {/* Page Header */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#241D5E] tracking-tight">
            Boutique
          </h1>
          <p className="text-sm sm:text-base text-[#5E5A70] font-medium mt-1">
            Gérez vos boutiques, consultez vos produits avec leur fiche de vente COD et personnalisez votre univers de marque.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to={storePublicUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-[#6C4CF1] hover:bg-[#5B3FD6] text-white font-extrabold text-sm px-5 min-h-[46px] rounded-2xl shadow-kolix-cta no-underline transition-all active:scale-95 cursor-pointer"
          >
            <span>Voir ma boutique en ligne</span>
            <ExternalLink className="w-4 h-4 text-white" />
          </Link>
        </div>
      </div>

      {/* Tabs Navigation Bar */}
      <div className="flex flex-wrap gap-2 border-b border-[#E2DCF8] pb-1">
        {[
          { id: 'shops', label: `Mes boutiques (${stores.length})`, icon: Store },
          { id: 'editor', label: 'Personnaliser la fiche produit et la boutique', icon: Palette },
          { id: 'domains', label: 'Domaine & Formulaire COD', icon: Globe },
        ].map(t => {
          const isSelected = activeTab === t.id;
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as any)}
              className={cn(
                'flex items-center gap-2 px-5 py-3 rounded-2xl font-extrabold text-sm transition-all border-b-2 -mb-1 cursor-pointer',
                isSelected
                  ? 'border-[#6C4CF1] text-[#241D5E] bg-white shadow-kolix-sm'
                  : 'border-transparent text-[#5E5A70] hover:text-[#16131F] hover:bg-white/50'
              )}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: MES BOUTIQUES (Liste des boutiques + Fiches produits détaillées) */}
      {/* ========================================================================= */}
      {activeTab === 'shops' && (
        <div className="flex flex-col gap-8">
          {/* Top Bar for Shops: Quick Switch / Summary & Action Add Store */}
          <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-[#E2DCF8]/60 shadow-kolix-sm">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-2xl bg-[#EEE9FF] text-[#6C4CF1] flex items-center justify-center font-black">
                <Store className="w-5 h-5" />
              </span>
              <div>
                <span className="text-xs text-[#5E5A70] font-bold block uppercase tracking-wider">
                  Boutique actuellement active sur Kolix
                </span>
                <div className="flex items-center gap-2 mt-0.5">
                  <h2 className="text-lg font-black text-[#16131F]">
                    {selectedStore?.name || 'Aucune boutique sélectionnée'}
                  </h2>
                  {selectedStore && (
                    <Badge variant={selectedStore.isActive ? 'optimal' : 'default'}>
                      {selectedStore.isActive ? 'Active' : 'Secondaire'}
                    </Badge>
                  )}
                  {selectedStore?.plan && (
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#FAF0DC] text-[#9A6216]">
                      Plan {selectedStore.plan}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <Button
              variant="primary"
              size="sm"
              onClick={() => setShowCreateModal(true)}
              className="rounded-2xl gap-2 font-extrabold"
            >
              <Plus className="w-4 h-4" />
              <span>Créer une boutique supplémentaire</span>
            </Button>
          </div>

          {/* Stores Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {stores.map(store => {
              const isSelected = selectedStore?.id === store.id;
              return (
                <div
                  key={store.id}
                  onClick={() => setSelectedStore(store)}
                  className={cn(
                    'bg-white rounded-3xl p-6 shadow-kolix border transition-all cursor-pointer flex flex-col gap-4 relative',
                    isSelected
                      ? 'border-[#6C4CF1] ring-2 ring-[#6C4CF1]/20'
                      : 'border-[#E2DCF8]/60 hover:border-[#6C4CF1]/40'
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="w-12 h-12 rounded-2xl flex items-center justify-center font-extrabold text-white text-base shadow-sm shrink-0"
                      style={{ backgroundColor: store.accentColor || '#6C4CF1' }}
                    >
                      {store.initials || store.name.slice(0, 2).toUpperCase()}
                    </span>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-extrabold text-[#16131F] truncate">{store.name}</h3>
                      <span className="text-xs text-[#5E5A70] truncate block">{store.domain}</span>
                    </div>
                    <Badge variant={store.status === 'En ligne' ? 'optimal' : 'default'}>
                      {store.status || 'En ligne'}
                    </Badge>
                  </div>

                  {/* Stats snippet */}
                  <div className="grid grid-cols-2 gap-3 py-3 border-y border-[#F0EDFB] text-xs">
                    <div>
                      <span className="text-[#5E5A70] block">Produits en vente</span>
                      <span className="text-lg font-extrabold text-[#16131F]">{store.productsCount ?? 0}</span>
                    </div>
                    <div>
                      <span className="text-[#5E5A70] block">Commandes (7 j)</span>
                      <span className="text-lg font-extrabold text-[#16131F]">{store.ordersCount7d ?? 0}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-[#5E5A70]">
                    <span>Forfait : <strong className="text-[#241D5E]">{store.plan || 'Grow'}</strong></span>
                    <span>Modèle : <strong className="text-[#6C4CF1]">{store.templateName || 'Kolix Essentiel'}</strong></span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mt-auto pt-1">
                    <Link
                      to={`/boutique-en-ligne?shop=${encodeURIComponent(store.id)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-[#E2DCF8] text-[#241D5E] font-bold text-xs py-2.5 hover:bg-[#F4F1FE] transition-colors"
                    >
                      <span>Voir en ligne</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                    <Button
                      variant={store.isActive ? 'navy' : 'outline'}
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        switchActiveStore(store.id);
                        setSelectedStore({ ...store, isActive: true });
                      }}
                      className="rounded-2xl text-xs"
                    >
                      {store.isActive ? 'Active sur l’app' : 'Activer'}
                    </Button>
                  </div>
                </div>
              );
            })}

            {/* Add New Store Card */}
            <div 
              onClick={() => setShowCreateModal(true)}
              className="border-2 border-dashed border-[#CFC7F2] bg-[#FAF8FF] hover:bg-[#F4F1FE] transition-all rounded-3xl p-6 flex flex-col items-center justify-center text-center gap-3 min-h-[220px] cursor-pointer group"
            >
              <span className="w-12 h-12 rounded-2xl bg-[#EEE9FF] text-[#6C4CF1] flex items-center justify-center group-hover:scale-105 transition-transform">
                <Plus className="w-6 h-6 stroke-[3]" />
              </span>
              <div>
                <h4 className="text-base font-extrabold text-[#3F25A8]">+ Créer une nouvelle boutique</h4>
                <p className="text-xs text-[#5E5A70] mt-1 max-w-[260px] leading-relaxed">
                  Lancez une autre marque ou niche avec son propre nom de domaine et son abonnement dédié.
                </p>
              </div>
              <Button
                variant="primary"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowCreateModal(true);
                }}
                className="rounded-full shadow-kolix-cta"
              >
                Créer ma boutique
              </Button>
            </div>
          </div>

          {/* ========================================================================= */}
          {/* DETAILED VIEW OF SELECTED STORE (Domaine + Produits & Fiches Produits) */}
          {/* ========================================================================= */}
          {selectedStore && (
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-kolix border border-[#E2DCF8]/60 flex flex-col gap-8 animate-in fade-in duration-200">
              {/* Selected Boutique Header & Domain Info */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#F0EDFB]">
                <div className="flex items-center gap-4">
                  <span
                    className="w-14 h-14 rounded-2xl flex items-center justify-center font-extrabold text-white text-xl shadow-md shrink-0"
                    style={{ backgroundColor: selectedStore.accentColor || '#6C4CF1' }}
                  >
                    {selectedStore.initials || selectedStore.name.slice(0, 2).toUpperCase()}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-2xl font-black text-[#16131F]">{selectedStore.name}</h3>
                      <Badge variant="optimal">En ligne</Badge>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-[#5E5A70] mt-1 font-medium">
                      <span>Domaine assigné : <strong className="text-[#241D5E] font-bold">{selectedStore.domain}</strong></span>
                      <span>·</span>
                      <span>Plan : <strong className="text-[#6C4CF1] font-bold">{selectedStore.plan || 'Grow'}</strong></span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleStartEditDomain}
                    className="rounded-2xl text-xs gap-1.5 border-[#C5B8F9] text-[#6C4CF1] hover:bg-[#F4F1FE]"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Modifier le lien</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleCopyLink(`https://${selectedStore.domain}`)}
                    className="rounded-2xl text-xs gap-1.5"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copier le lien</span>
                  </Button>
                  <Link
                    to={`/boutique-en-ligne?shop=${encodeURIComponent(selectedStore.id)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 bg-[#241D5E] hover:bg-[#1C164A] text-white font-extrabold text-xs px-4 py-2.5 rounded-2xl shadow-sm no-underline"
                  >
                    <span>Tester la boutique</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      setEditingProduct(null);
                      setShowAddProductModal(true);
                    }}
                    className="rounded-2xl text-xs gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Ajouter un produit</span>
                  </Button>
                </div>
              </div>

              {/* Sub-Section 1: Noms de Domaine */}
              <div className="bg-[#FAF8FF] p-5 rounded-2xl border border-[#E2DCF8]/60 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-extrabold text-[#16131F] flex items-center gap-2">
                      <Globe className="w-4 h-4 text-[#6C4CF1]" />
                      <span>Nom de domaine de la boutique</span>
                    </h4>
                    <p className="text-xs text-[#5E5A70] mt-0.5">
                      Attribué par défaut avec Kolix, vous pouvez également configurer votre propre nom de domaine personnalisé.
                    </p>
                  </div>
                  <Badge variant="optimal">SSL Sécurisé</Badge>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Default domain card */}
                  {!isEditingDomain ? (
                    <div className="bg-white p-4 rounded-xl border border-[#E2DCF8] flex items-center justify-between">
                      <div className="min-w-0 pr-2">
                        <span className="text-[11px] font-bold text-[#5E5A70] uppercase tracking-wider block">
                          Domaine Kolix par défaut
                        </span>
                        <span className="font-extrabold text-sm text-[#241D5E] mt-0.5 block truncate">
                          https://{selectedStore.domain}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleStartEditDomain}
                          className="rounded-xl text-xs gap-1 py-1 px-2.5 border-[#C5B8F9] text-[#6C4CF1] hover:bg-[#F4F1FE]"
                          title="Modifier le lien"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Modifier</span>
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleCopyLink(`https://${selectedStore.domain}`)}
                          className="p-2 h-auto text-[#6C4CF1]"
                          title="Copier le lien"
                        >
                          <Copy className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-white p-4 rounded-xl border-2 border-[#6C4CF1] flex flex-col gap-2.5 animate-in fade-in duration-150">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-[#6C4CF1] uppercase tracking-wider">
                          Modifier le lien de votre boutique
                        </span>
                        <button 
                          type="button" 
                          onClick={() => setIsEditingDomain(false)}
                          className="text-gray-400 hover:text-gray-600 text-xs p-1"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="flex items-center flex-1 bg-[#FAF8FF] border border-[#E2DCF8] rounded-xl px-2.5 py-1.5 text-xs">
                          <span className="text-[#8B869C] font-semibold select-none">https://</span>
                          <input
                            type="text"
                            value={editDomainInput}
                            onChange={(e) => setEditDomainInput(e.target.value.toLowerCase().replace(/[^a-z0-9\-]/g, ''))}
                            placeholder="nom-boutique"
                            className="bg-transparent flex-1 font-bold text-[#16131F] focus:outline-none px-1"
                            autoFocus
                          />
                          <span className="text-[#6C4CF1] font-bold select-none">.kolix.shop</span>
                        </div>
                        <Button
                          variant="primary"
                          size="sm"
                          disabled={isSavingKolixDomain || !editDomainInput.trim()}
                          onClick={handleSaveKolixDomain}
                          className="rounded-xl text-xs py-1.5 px-3 shadow-sm"
                        >
                          {isSavingKolixDomain ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" />
                              <span>Enregistrement...</span>
                            </>
                          ) : (
                            <>
                              <Check className="w-3.5 h-3.5 mr-1" />
                              <span>Enregistrer</span>
                            </>
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setIsEditingDomain(false)}
                          className="rounded-xl text-xs py-1.5 px-2"
                        >
                          Annuler
                        </Button>
                      </div>
                      <span className="text-[10px] text-[#5E5A70]">
                        Nouveau lien : <strong className="text-[#241D5E]">https://{editDomainInput.trim() || 'nom-boutique'}.kolix.shop</strong>
                      </span>
                    </div>
                  )}

                  {/* Custom domain input */}
                  <div className="bg-white p-4 rounded-xl border border-[#E2DCF8] flex flex-col gap-2">
                    <span className="text-[11px] font-bold text-[#5E5A70] uppercase tracking-wider">
                      Domaine personnalisé (Ex: www.maboutique.ci)
                    </span>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={customDomainInput}
                        onChange={(e) => setCustomDomainInput(e.target.value)}
                        placeholder="www.maboutique.ci"
                        className="flex-1 rounded-xl bg-[#FAF8FF] border border-[#E2DCF8] px-3 py-1.5 text-xs font-semibold text-[#16131F]"
                      />
                      <Button
                        variant="primary"
                        size="sm"
                        disabled={isSavingDomain}
                        onClick={handleSaveCustomDomain}
                        className="rounded-xl text-xs py-1.5"
                      >
                        {isSavingDomain ? 'Enregistrement...' : 'Lier'}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sub-Section 2: Produits et Visualisation de la Fiche Produit */}
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h4 className="text-lg font-black text-[#16131F] flex items-center gap-2">
                      <ShoppingBag className="w-5 h-5 text-[#6C4CF1]" />
                      <span>Produits de {selectedStore.name} ({currentProducts.length})</span>
                    </h4>
                    <p className="text-xs text-[#5E5A70] mt-0.5">
                      Chaque produit dispose de sa propre fiche de vente optimisée pour le Cash on Delivery.
                    </p>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEditingProduct(null);
                      setShowAddProductModal(true);
                    }}
                    className="rounded-2xl text-xs gap-1.5 font-bold"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Ajouter un produit</span>
                  </Button>
                </div>

                {currentProducts.length === 0 ? (
                  <div className="border border-dashed border-[#CFC7F2] bg-[#FAF8FF] rounded-2xl p-8 flex flex-col items-center justify-center text-center gap-3">
                    <span className="w-12 h-12 rounded-2xl bg-[#EEE9FF] text-[#6C4CF1] flex items-center justify-center font-bold">
                      <Box className="w-6 h-6" />
                    </span>
                    <div>
                      <h5 className="font-extrabold text-sm text-[#16131F]">Aucun produit rattaché pour le moment</h5>
                      <p className="text-xs text-[#5E5A70] mt-1 max-w-[320px]">
                        Ajoutez votre premier produit pour générer automatiquement sa fiche de vente COD avec formulaire de commande intégré.
                      </p>
                    </div>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => setShowAddProductModal(true)}
                      className="rounded-2xl text-xs font-bold"
                    >
                      + Ajouter mon premier produit
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {currentProducts.map((prod) => {
                      const productUrl = `/boutique-en-ligne?shop=${encodeURIComponent(selectedStore.id)}&product=${encodeURIComponent(prod.slug || prod.id)}`;
                      return (
                        <div
                          key={prod.id}
                          className="bg-[#FAF8FF] border border-[#E2DCF8]/60 rounded-2xl p-4 flex flex-col gap-3 shadow-xs hover:border-[#6C4CF1]/40 transition-all"
                        >
                          <div className="flex items-start gap-3">
                            <div className="w-16 h-16 rounded-xl bg-white border border-[#E2DCF8] flex items-center justify-center text-2xl shrink-0 overflow-hidden shadow-xs">
                              {prod.images && prod.images.length > 0 ? (
                                <img src={prod.images[0]} alt={prod.name} className="w-full h-full object-cover" />
                              ) : (
                                <span>📦</span>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <span className="text-[10px] font-bold text-[#6C4CF1] uppercase tracking-wider block truncate">
                                {prod.category || 'Général'}
                              </span>
                              <h5 className="text-sm font-extrabold text-[#16131F] truncate mt-0.5" title={prod.name}>
                                {prod.name}
                              </h5>
                              <div className="flex items-center gap-2 mt-1">
                                <span className="font-black text-sm text-[#241D5E]">
                                  {prod.price.toLocaleString('fr-FR')} FCFA
                                </span>
                                {prod.priceOld && (
                                  <span className="line-through text-[11px] text-[#8B869C]">
                                    {prod.priceOld.toLocaleString('fr-FR')} F
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center justify-between text-xs py-2 border-t border-[#E2DCF8]/40">
                            <span className="text-[#5E5A70]">Stock disponible</span>
                            <Badge variant={prod.stockQuantity > 5 ? 'optimal' : 'faible'}>
                              {prod.stockQuantity} unités
                            </Badge>
                          </div>

                          {/* Action Buttons: Visualiser, Modifier, Supprimer */}
                          <div className="flex items-center gap-1.5 mt-auto pt-2 border-t border-[#E2DCF8]/40">
                            <Link
                              to={productUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-[#241D5E] hover:bg-[#1C164A] text-white text-xs font-bold no-underline transition-colors"
                              title="Ouvrir la fiche produit en direct"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Fiche</span>
                            </Link>

                            <button
                              type="button"
                              onClick={() => handleEditProduct(prod)}
                              className="inline-flex items-center justify-center gap-1 py-2 px-2.5 rounded-xl bg-[#F4F1FE] hover:bg-[#EAE5FC] border border-[#6C4CF1]/30 text-[#6C4CF1] text-xs font-bold transition-colors cursor-pointer"
                              title="Modifier toutes les informations de ce produit"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>Modifier</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(prod.id, prod.name)}
                              className="w-8 h-8 rounded-xl bg-white hover:bg-rose-50 border border-[#E2DCF8] text-[#8B869C] hover:text-rose-600 inline-flex items-center justify-center transition-colors cursor-pointer"
                              title="Supprimer ce produit"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: PERSONNALISER LA FICHE PRODUIT ET LA BOUTIQUE (CMS INTERACTIF)     */}
      {/* ========================================================================= */}
      {activeTab === 'editor' && (
        <div className="flex flex-col gap-6">
          {/* Top CMS Sub-Navigation Bar & Live Preview Controls */}
          <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 sm:p-5 rounded-3xl border border-[#E2DCF8]/60 shadow-kolix-sm">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setCmsSubTab('product')}
                className={cn(
                  'flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer',
                  cmsSubTab === 'product'
                    ? 'bg-[#6C4CF1] text-white shadow-kolix-cta'
                    : 'bg-[#FAF8FF] text-[#5E5A70] hover:text-[#16131F] hover:bg-[#F4F1FE] border border-[#E2DCF8]'
                )}
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Personnaliser la fiche produit</span>
              </button>

              <button
                type="button"
                onClick={() => setCmsSubTab('store')}
                className={cn(
                  'flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer',
                  cmsSubTab === 'store'
                    ? 'bg-[#6C4CF1] text-white shadow-kolix-cta'
                    : 'bg-[#FAF8FF] text-[#5E5A70] hover:text-[#16131F] hover:bg-[#F4F1FE] border border-[#E2DCF8]'
                )}
              >
                <Store className="w-4 h-4" />
                <span>Personnaliser la boutique</span>
              </button>
            </div>

            {/* Device Toggle & Live preview link */}
            <div className="flex items-center gap-3">
              <div className="flex items-center bg-[#FAF8FF] p-1 rounded-2xl border border-[#E2DCF8]">
                <button
                  type="button"
                  onClick={() => setPreviewDevice('mobile')}
                  className={cn(
                    'flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer',
                    previewDevice === 'mobile'
                      ? 'bg-[#6C4CF1] text-white shadow-sm'
                      : 'text-[#5E5A70] hover:text-[#16131F]'
                  )}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Mobile</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice('desktop')}
                  className={cn(
                    'flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer',
                    previewDevice === 'desktop'
                      ? 'bg-[#6C4CF1] text-white shadow-sm'
                      : 'text-[#5E5A70] hover:text-[#16131F]'
                  )}
                >
                  <Monitor className="w-3.5 h-3.5" />
                  <span>Web (Desktop)</span>
                </button>
              </div>

              <Link
                to={cmsSubTab === 'product' ? productPreviewUrl : storePublicUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#6C4CF1] bg-[#F4F1FE] hover:bg-[#EEE9FF] px-4 py-2 rounded-2xl transition-all cursor-pointer no-underline"
              >
                <span>Aperçu réel</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Main 2-Column CMS Studio: Left Controls, Right Real-Time Simulator */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* ================================================================= */}
            {/* LEFT COLUMN: CMS CONTROLS & FORM CONFIGURATION                    */}
            {/* ================================================================= */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              {/* SUB-TAB 1: FICHE PRODUIT CONTROLS */}
              {cmsSubTab === 'product' && (
                <div className="bg-white rounded-3xl p-6 sm:p-7 shadow-kolix border border-[#E2DCF8]/60 flex flex-col gap-6">
                  {/* Header info */}
                  <div className="flex flex-wrap justify-between items-start gap-3">
                    <div>
                      <span className="text-xs font-bold text-[#6C4CF1] uppercase tracking-wider block">
                        Modèle CMS interactif
                      </span>
                      <h3 className="text-xl sm:text-2xl font-extrabold text-[#241D5E] mt-0.5">
                        Personnalisation de la fiche produit
                      </h3>
                      <p className="text-xs sm:text-sm text-[#5E5A70] mt-1 font-medium">
                        Ajustez l’apparence, activez les sections stratégiques et personnalisez le formulaire COD.
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#E8F8F0] text-[#1E7E51] flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
                        Synchronisé en direct
                      </span>
                    </div>
                  </div>

                  {/* Product Target Selector */}
                  <div className="bg-[#FAF8FF] p-4 rounded-2xl border border-[#E2DCF8] flex flex-col gap-2">
                    <label className="text-xs font-extrabold text-[#241D5E] flex items-center gap-1.5">
                      <ShoppingBag className="w-4 h-4 text-[#6C4CF1]" />
                      <span>Produit cible à personnaliser</span>
                    </label>
                    <select
                      value={selectedProductId}
                      onChange={(e) => setSelectedProductId(e.target.value)}
                      className="w-full bg-white border border-[#E2DCF8] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-bold text-[#16131F] focus:outline-none focus:ring-2 focus:ring-[#6C4CF1]/20"
                    >
                      {currentProducts.length > 0 ? (
                        currentProducts.map(p => (
                          <option key={p.id} value={p.id}>
                            {p.name} — {p.price.toLocaleString('fr-FR')} FCFA ({p.stockQuantity} en stock)
                          </option>
                        ))
                      ) : (
                        <option value="">Fiche produit par défaut (BlendGo Mixeur 400ml)</option>
                      )}
                    </select>
                    <span className="text-[11px] text-[#5E5A70]">
                      {currentProducts.length > 0 
                        ? 'Les modifications sont appliquées directement sur les données réelles du produit sélectionné.'
                        : 'Aucun produit spécifique trouvé : personnalisation appliquée sur la fiche exemple standard.'}
                    </span>
                  </div>

                  {/* Media Uploads: Logo & Promo Banner */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Logo Dropzone / Input */}
                    <div className="flex flex-col gap-2 p-4 rounded-2xl bg-[#FAF8FF] border border-[#E2DCF8]">
                      <span className="text-xs font-extrabold text-[#241D5E] flex items-center gap-1.5">
                        <ImageIcon className="w-4 h-4 text-[#6C4CF1]" />
                        <span>Téléverser le logo</span>
                      </span>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={ficheLogoUrl}
                          onChange={(e) => setFicheLogoUrl(e.target.value)}
                          placeholder="URL du logo (ex: https://...)"
                          className="flex-1 bg-white border border-[#E2DCF8] rounded-xl px-3 py-2 text-xs font-semibold text-[#16131F] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const demoLogo = 'https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?w=200&auto=format&fit=crop&q=80';
                            setFicheLogoUrl(demoLogo);
                            toast.success('Logo appliqué');
                          }}
                          className="px-3 py-2 text-xs font-bold rounded-xl bg-white border border-[#E2DCF8] text-[#6C4CF1] hover:bg-[#F4F1FE] transition-colors cursor-pointer shrink-0"
                          title="Utiliser un logo exemple"
                        >
                          <Upload className="w-3.5 h-3.5 inline mr-1" />
                          <span>Exemple</span>
                        </button>
                      </div>
                      {ficheLogoUrl && (
                        <div className="mt-1 flex items-center gap-2">
                          <img src={ficheLogoUrl} alt="Logo" className="w-8 h-8 rounded-lg object-contain bg-white border border-[#E2DCF8]" />
                          <span className="text-[11px] text-[#1E7E51] font-bold">Logo actif</span>
                        </div>
                      )}
                    </div>

                    {/* Banner Promo Dropzone / Input */}
                    <div className="flex flex-col gap-2 p-4 rounded-2xl bg-[#FAF8FF] border border-[#E2DCF8]">
                      <span className="text-xs font-extrabold text-[#241D5E] flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-[#6C4CF1]" />
                        <span>Bannière promotionnelle (1200×400)</span>
                      </span>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={ficheBannerUrl}
                          onChange={(e) => setFicheBannerUrl(e.target.value)}
                          placeholder="URL de la bannière (1200×400)"
                          className="flex-1 bg-white border border-[#E2DCF8] rounded-xl px-3 py-2 text-xs font-semibold text-[#16131F] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const demoBanner = 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1200&auto=format&fit=crop&q=80';
                            setFicheBannerUrl(demoBanner);
                            toast.success('Bannière promo appliquée');
                          }}
                          className="px-3 py-2 text-xs font-bold rounded-xl bg-white border border-[#E2DCF8] text-[#6C4CF1] hover:bg-[#F4F1FE] transition-colors cursor-pointer shrink-0"
                          title="Utiliser une bannière exemple"
                        >
                          <Upload className="w-3.5 h-3.5 inline mr-1" />
                          <span>Exemple</span>
                        </button>
                      </div>
                      {ficheBannerUrl && (
                        <div className="mt-1 flex items-center gap-2">
                          <img src={ficheBannerUrl} alt="Bannière" className="h-6 w-16 rounded object-cover border border-[#E2DCF8]" />
                          <span className="text-[11px] text-[#1E7E51] font-bold">Bannière active</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Primary Color Palette */}
                  <div className="flex flex-col gap-2.5">
                    <label className="text-xs font-extrabold text-[#241D5E] flex items-center justify-between">
                      <span>Couleur principale de la fiche</span>
                      <span className="font-mono text-xs text-[#5E5A70]">{fichePrimaryColor}</span>
                    </label>
                    <div className="flex flex-wrap items-center gap-3">
                      {colorSwatches.map(swatch => {
                        const isSelected = fichePrimaryColor.toLowerCase() === swatch.hex.toLowerCase();
                        return (
                          <button
                            key={swatch.hex}
                            type="button"
                            onClick={() => {
                              setFichePrimaryColor(swatch.hex);
                              setOrderButtonColor(swatch.hex);
                            }}
                            title={swatch.name}
                            style={{ backgroundColor: swatch.hex }}
                            className={cn(
                              'w-10 h-10 rounded-2xl transition-all cursor-pointer relative shadow-sm',
                              isSelected && 'scale-110 ring-4 ring-offset-2 ring-[#6C4CF1]/30'
                            )}
                          >
                            {isSelected && <Check className="w-4 h-4 text-white absolute inset-0 m-auto" />}
                          </button>
                        );
                      })}
                      <input
                        type="color"
                        value={fichePrimaryColor}
                        onChange={(e) => {
                          setFichePrimaryColor(e.target.value);
                          setOrderButtonColor(e.target.value);
                        }}
                        className="w-10 h-10 rounded-2xl border border-[#E2DCF8] cursor-pointer p-0.5 bg-white"
                        title="Couleur personnalisée"
                      />
                    </div>
                  </div>

                  {/* Sections de la fiche produit (6 toggles) */}
                  <div className="flex flex-col gap-3">
                    <span className="text-xs font-extrabold text-[#241D5E] uppercase tracking-wider">
                      Sections actives de la fiche produit
                    </span>

                    {/* Section 1: Galerie */}
                    <div className="p-4 bg-[#FAF8FF] rounded-2xl border border-[#E2DCF8] flex items-center justify-between gap-3">
                      <div>
                        <span className="font-extrabold text-sm text-[#16131F] block">
                          Galerie d’images avec badges de réduction
                        </span>
                        <span className="text-xs text-[#5E5A70]">
                          Affiche les photos haute définition avec le badge de réduction (-35%).
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setGalleryEnabled(!galleryEnabled)}
                        className={cn(
                          'px-4 py-1.5 rounded-full text-xs font-extrabold transition-all cursor-pointer',
                          galleryEnabled ? 'bg-[#E3F4EC] text-[#1E5E3F]' : 'bg-gray-200 text-gray-500'
                        )}
                      >
                        {galleryEnabled ? 'Actif' : 'Désactivé'}
                      </button>
                    </div>

                    {/* Section 2: Compte à rebours promo */}
                    <div className="p-4 bg-[#FAF8FF] rounded-2xl border border-[#E2DCF8] flex items-center justify-between gap-3">
                      <div>
                        <span className="font-extrabold text-sm text-[#16131F] block">
                          Compte à rebours promo renouvelé chaque jour
                        </span>
                        <span className="text-xs text-[#5E5A70]">
                          Crée un sentiment d’urgence d’achat avec une expiration quotidienne à minuit.
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setCountdownEnabled(!countdownEnabled)}
                        className={cn(
                          'px-4 py-1.5 rounded-full text-xs font-extrabold transition-all cursor-pointer',
                          countdownEnabled ? 'bg-[#E3F4EC] text-[#1E5E3F]' : 'bg-gray-200 text-gray-500'
                        )}
                      >
                        {countdownEnabled ? 'Actif' : 'Désactivé'}
                      </button>
                    </div>

                    {/* Section 3: Formulaire de commande COD (Pack 1, 2, 3) */}
                    <div className="p-4 sm:p-5 bg-[#FAF8FF] rounded-2xl border border-[#E2DCF8] flex flex-col gap-4">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <span className="font-extrabold text-sm text-[#16131F] block">
                            Formulaire de commande COD (Pack 1, 2, 3)
                          </span>
                          <span className="text-xs text-[#5E5A70]">
                            Personnalisez les champs demandés et le bouton de paiement à la livraison.
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setOrderFormEnabled(!orderFormEnabled)}
                          className={cn(
                            'px-4 py-1.5 rounded-full text-xs font-extrabold transition-all cursor-pointer',
                            orderFormEnabled ? 'bg-[#E3F4EC] text-[#1E5E3F]' : 'bg-gray-200 text-gray-500'
                          )}
                        >
                          {orderFormEnabled ? 'Actif' : 'Désactivé'}
                        </button>
                      </div>

                      {orderFormEnabled && (
                        <div className="bg-white p-4 rounded-xl border border-[#E2DCF8] flex flex-col gap-4 mt-1">
                          <span className="text-xs font-extrabold text-[#241D5E]">
                            Champs configurés du formulaire client :
                          </span>

                          <div className="space-y-2.5">
                            {formFields.map((field) => (
                              <div
                                key={field.id}
                                className="flex flex-wrap items-center gap-2 p-2.5 bg-[#FAF8FF] rounded-xl border border-[#E2DCF8]"
                              >
                                <input
                                  type="text"
                                  value={field.label}
                                  onChange={(e) => handleUpdateFormField(field.id, { label: e.target.value })}
                                  placeholder="Intitulé du champ"
                                  className="flex-1 min-w-[120px] bg-white border border-[#E2DCF8] rounded-lg px-2.5 py-1.5 text-xs font-bold text-[#16131F]"
                                />
                                <input
                                  type="text"
                                  value={field.placeholder}
                                  onChange={(e) => handleUpdateFormField(field.id, { placeholder: e.target.value })}
                                  placeholder="Placeholder / Texte indicatif"
                                  className="flex-1 min-w-[140px] bg-white border border-[#E2DCF8] rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#5E5A70]"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleUpdateFormField(field.id, { required: !field.required })}
                                  className={cn(
                                    'px-2.5 py-1 rounded-lg text-[10px] font-extrabold transition-colors cursor-pointer',
                                    field.required ? 'bg-[#FAF0DC] text-[#9A6216]' : 'bg-gray-100 text-gray-500'
                                  )}
                                  title="Basculer obligatoire / facultatif"
                                >
                                  {field.required ? 'Obligatoire' : 'Facultatif'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveFormField(field.id)}
                                  className="w-7 h-7 rounded-lg text-rose-500 hover:bg-rose-50 flex items-center justify-center transition-colors cursor-pointer"
                                  title="Supprimer ce champ"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>

                          {/* Ajouter un nouveau champ personnalisé */}
                          <div className="pt-2 border-t border-[#F0EDFB] flex flex-wrap items-center gap-2">
                            <input
                              type="text"
                              value={newFieldLabel}
                              onChange={(e) => setNewFieldLabel(e.target.value)}
                              placeholder="Nom du nouveau champ (ex: Taille / Pointure)"
                              className="flex-1 min-w-[140px] bg-[#FAF8FF] border border-[#E2DCF8] rounded-xl px-3 py-2 text-xs font-semibold"
                            />
                            <input
                              type="text"
                              value={newFieldPlaceholder}
                              onChange={(e) => setNewFieldPlaceholder(e.target.value)}
                              placeholder="Placeholder indicatif"
                              className="flex-1 min-w-[140px] bg-[#FAF8FF] border border-[#E2DCF8] rounded-xl px-3 py-2 text-xs font-medium"
                            />
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={handleAddFormField}
                              className="rounded-xl text-xs font-bold gap-1 py-2 px-3 bg-white text-[#6C4CF1] border-[#C5B8F9] hover:bg-[#F4F1FE]"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Ajouter champ</span>
                            </Button>
                          </div>

                          {/* Personnalisation du bouton de commande COD */}
                          <div className="pt-3 border-t border-[#F0EDFB] flex flex-col gap-2.5">
                            <label className="text-xs font-extrabold text-[#241D5E]">
                              Texte et couleur du bouton d’action COD
                            </label>
                            <div className="flex flex-wrap items-center gap-2">
                              <input
                                type="text"
                                value={orderButtonText}
                                onChange={(e) => setOrderButtonText(e.target.value)}
                                placeholder="Texte du bouton (ex: Commander et payer à la livraison)"
                                className="flex-1 min-w-[200px] bg-[#FAF8FF] border border-[#E2DCF8] rounded-xl px-3 py-2 text-xs font-bold text-[#16131F]"
                              />
                              <div className="flex items-center gap-1.5">
                                {colorSwatches.map(sw => (
                                  <button
                                    key={sw.hex}
                                    type="button"
                                    onClick={() => setOrderButtonColor(sw.hex)}
                                    style={{ backgroundColor: sw.hex }}
                                    className={cn(
                                      'w-7 h-7 rounded-lg transition-transform cursor-pointer',
                                      orderButtonColor.toLowerCase() === sw.hex.toLowerCase() && 'ring-2 ring-offset-1 ring-[#6C4CF1] scale-110'
                                    )}
                                    title={sw.name}
                                  />
                                ))}
                                <input
                                  type="color"
                                  value={orderButtonColor}
                                  onChange={(e) => setOrderButtonColor(e.target.value)}
                                  className="w-7 h-7 rounded-lg border border-[#E2DCF8] cursor-pointer p-0.5 bg-white"
                                  title="Couleur bouton personnalisée"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Section 4: Bénéfices & Caractéristiques */}
                    <div className="p-4 bg-[#FAF8FF] rounded-2xl border border-[#E2DCF8] flex flex-col gap-3">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <span className="font-extrabold text-sm text-[#16131F] block">
                            Bénéfices & caractéristiques techniques
                          </span>
                          <span className="text-xs text-[#5E5A70]">
                            Met en valeur la proposition de valeur et les points forts du produit.
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setBenefitsEnabled(!benefitsEnabled)}
                          className={cn(
                            'px-4 py-1.5 rounded-full text-xs font-extrabold transition-all cursor-pointer',
                            benefitsEnabled ? 'bg-[#E3F4EC] text-[#1E5E3F]' : 'bg-gray-200 text-gray-500'
                          )}
                        >
                          {benefitsEnabled ? 'Actif' : 'Désactivé'}
                        </button>
                      </div>

                      {benefitsEnabled && (
                        <div className="bg-white p-3.5 rounded-xl border border-[#E2DCF8] flex flex-col gap-2 mt-1">
                          <input
                            type="text"
                            value={benefitsTitle}
                            onChange={(e) => setBenefitsTitle(e.target.value)}
                            placeholder="Titre de la section"
                            className="bg-[#FAF8FF] border border-[#E2DCF8] rounded-xl px-3 py-2 text-xs font-bold text-[#16131F]"
                          />
                          <textarea
                            value={benefitsText}
                            onChange={(e) => setBenefitsText(e.target.value)}
                            placeholder="Description des caractéristiques majeures..."
                            rows={2}
                            className="bg-[#FAF8FF] border border-[#E2DCF8] rounded-xl p-3 text-xs font-medium text-[#5E5A70] resize-none"
                          />
                        </div>
                      )}
                    </div>

                    {/* Section 5: Témoignages & Avis clients vérifiés */}
                    <div className="p-4 bg-[#FAF8FF] rounded-2xl border border-[#E2DCF8] flex items-center justify-between gap-3">
                      <div>
                        <span className="font-extrabold text-sm text-[#16131F] block">
                          Témoignages & avis clients vérifiés
                        </span>
                        <span className="text-xs text-[#5E5A70]">
                          Affiche les retours d'expérience positifs avec note 5 étoiles et preuve d'achat.
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setReviewsEnabled(!reviewsEnabled)}
                        className={cn(
                          'px-4 py-1.5 rounded-full text-xs font-extrabold transition-all cursor-pointer',
                          reviewsEnabled ? 'bg-[#E3F4EC] text-[#1E5E3F]' : 'bg-gray-200 text-gray-500'
                        )}
                      >
                        {reviewsEnabled ? 'Actif' : 'Désactivé'}
                      </button>
                    </div>

                    {/* Section 6: FAQ déroulante */}
                    <div className="p-4 bg-[#FAF8FF] rounded-2xl border border-[#E2DCF8] flex items-center justify-between gap-3">
                      <div>
                        <span className="font-extrabold text-sm text-[#16131F] block">
                          Foire aux questions (FAQ déroulante)
                        </span>
                        <span className="text-xs text-[#5E5A70]">
                          Répond aux interrogations fréquentes sur le paiement à la livraison et la garantie.
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setFaqEnabled(!faqEnabled)}
                        className={cn(
                          'px-4 py-1.5 rounded-full text-xs font-extrabold transition-all cursor-pointer',
                          faqEnabled ? 'bg-[#E3F4EC] text-[#1E5E3F]' : 'bg-gray-200 text-gray-500'
                        )}
                      >
                        {faqEnabled ? 'Actif' : 'Désactivé'}
                      </button>
                    </div>
                  </div>

                  {/* Bouton de Publication Fiche Produit */}
                  <div className="pt-2 flex items-center justify-between gap-3 border-t border-[#F0EDFB]">
                    <span className="text-xs text-[#5E5A70]">
                      En publiant, votre fiche produit est immédiatement mise à jour en ligne pour vos campagnes.
                    </span>
                    <Button
                      variant="primary"
                      onClick={handlePublishProductFiche}
                      disabled={isPublishingProduct}
                      className="rounded-2xl px-6 font-extrabold shadow-kolix-cta shrink-0"
                    >
                      {isPublishingProduct ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin mr-2" />
                          <span>Publication...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-4 h-4 mr-2" />
                          <span>Publier la fiche produit</span>
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              )}

              {/* SUB-TAB 2: BOUTIQUE VITRINE CONTROLS */}
              {cmsSubTab === 'store' && (
                <div className="bg-white rounded-3xl p-6 sm:p-7 shadow-kolix border border-[#E2DCF8]/60 flex flex-col gap-6">
                  {/* Header info */}
                  <div className="flex flex-wrap justify-between items-start gap-3">
                    <div>
                      <span className="text-xs font-bold text-[#6C4CF1] uppercase tracking-wider block">
                        CMS Vitrine & Identité de Marque
                      </span>
                      <h3 className="text-xl sm:text-2xl font-extrabold text-[#241D5E] mt-0.5">
                        Personnaliser la boutique
                      </h3>
                      <p className="text-xs sm:text-sm text-[#5E5A70] mt-1 font-medium">
                        Modifiez le nom public, le slogan, la couverture et les sections d’accueil de votre vitrine en ligne.
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#E8F8F0] text-[#1E7E51] flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
                        Vitrine en ligne
                      </span>
                    </div>
                  </div>

                  {/* Store Name, Slogan & WhatsApp */}
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-extrabold text-[#241D5E]">
                        Nom public de la boutique
                      </label>
                      <input
                        type="text"
                        value={storeShopName}
                        onChange={(e) => setStoreShopName(e.target.value)}
                        placeholder="Ex: Soum Shop, Abidjan Élégance..."
                        className="bg-[#FAF8FF] border border-[#E2DCF8] rounded-2xl px-4 py-2.5 text-sm font-bold text-[#16131F] focus:outline-none focus:ring-2 focus:ring-[#6C4CF1]/20"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-extrabold text-[#241D5E]">
                        Slogan & Description de la vitrine
                      </label>
                      <textarea
                        value={storeSlogan}
                        onChange={(e) => setStoreSlogan(e.target.value)}
                        rows={2}
                        placeholder="Description affichée sur la bannière d’accueil..."
                        className="bg-[#FAF8FF] border border-[#E2DCF8] rounded-2xl p-3 text-xs sm:text-sm font-medium text-[#16131F] resize-none focus:outline-none focus:ring-2 focus:ring-[#6C4CF1]/20"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-extrabold text-[#241D5E]">
                        Numéro WhatsApp commercial COD
                      </label>
                      <div className="flex items-center bg-[#FAF8FF] border border-[#E2DCF8] rounded-2xl px-4 py-2.5">
                        <MessageCircle className="w-4 h-4 text-[#10B981] mr-2 shrink-0" />
                        <input
                          type="text"
                          value={storeWhatsapp}
                          onChange={(e) => setStoreWhatsapp(e.target.value)}
                          placeholder="Ex: 2250708091011"
                          className="bg-transparent flex-1 text-sm font-bold text-[#16131F] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Media: Logo & Cover Banner 1200x380 */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Logo boutique */}
                    <div className="flex flex-col gap-2 p-4 rounded-2xl bg-[#FAF8FF] border border-[#E2DCF8]">
                      <span className="text-xs font-extrabold text-[#241D5E] flex items-center gap-1.5">
                        <ImageIcon className="w-4 h-4 text-[#6C4CF1]" />
                        <span>Logo de la boutique</span>
                      </span>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={storeLogoUrl}
                          onChange={(e) => setStoreLogoUrl(e.target.value)}
                          placeholder="URL du logo"
                          className="flex-1 bg-white border border-[#E2DCF8] rounded-xl px-3 py-2 text-xs font-semibold text-[#16131F] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const demo = 'https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?w=200&auto=format&fit=crop&q=80';
                            setStoreLogoUrl(demo);
                            toast.success('Logo appliqué');
                          }}
                          className="px-3 py-2 text-xs font-bold rounded-xl bg-white border border-[#E2DCF8] text-[#6C4CF1] hover:bg-[#F4F1FE] transition-colors cursor-pointer shrink-0"
                        >
                          <Upload className="w-3.5 h-3.5 inline mr-1" />
                          <span>Exemple</span>
                        </button>
                      </div>
                      {storeLogoUrl && (
                        <div className="mt-1 flex items-center gap-2">
                          <img src={storeLogoUrl} alt="Logo Boutique" className="w-8 h-8 rounded-lg object-contain bg-white border border-[#E2DCF8]" />
                          <span className="text-[11px] text-[#1E7E51] font-bold">Logo actif</span>
                        </div>
                      )}
                    </div>

                    {/* Couverture vitrine 1200x380 */}
                    <div className="flex flex-col gap-2 p-4 rounded-2xl bg-[#FAF8FF] border border-[#E2DCF8]">
                      <span className="text-xs font-extrabold text-[#241D5E] flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-[#6C4CF1]" />
                        <span>Image de couverture (1200×380)</span>
                      </span>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={storeBannerUrl}
                          onChange={(e) => setStoreBannerUrl(e.target.value)}
                          placeholder="URL de la couverture"
                          className="flex-1 bg-white border border-[#E2DCF8] rounded-xl px-3 py-2 text-xs font-semibold text-[#16131F] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const demoCover = 'https://images.unsplash.com/photo-1555421689-491a97ff2040?w=1200&auto=format&fit=crop&q=80';
                            setStoreBannerUrl(demoCover);
                            toast.success('Couverture appliquée');
                          }}
                          className="px-3 py-2 text-xs font-bold rounded-xl bg-white border border-[#E2DCF8] text-[#6C4CF1] hover:bg-[#F4F1FE] transition-colors cursor-pointer shrink-0"
                        >
                          <Upload className="w-3.5 h-3.5 inline mr-1" />
                          <span>Exemple</span>
                        </button>
                      </div>
                      {storeBannerUrl && (
                        <div className="mt-1 flex items-center gap-2">
                          <img src={storeBannerUrl} alt="Couverture" className="h-6 w-16 rounded object-cover border border-[#E2DCF8]" />
                          <span className="text-[11px] text-[#1E7E51] font-bold">Couverture active</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Accent Color Palette */}
                  <div className="flex flex-col gap-2.5">
                    <label className="text-xs font-extrabold text-[#241D5E] flex items-center justify-between">
                      <span>Couleur d'accent de la marque</span>
                      <span className="font-mono text-xs text-[#5E5A70]">{storePrimaryColor}</span>
                    </label>
                    <div className="flex flex-wrap items-center gap-3">
                      {colorSwatches.map(swatch => {
                        const isSelected = storePrimaryColor.toLowerCase() === swatch.hex.toLowerCase();
                        return (
                          <button
                            key={swatch.hex}
                            type="button"
                            onClick={() => setStorePrimaryColor(swatch.hex)}
                            title={swatch.name}
                            style={{ backgroundColor: swatch.hex }}
                            className={cn(
                              'w-10 h-10 rounded-2xl transition-all cursor-pointer relative shadow-sm',
                              isSelected && 'scale-110 ring-4 ring-offset-2 ring-[#6C4CF1]/30'
                            )}
                          >
                            {isSelected && <Check className="w-4 h-4 text-white absolute inset-0 m-auto" />}
                          </button>
                        );
                      })}
                      <input
                        type="color"
                        value={storePrimaryColor}
                        onChange={(e) => setStorePrimaryColor(e.target.value)}
                        className="w-10 h-10 rounded-2xl border border-[#E2DCF8] cursor-pointer p-0.5 bg-white"
                        title="Couleur personnalisée"
                      />
                    </div>
                  </div>

                  {/* Sections de la vitrine */}
                  <div className="flex flex-col gap-3">
                    <span className="text-xs font-extrabold text-[#241D5E] uppercase tracking-wider">
                      Sections actives sur la page boutique
                    </span>

                    <div className="p-4 bg-[#FAF8FF] rounded-2xl border border-[#E2DCF8] flex items-center justify-between gap-3">
                      <div>
                        <span className="font-extrabold text-sm text-[#16131F] block">
                          Bannière héro promotionnelle & description
                        </span>
                        <span className="text-xs text-[#5E5A70]">
                          Affiche l'image de couverture, le logo, le nom et le slogan d'accueil.
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStoreBannerEnabled(!storeBannerEnabled)}
                        className={cn(
                          'px-4 py-1.5 rounded-full text-xs font-extrabold transition-all cursor-pointer',
                          storeBannerEnabled ? 'bg-[#E3F4EC] text-[#1E5E3F]' : 'bg-gray-200 text-gray-500'
                        )}
                      >
                        {storeBannerEnabled ? 'Actif' : 'Désactivé'}
                      </button>
                    </div>

                    <div className="p-4 bg-[#FAF8FF] rounded-2xl border border-[#E2DCF8] flex items-center justify-between gap-3">
                      <div>
                        <span className="font-extrabold text-sm text-[#16131F] block">
                          Catalogue & grille des produits de la boutique
                        </span>
                        <span className="text-xs text-[#5E5A70]">
                          Présente l'ensemble de vos articles avec tarifs et bouton direct vers la fiche de vente.
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStoreProductsEnabled(!storeProductsEnabled)}
                        className={cn(
                          'px-4 py-1.5 rounded-full text-xs font-extrabold transition-all cursor-pointer',
                          storeProductsEnabled ? 'bg-[#E3F4EC] text-[#1E5E3F]' : 'bg-gray-200 text-gray-500'
                        )}
                      >
                        {storeProductsEnabled ? 'Actif' : 'Désactivé'}
                      </button>
                    </div>

                    <div className="p-4 bg-[#FAF8FF] rounded-2xl border border-[#E2DCF8] flex items-center justify-between gap-3">
                      <div>
                        <span className="font-extrabold text-sm text-[#16131F] block">
                          Réassurance & garanties de livraison COD
                        </span>
                        <span className="text-xs text-[#5E5A70]">
                          Bandeau de réassurance : Paiement à la livraison, livraison express et service client WhatsApp.
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStoreReassuranceEnabled(!storeReassuranceEnabled)}
                        className={cn(
                          'px-4 py-1.5 rounded-full text-xs font-extrabold transition-all cursor-pointer',
                          storeReassuranceEnabled ? 'bg-[#E3F4EC] text-[#1E5E3F]' : 'bg-gray-200 text-gray-500'
                        )}
                      >
                        {storeReassuranceEnabled ? 'Actif' : 'Désactivé'}
                      </button>
                    </div>
                  </div>

                  {/* Bouton de Publication Boutique */}
                  <div className="pt-2 flex items-center justify-between gap-3 border-t border-[#F0EDFB]">
                    <span className="text-xs text-[#5E5A70]">
                      En publiant, votre vitrine est instantanément mise à jour pour vos visiteurs.
                    </span>
                    <Button
                      variant="primary"
                      onClick={handlePublishStore}
                      disabled={isPublishingStore}
                      className="rounded-2xl px-6 font-extrabold shadow-kolix-cta shrink-0"
                    >
                      {isPublishingStore ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin mr-2" />
                          <span>Publication...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-4 h-4 mr-2" />
                          <span>Publier la boutique</span>
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* ================================================================= */}
            {/* RIGHT COLUMN: INTERACTIVE LIVE SIMULATOR (MOBILE & DESKTOP)       */}
            {/* ================================================================= */}
            <div className="lg:col-span-5 flex flex-col items-center gap-3 w-full sticky top-4">
              <div className="flex items-center justify-between w-full px-2">
                <span className="text-xs font-extrabold text-[#5E5A70] uppercase tracking-wider flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
                  Aperçu en temps réel ({previewDevice === 'mobile' ? 'Smartphone COD' : 'Web Desktop'})
                </span>
                <span className="text-[11px] font-bold text-[#6C4CF1]">
                  {cmsSubTab === 'product' ? 'Fiche Produit' : 'Vitrine Boutique'}
                </span>
              </div>

              {/* SIMULATOR FRAME: MOBILE SMARTPHONE MODE */}
              {previewDevice === 'mobile' ? (
                <div className="w-full max-w-[340px] bg-[#16131F] rounded-[48px] p-3 shadow-2xl border-4 border-[#3A3647]">
                  {/* Phone Speaker & Notch */}
                  <div className="flex justify-center mb-2">
                    <div className="w-20 h-4 bg-[#231C33] rounded-full flex items-center justify-center gap-2">
                      <div className="w-8 h-1.5 bg-[#3B3252] rounded-full" />
                      <div className="w-2 h-2 bg-[#10B981]/60 rounded-full" />
                    </div>
                  </div>

                  {/* Inner Phone Screen Content */}
                  <div className="bg-[#FBFAFE] rounded-[36px] overflow-hidden flex flex-col max-h-[620px] overflow-y-auto scrollbar-thin text-xs text-[#16131F]">
                    {/* Simulated Sub-Tab: Product Fiche in Mobile Frame */}
                    {cmsSubTab === 'product' ? (
                      <div>
                        {/* Phone Header */}
                        <div className="px-3.5 py-2.5 bg-[#1D1430] text-white flex justify-between items-center shrink-0 text-[10px]">
                          <div className="font-extrabold flex items-center gap-1.5">
                            {ficheLogoUrl ? (
                              <img src={ficheLogoUrl} alt="Logo" className="w-4 h-4 rounded object-contain bg-white/20" />
                            ) : (
                              <span
                                className="w-4 h-4 rounded-md flex items-center justify-center text-[9px] text-white font-black"
                                style={{ backgroundColor: fichePrimaryColor }}
                              >
                                {(storeShopName || selectedStore?.name || 'K').charAt(0)}
                              </span>
                            )}
                            <span className="truncate max-w-[130px]">
                              {storeShopName || selectedStore?.name || 'Ma Boutique'}
                            </span>
                          </div>
                          <span className="text-[9px] text-[#C9B6F7] font-semibold">Paiement à la livraison</span>
                        </div>

                        {/* Promo Banner if configured */}
                        {ficheBannerUrl && (
                          <div className="w-full overflow-hidden bg-black">
                            <img src={ficheBannerUrl} alt="Promo" className="w-full h-20 object-cover" />
                          </div>
                        )}

                        {/* Gallery / Product Hero */}
                        {galleryEnabled && (
                          <div className="p-3 bg-[#F4F1FE] flex flex-col items-center justify-center relative">
                            <span className="absolute top-2 left-2 bg-rose-500 text-white font-black text-[9px] px-2 py-0.5 rounded-full shadow-sm">
                              -35% OFF
                            </span>
                            <div className="w-24 h-28 bg-white rounded-2xl flex items-center justify-center text-4xl shadow-sm my-2">
                              {targetProductForPreview.images && targetProductForPreview.images.length > 0 ? (
                                <img
                                  src={targetProductForPreview.images[0]}
                                  alt="Product"
                                  className="w-full h-full object-cover rounded-2xl"
                                />
                              ) : (
                                '📦'
                              )}
                            </div>
                            <span className="text-[10px] font-bold text-[#5E5A70]">Remise en main propre partout</span>
                          </div>
                        )}

                        {/* Product Title & Pricing */}
                        <div className="p-3 pb-1 border-b border-[#F0EDFB]">
                          <span className="text-[12px] font-extrabold text-[#1D1430] block">
                            {targetProductForPreview.name}
                          </span>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="font-extrabold text-sm" style={{ color: fichePrimaryColor }}>
                              {targetProductForPreview.price.toLocaleString('fr-FR')} FCFA
                            </span>
                            <span className="line-through text-gray-400 text-[10px]">
                              {(targetProductForPreview.priceOld || Math.round(targetProductForPreview.price * 1.5)).toLocaleString('fr-FR')} FCFA
                            </span>
                          </div>
                        </div>

                        {/* Daily Promo Countdown */}
                        {countdownEnabled && (
                          <div className="mx-3 my-2 p-2 rounded-xl bg-[#1D1430] text-white text-center text-[10px] flex items-center justify-center gap-1.5 shadow-sm">
                            <Clock className="w-3.5 h-3.5 text-[#EAB308] shrink-0" />
                            <span>Offre renouvelée : expire à <strong>minuit</strong> !</span>
                          </div>
                        )}

                        {/* Benefits Section */}
                        {benefitsEnabled && (
                          <div className="p-3 bg-[#FAF8FF] border-y border-[#F0EDFB] text-[10px]">
                            <span className="font-black text-[#241D5E] block mb-1">
                              {benefitsTitle}
                            </span>
                            <p className="text-gray-600 text-[9px] leading-relaxed">
                              {benefitsText}
                            </p>
                            <div className="mt-2 space-y-1 text-[9px] font-bold text-[#1E7E51]">
                              <div className="flex items-center gap-1">
                                <Check className="w-3 h-3 text-[#10B981]" />
                                <span>Inspection du colis avant tout paiement</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Check className="w-3 h-3 text-[#10B981]" />
                                <span>Garantie d'authenticité certifiée</span>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Formulaire de commande COD */}
                        {orderFormEnabled && (
                          <div className="p-3">
                            <div className="bg-white p-3 rounded-2xl border border-[#E2DCF8] shadow-sm space-y-2">
                              <div className="flex items-center justify-between pb-1 border-b border-gray-100">
                                <span className="font-extrabold text-[11px] text-[#241D5E]">
                                  Formulaire de commande COD
                                </span>
                                <span className="text-[9px] font-bold text-[#10B981]">14 restants</span>
                              </div>

                              {/* Form Fields Rendered */}
                              <div className="space-y-1.5">
                                {formFields.map((f) => (
                                  <div key={f.id} className="flex flex-col gap-0.5">
                                    <span className="text-[9px] font-bold text-gray-700">
                                      {f.label} {f.required && <span className="text-rose-500">*</span>}
                                    </span>
                                    <div className="h-6 bg-[#FAF8FF] rounded-lg border border-[#E2DCF8] text-[9px] text-gray-400 flex items-center px-2">
                                      {f.placeholder}
                                    </div>
                                  </div>
                                ))}
                              </div>

                              {/* The Action Button */}
                              <button
                                type="button"
                                className="w-full text-white text-[11px] font-black py-2.5 rounded-xl shadow-md cursor-pointer transition-transform active:scale-95 mt-1"
                                style={{ backgroundColor: orderButtonColor }}
                              >
                                {orderButtonText}
                              </button>
                              <span className="text-[8px] text-gray-400 text-center block">
                                🔒 Aucun prépaiement exigé. Vous réglez à la livraison.
                              </span>
                            </div>
                          </div>
                        )}

                        {/* Testimonials Section */}
                        {reviewsEnabled && (
                          <div className="p-3 bg-[#FAF8FF] border-t border-[#F0EDFB] text-[10px]">
                            <div className="flex items-center justify-between mb-1.5">
                              <span className="font-extrabold text-[#241D5E]">Avis vérifiés</span>
                              <div className="flex items-center gap-0.5 text-amber-500 text-[9px] font-black">
                                <Star className="w-3 h-3 fill-amber-500" />
                                <span>4.9 / 5</span>
                              </div>
                            </div>
                            <div className="bg-white p-2 rounded-xl border border-[#E2DCF8] text-[9px]">
                              <span className="font-bold block text-gray-800">Awa T. (Abidjan)</span>
                              <span className="text-gray-500">"Article conforme, livré le lendemain matin. Super !"</span>
                            </div>
                          </div>
                        )}

                        {/* FAQ Section */}
                        {faqEnabled && (
                          <div className="p-3 bg-white border-t border-[#F0EDFB] text-[10px]">
                            <span className="font-extrabold text-[#241D5E] block mb-1">Questions fréquentes</span>
                            <div className="bg-[#FAF8FF] p-2 rounded-xl border border-[#E2DCF8] text-[9px]">
                              <span className="font-bold block text-[#16131F]">Puis-je tester le produit ?</span>
                              <span className="text-gray-500">Oui, vous vérifiez votre colis avant tout paiement.</span>
                            </div>
                          </div>
                        )}

                        {/* Footer */}
                        <div className="p-2.5 bg-[#16131F] text-white text-center text-[9px]">
                          © 2026 {storeShopName || selectedStore?.name || 'Ma Boutique'} · Propulsé par Kolix COD
                        </div>
                      </div>
                    ) : (
                      /* Simulated Sub-Tab: Storefront in Mobile Frame */
                      <div>
                        {/* Store Mobile Header */}
                        <div className="px-3.5 py-2.5 bg-[#1D1430] text-white flex justify-between items-center shrink-0 text-[10px]">
                          <div className="font-extrabold flex items-center gap-1.5">
                            {storeLogoUrl ? (
                              <img src={storeLogoUrl} alt="Logo" className="w-4 h-4 rounded object-contain bg-white/20" />
                            ) : (
                              <span
                                className="w-4 h-4 rounded-md flex items-center justify-center text-[9px] text-white font-black"
                                style={{ backgroundColor: storePrimaryColor }}
                              >
                                {(storeShopName || selectedStore?.name || 'K').charAt(0)}
                              </span>
                            )}
                            <span className="truncate max-w-[130px]">
                              {storeShopName || selectedStore?.name || 'Ma Boutique'}
                            </span>
                          </div>
                          <span className="text-[9px] text-[#10B981] font-bold">WhatsApp Direct</span>
                        </div>

                        {/* Store Hero Cover */}
                        {storeBannerEnabled && (
                          <div className="relative">
                            <div className="h-24 w-full bg-linear-to-r from-[#241D5E] to-[#4B2FC9] overflow-hidden flex items-center justify-center text-white p-3">
                              {storeBannerUrl ? (
                                <img src={storeBannerUrl} alt="Couverture" className="w-full h-full object-cover" />
                              ) : (
                                <div className="text-center">
                                  <span className="font-black text-xs block text-white drop-shadow-sm">
                                    {storeShopName || selectedStore?.name || 'Boutique Officielle'}
                                  </span>
                                  <span className="text-[9px] text-white/80 line-clamp-1">
                                    {storeSlogan}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Search & Categories Bar */}
                        <div className="p-2.5 bg-white border-b border-[#F0EDFB] flex items-center gap-1 overflow-x-auto text-[9px]">
                          <span className="px-2 py-0.5 rounded-full font-bold bg-[#6C4CF1] text-white shrink-0">
                            Tous
                          </span>
                          <span className="px-2 py-0.5 rounded-full font-bold bg-gray-100 text-gray-600 shrink-0">
                            Nouveautés
                          </span>
                          <span className="px-2 py-0.5 rounded-full font-bold bg-gray-100 text-gray-600 shrink-0">
                            Promos
                          </span>
                        </div>

                        {/* Store Products Grid */}
                        {storeProductsEnabled && (
                          <div className="p-3">
                            <span className="text-[11px] font-black text-[#241D5E] block mb-2">
                              Nos Produits Disponibles
                            </span>
                            <div className="grid grid-cols-2 gap-2">
                              {(currentProducts.length > 0 ? currentProducts.slice(0, 4) : [targetProductForPreview]).map((prod) => (
                                <div
                                  key={prod.id}
                                  className="bg-white rounded-xl p-2 border border-[#E2DCF8] shadow-xs flex flex-col justify-between"
                                >
                                  <div className="h-16 rounded-lg bg-[#FAF8FF] flex items-center justify-center text-2xl mb-1.5 overflow-hidden">
                                    {prod.images && prod.images.length > 0 ? (
                                      <img src={prod.images[0]} alt={prod.name} className="w-full h-full object-cover" />
                                    ) : (
                                      '📦'
                                    )}
                                  </div>
                                  <span className="font-extrabold text-[10px] text-[#16131F] line-clamp-1">
                                    {prod.name}
                                  </span>
                                  <span className="font-black text-[10px] mt-0.5" style={{ color: storePrimaryColor }}>
                                    {prod.price.toLocaleString('fr-FR')} F
                                  </span>
                                  <button
                                    type="button"
                                    className="w-full text-white text-[9px] font-black py-1 rounded-lg mt-1.5 transition-transform cursor-pointer"
                                    style={{ backgroundColor: storePrimaryColor }}
                                  >
                                    Voir la fiche
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Reassurance Section */}
                        {storeReassuranceEnabled && (
                          <div className="p-3 bg-[#FAF8FF] border-t border-[#F0EDFB] grid grid-cols-3 gap-1 text-center text-[8px]">
                            <div className="bg-white p-1.5 rounded-lg border border-[#E2DCF8]">
                              <span className="block text-sm">💵</span>
                              <span className="font-bold text-[#16131F]">Payer à la livraison</span>
                            </div>
                            <div className="bg-white p-1.5 rounded-lg border border-[#E2DCF8]">
                              <span className="block text-sm">🚀</span>
                              <span className="font-bold text-[#16131F]">Livraison 24h</span>
                            </div>
                            <div className="bg-white p-1.5 rounded-lg border border-[#E2DCF8]">
                              <span className="block text-sm">💬</span>
                              <span className="font-bold text-[#16131F]">SAV WhatsApp</span>
                            </div>
                          </div>
                        )}

                        {/* Footer */}
                        <div className="p-2.5 bg-[#16131F] text-white text-center text-[9px]">
                          © 2026 {storeShopName || selectedStore?.name || 'Ma Boutique'} · Vitrine Kolix COD
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                /* SIMULATOR FRAME: DESKTOP WEB BROWSER MODE */
                <div className="w-full bg-[#16131F] rounded-2xl p-3 shadow-2xl border border-[#3A3647]">
                  {/* Browser Window Header */}
                  <div className="flex items-center gap-2 mb-2 pb-1.5 border-b border-[#2C263B]">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                      <div className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    </div>
                    <div className="flex-1 bg-[#231C33] rounded-lg px-3 py-1 text-[10px] text-gray-300 font-mono flex items-center justify-between">
                      <span className="truncate">
                        https://{selectedStore?.domain || 'maboutique.kolix.shop'}
                        {cmsSubTab === 'product' ? `?product=${targetProductForPreview.slug || targetProductForPreview.id}` : ''}
                      </span>
                      <span className="text-[9px] text-[#10B981] font-bold">🔒 Sécurisé SSL</span>
                    </div>
                  </div>

                  {/* Desktop Content Viewport */}
                  <div className="bg-[#FAF9FE] rounded-xl overflow-hidden flex flex-col max-h-[600px] overflow-y-auto scrollbar-thin text-xs text-[#16131F]">
                    {cmsSubTab === 'product' ? (
                      /* Desktop Product Fiche View */
                      <div className="p-4 sm:p-5 flex flex-col gap-4">
                        {/* Top bar */}
                        <div className="flex items-center justify-between pb-3 border-b border-gray-200">
                          <div className="flex items-center gap-2">
                            {ficheLogoUrl ? (
                              <img src={ficheLogoUrl} alt="Logo" className="w-6 h-6 rounded object-contain" />
                            ) : (
                              <span
                                className="w-6 h-6 rounded-lg text-white font-black flex items-center justify-center text-xs"
                                style={{ backgroundColor: fichePrimaryColor }}
                              >
                                {(storeShopName || selectedStore?.name || 'K').charAt(0)}
                              </span>
                            )}
                            <span className="font-extrabold text-sm text-[#16131F]">
                              {storeShopName || selectedStore?.name || 'Ma Boutique'}
                            </span>
                          </div>
                          <span className="text-xs font-bold text-[#1E7E51] bg-[#E8F8F0] px-3 py-1 rounded-full">
                            Livraison Gratuite & Paiement COD
                          </span>
                        </div>

                        {/* Banner */}
                        {ficheBannerUrl && (
                          <div className="w-full rounded-xl overflow-hidden">
                            <img src={ficheBannerUrl} alt="Bannière" className="w-full h-32 object-cover rounded-xl" />
                          </div>
                        )}

                        {/* 2-Column Product Layout */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                          {/* Left: Gallery & Info */}
                          <div className="flex flex-col gap-3">
                            {galleryEnabled && (
                              <div className="bg-white rounded-2xl p-4 border border-[#E2DCF8] flex flex-col items-center justify-center relative">
                                <span className="absolute top-3 left-3 bg-rose-500 text-white font-black text-[10px] px-2.5 py-0.5 rounded-full shadow-sm">
                                  -35% RÉDUCTION
                                </span>
                                <div className="w-40 h-40 bg-[#FAF8FF] rounded-2xl flex items-center justify-center text-5xl shadow-inner my-2">
                                  {targetProductForPreview.images && targetProductForPreview.images.length > 0 ? (
                                    <img src={targetProductForPreview.images[0]} alt="Produit" className="w-full h-full object-cover rounded-2xl" />
                                  ) : (
                                    '📦'
                                  )}
                                </div>
                              </div>
                            )}

                            {benefitsEnabled && (
                              <div className="bg-white p-3.5 rounded-2xl border border-[#E2DCF8]">
                                <span className="font-extrabold text-xs text-[#241D5E] block mb-1">
                                  {benefitsTitle}
                                </span>
                                <p className="text-[11px] text-gray-600 leading-relaxed">
                                  {benefitsText}
                                </p>
                              </div>
                            )}
                          </div>

                          {/* Right: Details & Order Form */}
                          <div className="flex flex-col gap-3">
                            <div>
                              <h4 className="text-base font-extrabold text-[#16131F]">
                                {targetProductForPreview.name}
                              </h4>
                              <div className="flex items-center gap-2 mt-1">
                                <span className="font-black text-base" style={{ color: fichePrimaryColor }}>
                                  {targetProductForPreview.price.toLocaleString('fr-FR')} FCFA
                                </span>
                                <span className="line-through text-gray-400 text-xs">
                                  {(targetProductForPreview.priceOld || Math.round(targetProductForPreview.price * 1.5)).toLocaleString('fr-FR')} FCFA
                                </span>
                              </div>
                            </div>

                            {countdownEnabled && (
                              <div className="p-2.5 rounded-xl bg-[#1D1430] text-white text-xs flex items-center gap-2">
                                <Clock className="w-4 h-4 text-amber-400" />
                                <span>Offre flash renouvelée chaque jour : Expire à minuit !</span>
                              </div>
                            )}

                            {orderFormEnabled && (
                              <div className="bg-white p-4 rounded-2xl border border-[#E2DCF8] shadow-sm space-y-2.5">
                                <span className="font-extrabold text-xs text-[#241D5E] block">
                                  Commander – Paiement à la livraison
                                </span>
                                <div className="space-y-1.5">
                                  {formFields.map(f => (
                                    <div key={f.id} className="flex flex-col gap-0.5">
                                      <span className="text-[10px] font-bold text-gray-700">
                                        {f.label} {f.required && <span className="text-rose-500">*</span>}
                                      </span>
                                      <div className="h-7 bg-[#FAF8FF] rounded-lg border border-[#E2DCF8] text-[10px] text-gray-400 flex items-center px-2.5">
                                        {f.placeholder}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                                <button
                                  type="button"
                                  className="w-full text-white text-xs font-black py-2.5 rounded-xl shadow-md cursor-pointer transition-transform"
                                  style={{ backgroundColor: orderButtonColor }}
                                >
                                  {orderButtonText}
                                </button>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Footer */}
                        <div className="p-3 bg-[#16131F] text-white text-center text-xs rounded-xl mt-2">
                          © 2026 {storeShopName || selectedStore?.name || 'Ma Boutique'} · Propulsé par Kolix COD
                        </div>
                      </div>
                    ) : (
                      /* Desktop Storefront View */
                      <div className="p-4 sm:p-5 flex flex-col gap-4">
                        {/* Store Nav */}
                        <div className="flex items-center justify-between pb-3 border-b border-gray-200">
                          <div className="flex items-center gap-2.5">
                            {storeLogoUrl ? (
                              <img src={storeLogoUrl} alt="Logo" className="w-8 h-8 rounded-lg object-contain" />
                            ) : (
                              <span
                                className="w-8 h-8 rounded-xl text-white font-black flex items-center justify-center text-sm"
                                style={{ backgroundColor: storePrimaryColor }}
                              >
                                {(storeShopName || selectedStore?.name || 'K').charAt(0)}
                              </span>
                            )}
                            <div>
                              <h4 className="font-extrabold text-sm text-[#16131F]">
                                {storeShopName || selectedStore?.name || 'Ma Boutique'}
                              </h4>
                              <span className="text-[10px] text-gray-500">Boutique Officielle</span>
                            </div>
                          </div>
                          <span className="text-xs font-bold text-[#10B981] bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                            WhatsApp : {storeWhatsapp}
                          </span>
                        </div>

                        {/* Cover Hero */}
                        {storeBannerEnabled && (
                          <div className="w-full h-36 rounded-2xl overflow-hidden bg-linear-to-r from-[#241D5E] to-[#6C4CF1] flex items-center justify-center p-4 text-white text-center">
                            {storeBannerUrl ? (
                              <img src={storeBannerUrl} alt="Couverture" className="w-full h-full object-cover" />
                            ) : (
                              <div>
                                <h3 className="text-lg font-black">{storeShopName || selectedStore?.name}</h3>
                                <p className="text-xs text-white/80 max-w-md mt-1">{storeSlogan}</p>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Products Grid */}
                        {storeProductsEnabled && (
                          <div className="flex flex-col gap-3">
                            <span className="font-extrabold text-sm text-[#241D5E]">
                              Tous nos articles disponibles
                            </span>
                            <div className="grid grid-cols-3 gap-3">
                              {(currentProducts.length > 0 ? currentProducts.slice(0, 3) : [targetProductForPreview]).map(prod => (
                                <div key={prod.id} className="bg-white p-3 rounded-2xl border border-[#E2DCF8] flex flex-col justify-between">
                                  <div className="h-24 bg-[#FAF8FF] rounded-xl flex items-center justify-center text-3xl mb-2">
                                    {prod.images && prod.images.length > 0 ? (
                                      <img src={prod.images[0]} alt={prod.name} className="w-full h-full object-cover rounded-xl" />
                                    ) : (
                                      '📦'
                                    )}
                                  </div>
                                  <span className="font-extrabold text-xs text-[#16131F] line-clamp-1">{prod.name}</span>
                                  <span className="font-black text-xs mt-0.5" style={{ color: storePrimaryColor }}>
                                    {prod.price.toLocaleString('fr-FR')} FCFA
                                  </span>
                                  <button
                                    type="button"
                                    className="w-full text-white text-xs font-bold py-1.5 rounded-xl mt-2 cursor-pointer"
                                    style={{ backgroundColor: storePrimaryColor }}
                                  >
                                    Voir la fiche
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Reassurance */}
                        {storeReassuranceEnabled && (
                          <div className="grid grid-cols-3 gap-3 p-3 bg-white rounded-2xl border border-[#E2DCF8] text-center text-xs">
                            <div>
                              <span className="text-base block">💵</span>
                              <span className="font-bold text-[#16131F]">Paiement à la livraison</span>
                            </div>
                            <div>
                              <span className="text-base block">🚚</span>
                              <span className="font-bold text-[#16131F]">Livraison Express 24h</span>
                            </div>
                            <div>
                              <span className="text-base block">🛡️</span>
                              <span className="font-bold text-[#16131F]">Garantie Satisfait</span>
                            </div>
                          </div>
                        )}

                        {/* Footer */}
                        <div className="p-3 bg-[#16131F] text-white text-center text-xs rounded-xl">
                          © 2026 {storeShopName || selectedStore?.name} · Vitrine Kolix COD
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: DOMAINE & FORMULAIRE COD                                           */}
      {/* ========================================================================= */}
      {activeTab === 'domains' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start max-w-5xl">
          {/* Domain configuration card */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-kolix border border-[#E2DCF8]/60 flex flex-col gap-5">
            <div>
              <h3 className="text-xl font-extrabold text-[#241D5E]">Nom de domaine</h3>
              <p className="text-xs sm:text-sm text-[#5E5A70] mt-1">
                Connectez votre propre nom de domaine (.ci, .com, .shop) pour renforcer la crédibilité de votre boutique.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              {!isEditingDomain ? (
                <div className="p-4 rounded-2xl bg-[#F4F1FE] flex items-center justify-between">
                  <div>
                    <span className="text-xs text-[#5E5A70]">Sous-domaine par défaut Kolix</span>
                    <div className="font-extrabold text-sm text-[#241D5E]">
                      https://{selectedStore?.domain || 'maboutique.kolix.shop'}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleStartEditDomain}
                      className="rounded-xl text-xs gap-1 py-1.5 px-3 bg-white border-[#C5B8F9] text-[#6C4CF1] hover:bg-[#F4F1FE]"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Modifier le lien</span>
                    </Button>
                    <Badge variant="optimal">Actif & SSL</Badge>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-white border-2 border-[#6C4CF1] flex flex-col gap-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#6C4CF1] uppercase tracking-wider">
                      Modifier le lien de votre boutique
                    </span>
                    <button 
                      type="button" 
                      onClick={() => setIsEditingDomain(false)}
                      className="text-gray-400 hover:text-gray-600 text-xs p-1"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center flex-1 bg-[#FAF8FF] border border-[#E2DCF8] rounded-xl px-2.5 py-2 text-xs">
                      <span className="text-[#8B869C] font-semibold select-none">https://</span>
                      <input
                        type="text"
                        value={editDomainInput}
                        onChange={(e) => setEditDomainInput(e.target.value.toLowerCase().replace(/[^a-z0-9\-]/g, ''))}
                        placeholder="nom-boutique"
                        className="bg-transparent flex-1 font-bold text-[#16131F] focus:outline-none px-1"
                        autoFocus
                      />
                      <span className="text-[#6C4CF1] font-bold select-none">.kolix.shop</span>
                    </div>
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={isSavingKolixDomain || !editDomainInput.trim()}
                      onClick={handleSaveKolixDomain}
                      className="rounded-xl text-xs py-2 px-3 shadow-sm"
                    >
                      {isSavingKolixDomain ? 'Enregistrement...' : 'Enregistrer le lien'}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setIsEditingDomain(false)}
                      className="rounded-xl text-xs py-2 px-2"
                    >
                      Annuler
                    </Button>
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-2 mt-2">
                <span className="text-xs font-bold text-[#16131F]">Domaine personnalisé</span>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customDomainInput}
                    onChange={(e) => setCustomDomainInput(e.target.value)}
                    placeholder="Ex: www.maboutique.ci"
                    className="flex-1 min-h-[46px] rounded-2xl bg-white border border-[#E2DCF8] px-4 text-sm font-semibold"
                  />
                  <Button
                    variant="primary"
                    disabled={isSavingDomain}
                    onClick={handleSaveCustomDomain}
                    className="rounded-2xl"
                  >
                    {isSavingDomain ? 'Liaison...' : 'Lier le domaine'}
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* COD Form Fields configuration */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-kolix border border-[#E2DCF8]/60 flex flex-col gap-5">
            <div>
              <h3 className="text-xl font-extrabold text-[#241D5E]">Formulaire de commande COD</h3>
              <p className="text-xs sm:text-sm text-[#5E5A70] mt-1">
                Configurez les champs demandés à vos clients lors du paiement à la livraison.
              </p>
            </div>

            <div className="space-y-2.5">
              {[
                { name: 'Nom complet', req: true },
                { name: 'Numéro WhatsApp / Téléphone', req: true },
                { name: 'Ville et commune de livraison', req: true },
                { name: 'Quartier et repère précis', req: true },
                { name: 'Note spéciale pour le livreur', req: false },
              ].map((f) => (
                <div key={f.name} className="flex items-center justify-between p-3.5 bg-[#FAF8FF] rounded-2xl border border-[#E2DCF8]/60 text-xs sm:text-sm font-bold text-[#16131F]">
                  <span>{f.name}</span>
                  <Badge variant={f.req ? 'optimal' : 'default'}>
                    {f.req ? 'Obligatoire' : 'Facultatif'}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: CRÉER UNE NOUVELLE BOUTIQUE */}
      {/* ========================================================================= */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-[#16131F]/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-[#E2DCF8] flex flex-col gap-5 animate-in zoom-in-95 duration-150">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-xl font-black text-[#16131F]">Créer une nouvelle boutique</h3>
                <p className="text-xs text-[#5E5A70] mt-0.5">
                  Configurez une boutique supplémentaire pour une nouvelle marque ou niche COD.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="w-8 h-8 rounded-full bg-[#FAF8FF] text-[#5E5A70] hover:text-[#16131F] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 bg-[#F4F1FE] rounded-2xl border border-[#E2DCF8] text-xs text-[#3F25A8] font-medium leading-relaxed">
              ℹ️ <strong>Rappel :</strong> Créer une boutique supplémentaire revient à souscrire à un abonnement dédié pour cette nouvelle boutique.
            </div>

            <form onSubmit={handleCreateStoreSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-[#16131F]">Nom de la boutique *</label>
                <input
                  type="text"
                  required
                  value={newStoreName}
                  onChange={(e) => setNewStoreName(e.target.value)}
                  placeholder="Ex: Kaly Cosmétiques, Abidjan Tech..."
                  className="rounded-2xl border border-[#E2DCF8] px-4 py-2.5 text-sm font-semibold text-[#16131F] bg-[#FAF8FF]"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-[#16131F]">Niche / Type d’activité</label>
                <select
                  value={newStoreActivity}
                  onChange={(e) => setNewStoreActivity(e.target.value)}
                  className="rounded-2xl border border-[#E2DCF8] px-4 py-2.5 text-sm font-semibold text-[#16131F] bg-[#FAF8FF]"
                >
                  <option value="Mode & Vêtements">Mode & Vêtements</option>
                  <option value="Beauté & Cosmétiques">Beauté & Cosmétiques</option>
                  <option value="Électronique & High-Tech">Électronique & High-Tech</option>
                  <option value="Maison & Cuisine">Maison & Cuisine</option>
                  <option value="Santé & Bien-être">Santé & Bien-être</option>
                  <option value="Généraliste / Autres">Généraliste / Autres</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-[#16131F]">Forfait associé</label>
                <div className="grid grid-cols-4 gap-2">
                  {['Start', 'Grow', 'Pro', 'Empire'].map((pl) => (
                    <button
                      key={pl}
                      type="button"
                      onClick={() => setNewStorePlan(pl)}
                      className={cn(
                        'py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer text-center',
                        newStorePlan === pl
                          ? 'bg-[#6C4CF1] text-white border-[#6C4CF1]'
                          : 'bg-[#FAF8FF] text-[#5E5A70] border-[#E2DCF8]'
                      )}
                    >
                      {pl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-[#16131F]">Couleur d'accent de la marque</label>
                <div className="flex gap-2">
                  {colorSwatches.map(c => (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => setNewStoreColor(c.hex)}
                      style={{ backgroundColor: c.hex }}
                      className={cn(
                        'w-8 h-8 rounded-xl transition-all cursor-pointer relative',
                        newStoreColor === c.hex && 'ring-2 ring-offset-2 ring-[#6C4CF1]'
                      )}
                    />
                  ))}
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowCreateModal(false)}
                  className="rounded-2xl"
                >
                  Annuler
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  disabled={isSubmittingStore}
                  className="rounded-2xl font-extrabold"
                >
                  {isSubmittingStore ? 'Création...' : 'Créer ma boutique'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: AJOUTER / MODIFIER UN PRODUIT COMPLET */}
      <ProductCreateModal
        isOpen={showAddProductModal}
        onClose={() => {
          setShowAddProductModal(false);
          setEditingProduct(null);
        }}
        onSuccess={() => {
          if (selectedStore) {
            loadStoreProducts(selectedStore.id);
          }
        }}
        defaultShopId={selectedStore?.id || activeStore?.id}
        productToEdit={editingProduct}
      />
    </div>
  );
};
