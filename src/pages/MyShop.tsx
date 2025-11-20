import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Store, Package, Upload, X, Image as ImageIcon } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

type Shop = {
  id: string;
  name: string;
  description: string;
  logo_url: string;
  marketplace_type: 'women' | 'men';
};

type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  category: string;
  is_available: boolean;
};

export function MyShop() {
  const { user, profile } = useAuth();
  const [shop, setShop] = useState<Shop | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [showShopModal, setShowShopModal] = useState(false);
  const [showProductModal, setShowProductModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const [shopForm, setShopForm] = useState({
    name: '',
    description: '',
    logo_url: '',
  });

  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    price: '',
    image_url: '',
    category: 'Abbigliamento',
  });

  const categories = [
    'Abbigliamento Donna',
    'Abbigliamento Uomo',
    'Abbigliamento Unisex',
    'Accessori Moda',
    'Borse & Zaini',
    'Calzature Donna',
    'Calzature Uomo',
    'Gioielli Artigianali',
    'Bijoux Handmade',
    'Cappelli & Berretti',
    'Occhiali Design',
    'Sciarpe & Foulard',
    'Cinture',
    'Guanti',
    'Orologi',
    'Bellezza & Skincare',
    'Makeup & Cosmetici',
    'Profumi',
    'Prodotti Capelli',
    'Nail Art',
    'Arte & Design',
    'Fotografia',
    'Illustrazioni',
    'Vintage & Retro',
    'Handmade & Artigianato',
    'Tessuti & Stoffe',
    'Cucito & Ricamo',
    'Elettronica',
    'Casa & Arredamento',
    'Sport & Fitness',
    'Libri & Riviste',
    'Altro',
  ];

  useEffect(() => {
    loadShop();
  }, [user]);

  useEffect(() => {
    if (shop) {
      loadProducts();
    }
  }, [shop]);

  const loadShop = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('shops')
      .select('*')
      .eq('owner_id', user.id)
      .maybeSingle();

    if (data) {
      setShop(data);
    }
  };

  const loadProducts = async () => {
    if (!shop) return;

    const { data } = await supabase
      .from('products')
      .select('*')
      .eq('shop_id', shop.id)
      .order('created_at', { ascending: false });

    if (data) {
      setProducts(data);
    }
  };

  const createShop = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile) return;

    setLoading(true);

    const marketplaceType = profile.gender === 'female' ? 'women' : 'men';

    const { data, error } = await supabase
      .from('shops')
      .insert({
        name: shopForm.name,
        description: shopForm.description,
        logo_url: shopForm.logo_url || 'https://images.pexels.com/photos/1229861/pexels-photo-1229861.jpeg?auto=compress&cs=tinysrgb&w=400',
        owner_id: user.id,
        marketplace_type: marketplaceType,
      })
      .select()
      .single();

    if (data && !error) {
      setShop(data);
      setShowShopModal(false);
      setShopForm({ name: '', description: '', logo_url: '' });
    }

    setLoading(false);
  };

  const createProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shop) return;

    setLoading(true);

    const { data, error } = await supabase
      .from('products')
      .insert({
        shop_id: shop.id,
        name: productForm.name,
        description: productForm.description,
        price: parseFloat(productForm.price),
        image_url: productForm.image_url || 'https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg?auto=compress&cs=tinysrgb&w=800',
        category: productForm.category,
      })
      .select()
      .single();

    if (data && !error) {
      await loadProducts();
      setShowProductModal(false);
      setProductForm({ name: '', description: '', price: '', image_url: '', category: 'Abbigliamento' });
    }

    setLoading(false);
  };

  const deleteProduct = async (id: string) => {
    if (!confirm('Sei sicura/o di voler eliminare questo prodotto?')) return;

    await supabase.from('products').delete().eq('id', id);
    await loadProducts();
  };

  const toggleProductAvailability = async (id: string, isAvailable: boolean) => {
    await supabase
      .from('products')
      .update({ is_available: !isAvailable })
      .eq('id', id);

    await loadProducts();
  };

  if (!shop) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-50 to-pink-50">
        <div className="max-w-4xl mx-auto px-4 py-20">
          <div className="bg-white rounded-3xl p-12 text-center shadow-xl">
            <div className="w-24 h-24 bg-gradient-to-br from-rose-500 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <Store className="w-12 h-12 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Crea il Tuo Negozio
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Inizia a vendere i tuoi prodotti su {profile?.gender === 'female' ? 'FAZWOMAN' : 'FAZMAN'}
            </p>
            <button
              onClick={() => setShowShopModal(true)}
              className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-rose-500 to-pink-600 text-white rounded-full text-lg font-semibold hover:from-rose-600 hover:to-pink-700 transition-all transform hover:scale-105"
            >
              <Plus className="w-5 h-5" />
              Crea Negozio
            </button>

            <div className="mt-12 grid md:grid-cols-3 gap-6 text-left">
              <div className="bg-rose-50 rounded-xl p-6">
                <div className="w-10 h-10 bg-rose-600 text-white rounded-full flex items-center justify-center text-lg font-bold mb-3">
                  1
                </div>
                <h3 className="font-bold text-gray-900 mb-2">Dai un Nome al Negozio</h3>
                <p className="text-sm text-gray-600">
                  Scegli un nome che rappresenti il tuo brand
                </p>
              </div>

              <div className="bg-rose-50 rounded-xl p-6">
                <div className="w-10 h-10 bg-rose-600 text-white rounded-full flex items-center justify-center text-lg font-bold mb-3">
                  2
                </div>
                <h3 className="font-bold text-gray-900 mb-2">Aggiungi Prodotti</h3>
                <p className="text-sm text-gray-600">
                  Carica foto e descrizioni dei tuoi prodotti
                </p>
              </div>

              <div className="bg-rose-50 rounded-xl p-6">
                <div className="w-10 h-10 bg-rose-600 text-white rounded-full flex items-center justify-center text-lg font-bold mb-3">
                  3
                </div>
                <h3 className="font-bold text-gray-900 mb-2">Inizia a Vendere</h3>
                <p className="text-sm text-gray-600">
                  I clienti possono acquistare immediatamente
                </p>
              </div>
            </div>
          </div>
        </div>

        {showShopModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Crea il Tuo Negozio</h2>
                <button
                  onClick={() => setShowShopModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-full"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={createShop} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nome Negozio *
                  </label>
                  <input
                    type="text"
                    value={shopForm.name}
                    onChange={(e) => setShopForm({ ...shopForm, name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                    placeholder="Es. Boutique di Maria"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Descrizione
                  </label>
                  <textarea
                    value={shopForm.description}
                    onChange={(e) => setShopForm({ ...shopForm, description: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                    placeholder="Descrivi il tuo negozio..."
                    rows={3}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    URL Logo (opzionale)
                  </label>
                  <input
                    type="url"
                    value={shopForm.logo_url}
                    onChange={(e) => setShopForm({ ...shopForm, logo_url: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                    placeholder="https://esempio.com/logo.jpg"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Incolla un link a un'immagine per il logo del negozio
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-rose-600 text-white rounded-lg hover:bg-rose-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Creazione...' : 'Crea Negozio'}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl p-8 mb-8 shadow-sm">
          <div className="flex items-center gap-6">
            <img
              src={shop.logo_url}
              alt={shop.name}
              className="w-24 h-24 rounded-full object-cover"
            />
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{shop.name}</h1>
              <p className="text-gray-600 mb-2">{shop.description}</p>
              <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                shop.marketplace_type === 'women'
                  ? 'bg-rose-100 text-rose-800'
                  : 'bg-blue-100 text-blue-800'
              }`}>
                {shop.marketplace_type === 'women' ? 'FAZWOMAN' : 'FAZMAN'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">I Miei Prodotti</h2>
          <button
            onClick={() => setShowProductModal(true)}
            className="inline-flex items-center gap-2 px-6 py-3 bg-rose-600 text-white rounded-lg hover:bg-rose-700 transition-colors"
          >
            <Plus className="w-5 h-5" />
            Aggiungi Prodotto
          </button>
        </div>

        {products.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => (
              <div key={product.id} className="bg-white rounded-xl shadow-sm overflow-hidden">
                <img
                  src={product.image_url}
                  alt={product.name}
                  className="w-full h-48 object-cover"
                />
                <div className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-bold text-gray-900">{product.name}</h3>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      product.is_available
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {product.is_available ? 'Disponibile' : 'Non disponibile'}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                    {product.description}
                  </p>
                  <p className="text-lg font-bold text-rose-600 mb-3">
                    €{product.price.toFixed(2)}
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => toggleProductAvailability(product.id, product.is_available)}
                      className="flex-1 px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium transition-colors"
                    >
                      {product.is_available ? 'Nascondi' : 'Mostra'}
                    </button>
                    <button
                      onClick={() => deleteProduct(product.id)}
                      className="px-3 py-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl p-12 text-center">
            <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              Nessun prodotto ancora
            </h3>
            <p className="text-gray-600 mb-6">
              Inizia ad aggiungere prodotti al tuo negozio
            </p>
            <button
              onClick={() => setShowProductModal(true)}
              className="inline-flex items-center gap-2 px-6 py-3 bg-rose-600 text-white rounded-lg hover:bg-rose-700 transition-colors"
            >
              <Plus className="w-5 h-5" />
              Aggiungi Primo Prodotto
            </button>
          </div>
        )}

        {showProductModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl max-w-2xl w-full p-6 my-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Aggiungi Prodotto</h2>
                <button
                  onClick={() => setShowProductModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-full"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={createProduct} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nome Prodotto *
                  </label>
                  <input
                    type="text"
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                    placeholder="Es. Profumo Chanel N°5"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Categoria *
                  </label>
                  <select
                    value={productForm.category}
                    onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                    required
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-500 mt-1">
                    Seleziona la categoria più adatta al tuo prodotto
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Descrizione *
                  </label>
                  <textarea
                    value={productForm.description}
                    onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                    placeholder="Descrivi il prodotto in dettaglio..."
                    rows={4}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Prezzo (€) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                    placeholder="29.99"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    URL Immagine Prodotto *
                  </label>
                  <input
                    type="url"
                    value={productForm.image_url}
                    onChange={(e) => setProductForm({ ...productForm, image_url: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                    placeholder="https://esempio.com/prodotto.jpg"
                    required
                  />
                  <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-blue-800 font-medium mb-2">
                      <ImageIcon className="w-4 h-4 inline mr-1" />
                      Come caricare un'immagine:
                    </p>
                    <ol className="text-xs text-blue-700 space-y-1 list-decimal list-inside">
                      <li>Vai su <a href="https://imgur.com/upload" target="_blank" rel="noopener noreferrer" className="underline">Imgur.com</a> o <a href="https://imgbb.com" target="_blank" rel="noopener noreferrer" className="underline">ImgBB.com</a></li>
                      <li>Carica la foto del tuo prodotto</li>
                      <li>Copia il link diretto dell'immagine</li>
                      <li>Incolla il link qui sopra</li>
                    </ol>
                  </div>
                  {productForm.image_url && (
                    <div className="mt-3">
                      <p className="text-xs text-gray-600 mb-2">Anteprima:</p>
                      <img
                        src={productForm.image_url}
                        alt="Preview"
                        className="w-full h-48 object-cover rounded-lg"
                        onError={(e) => {
                          e.currentTarget.src = 'https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg?auto=compress&cs=tinysrgb&w=800';
                        }}
                      />
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-rose-600 text-white rounded-lg hover:bg-rose-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                >
                  {loading ? 'Aggiunta in corso...' : 'Aggiungi Prodotto'}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
