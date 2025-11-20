import { useState, useEffect } from 'react';
import { Book, Plus, Search, Filter, Download, FileText, ShoppingCart } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

type DigitalProduct = {
  id: string;
  seller_id: string;
  title: string;
  description: string;
  price: number;
  pdf_url: string;
  cover_image_url: string;
  category: string;
  marketplace_type: 'women' | 'men';
  downloads_count: number;
  created_at: string;
  profiles?: {
    full_name: string;
  };
};

export function DigitalLibrary() {
  const { user, profile } = useAuth();
  const [products, setProducts] = useState<DigitalProduct[]>([]);
  const [myProducts, setMyProducts] = useState<DigitalProduct[]>([]);
  const [myPurchases, setMyPurchases] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'marketplace' | 'mybooks'>('marketplace');

  const [newProduct, setNewProduct] = useState({
    title: '',
    description: '',
    price: '',
    pdf_url: '',
    cover_image_url: '',
    category: 'Romanzo',
  });

  const categories = [
    'Romanzo',
    'Saggistica',
    'Biografia',
    'Business',
    'Sviluppo Personale',
    'Cucina',
    'Viaggi',
    'Arte',
    'Poesia',
    'Guide',
    'Altro',
  ];

  useEffect(() => {
    loadProducts();
    if (user) {
      loadMyProducts();
      loadMyPurchases();
    }
  }, [user, selectedCategory]);

  const loadProducts = async () => {
    setLoading(true);
    const marketplaceType = profile?.gender === 'female' ? 'women' : 'men';

    let query = supabase
      .from('digital_products')
      .select('*, profiles(full_name)')
      .eq('is_available', true)
      .eq('marketplace_type', marketplaceType)
      .order('created_at', { ascending: false });

    if (selectedCategory) {
      query = query.eq('category', selectedCategory);
    }

    const { data } = await query;
    if (data) setProducts(data);
    setLoading(false);
  };

  const loadMyProducts = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('digital_products')
      .select('*')
      .eq('seller_id', user.id)
      .order('created_at', { ascending: false });

    if (data) setMyProducts(data);
  };

  const loadMyPurchases = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('digital_purchases')
      .select('product_id')
      .eq('buyer_id', user.id);

    if (data) {
      setMyPurchases(data.map(p => p.product_id));
    }
  };

  const createProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile) return;

    const marketplaceType = profile.gender === 'female' ? 'women' : 'men';

    await supabase.from('digital_products').insert({
      seller_id: user.id,
      title: newProduct.title,
      description: newProduct.description,
      price: parseFloat(newProduct.price),
      pdf_url: newProduct.pdf_url,
      cover_image_url: newProduct.cover_image_url,
      category: newProduct.category,
      marketplace_type: marketplaceType,
    });

    setShowAddModal(false);
    setNewProduct({ title: '', description: '', price: '', pdf_url: '', cover_image_url: '', category: 'Romanzo' });
    loadProducts();
    loadMyProducts();
  };

  const purchaseProduct = async (product: DigitalProduct) => {
    if (!user) return;

    await supabase.from('digital_purchases').insert({
      buyer_id: user.id,
      product_id: product.id,
      price_paid: product.price,
    });

    await supabase
      .from('digital_products')
      .update({ downloads_count: product.downloads_count + 1 })
      .eq('id', product.id);

    loadMyPurchases();
    alert('Acquisto completato! Puoi scaricare il PDF dalla sezione "I Miei Libri"');
  };

  const filteredProducts = products.filter(p =>
    p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-white">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">
                Libreria Digitale
              </h1>
              <p className="text-gray-600">
                Vendi e acquista libri in PDF - Narrativa, guide, saggistica e molto altro
              </p>
            </div>
            {user && (
              <button
                onClick={() => setShowAddModal(true)}
                className="px-6 py-3 bg-amber-600 text-white rounded-xl hover:bg-amber-700 transition-colors flex items-center gap-2 font-medium"
              >
                <Plus className="w-5 h-5" />
                Vendi Libro
              </button>
            )}
          </div>

          <div className="flex gap-4 border-b border-gray-200">
            <button
              onClick={() => setActiveTab('marketplace')}
              className={`px-6 py-3 font-medium transition-colors border-b-2 ${
                activeTab === 'marketplace'
                  ? 'border-amber-600 text-amber-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <Book className="w-5 h-5 inline mr-2" />
              Marketplace
            </button>
            {user && (
              <button
                onClick={() => setActiveTab('mybooks')}
                className={`px-6 py-3 font-medium transition-colors border-b-2 ${
                  activeTab === 'mybooks'
                    ? 'border-amber-600 text-amber-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                <FileText className="w-5 h-5 inline mr-2" />
                I Miei Libri
              </button>
            )}
          </div>
        </div>

        {activeTab === 'marketplace' && (
          <>
            <div className="mb-6 flex gap-4 flex-wrap">
              <div className="flex-1 min-w-[300px] relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Cerca libri..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                />
              </div>
              <button className="px-6 py-3 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors flex items-center gap-2">
                <Filter className="w-5 h-5" />
                Filtri
              </button>
            </div>

            <div className="mb-8 flex gap-2 overflow-x-auto pb-2">
              <button
                onClick={() => setSelectedCategory(null)}
                className={`px-4 py-2 rounded-full whitespace-nowrap transition-colors ${
                  selectedCategory === null
                    ? 'bg-amber-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                Tutti
              </button>
              {categories.map(category => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-full whitespace-nowrap transition-colors ${
                    selectedCategory === category
                      ? 'bg-amber-600 text-white'
                      : 'bg-white text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block w-8 h-8 border-4 border-amber-600 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : filteredProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredProducts.map(product => (
                  <div key={product.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
                    <div className="h-64 bg-gradient-to-br from-amber-100 to-amber-200 flex items-center justify-center">
                      {product.cover_image_url ? (
                        <img src={product.cover_image_url} alt={product.title} className="w-full h-full object-cover" />
                      ) : (
                        <Book className="w-24 h-24 text-amber-600" />
                      )}
                    </div>
                    <div className="p-4">
                      <span className="text-xs font-medium text-amber-600 bg-amber-50 px-2 py-1 rounded">
                        {product.category}
                      </span>
                      <h3 className="text-lg font-bold text-gray-900 mt-2 mb-1 line-clamp-2">
                        {product.title}
                      </h3>
                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                        {product.description}
                      </p>
                      <p className="text-xs text-gray-500 mb-3">
                        di {product.profiles?.full_name || 'Autore'}
                      </p>
                      <div className="flex items-center justify-between">
                        <span className="text-2xl font-bold text-gray-900">
                          €{product.price.toFixed(2)}
                        </span>
                        {myPurchases.includes(product.id) ? (
                          <a
                            href={product.pdf_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium flex items-center gap-1"
                          >
                            <Download className="w-4 h-4" />
                            Scarica
                          </a>
                        ) : (
                          <button
                            onClick={() => purchaseProduct(product)}
                            className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors text-sm font-medium flex items-center gap-1"
                          >
                            <ShoppingCart className="w-4 h-4" />
                            Acquista
                          </button>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-2">
                        {product.downloads_count} download
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-white rounded-xl">
                <Book className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">Nessun libro trovato</p>
              </div>
            )}
          </>
        )}

        {activeTab === 'mybooks' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Libri in Vendita</h2>
              {myProducts.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {myProducts.map(product => (
                    <div key={product.id} className="border border-gray-200 rounded-lg p-4">
                      <h3 className="font-bold text-gray-900 mb-2">{product.title}</h3>
                      <p className="text-sm text-gray-600 mb-2">{product.category}</p>
                      <p className="text-xl font-bold text-amber-600 mb-2">€{product.price.toFixed(2)}</p>
                      <p className="text-sm text-gray-500">{product.downloads_count} vendite</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">Non hai ancora pubblicato libri</p>
              )}
            </div>
          </div>
        )}

        {showAddModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Vendi un Libro PDF</h2>
              <form onSubmit={createProduct} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Titolo *</label>
                  <input
                    type="text"
                    value={newProduct.title}
                    onChange={(e) => setNewProduct({ ...newProduct, title: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Descrizione *</label>
                  <textarea
                    value={newProduct.description}
                    onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500"
                    rows={4}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Categoria *</label>
                  <select
                    value={newProduct.category}
                    onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500"
                  >
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Prezzo (€) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={newProduct.price}
                    onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">URL PDF *</label>
                  <input
                    type="url"
                    value={newProduct.pdf_url}
                    onChange={(e) => setNewProduct({ ...newProduct, pdf_url: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500"
                    placeholder="https://esempio.com/libro.pdf"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">Link diretto al file PDF</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">URL Copertina</label>
                  <input
                    type="url"
                    value={newProduct.cover_image_url}
                    onChange={(e) => setNewProduct({ ...newProduct, cover_image_url: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500"
                    placeholder="https://esempio.com/copertina.jpg"
                  />
                </div>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="flex-1 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                  >
                    Annulla
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors font-medium"
                  >
                    Pubblica
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
