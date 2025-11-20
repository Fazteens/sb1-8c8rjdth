import { X, ShoppingCart, Heart, Star, Truck, Shield } from 'lucide-react';
import { useState } from 'react';
import { Product } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

type ProductDetailModalProps = {
  product: Product & { shops?: { name: string; logo_url: string; marketplace_type: string } };
  onClose: () => void;
  onAddToCart: (productId: string, quantity: number) => Promise<void>;
};

export function ProductDetailModal({ product, onClose, onAddToCart }: ProductDetailModalProps) {
  const { profile } = useAuth();
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const canPurchase =
    (product.shops?.marketplace_type === 'women' && profile?.gender === 'female') ||
    (product.shops?.marketplace_type === 'men' && profile?.gender === 'male');

  const handleAddToCart = async () => {
    setLoading(true);
    try {
      await onAddToCart(product.id, quantity);
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        onClose();
      }, 1500);
    } catch (error) {
      console.error('Error adding to cart:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b p-4 flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-900">Dettagli Prodotto</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6">
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <img
                src={product.image_url || 'https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg?auto=compress&cs=tinysrgb&w=800'}
                alt={product.name}
                className="w-full h-96 object-cover rounded-xl"
              />

              <div className="mt-6 space-y-4">
                <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                  <Truck className="w-5 h-5 text-gray-600" />
                  <div>
                    <p className="font-medium text-sm">Spedizione Gratuita</p>
                    <p className="text-xs text-gray-600">Consegna in 3-5 giorni lavorativi</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                  <Shield className="w-5 h-5 text-gray-600" />
                  <div>
                    <p className="font-medium text-sm">Garanzia Soddisfatti o Rimborsati</p>
                    <p className="text-xs text-gray-600">30 giorni per il reso</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                  <img
                    src={product.shops?.logo_url || 'https://images.pexels.com/photos/1229861/pexels-photo-1229861.jpeg?auto=compress&cs=tinysrgb&w=100'}
                    alt={product.shops?.name}
                    className="w-6 h-6 rounded-full object-cover"
                  />
                  <span>{product.shops?.name}</span>
                </div>

                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  {product.name}
                </h1>

                {product.average_rating > 0 && (
                  <div className="flex items-center gap-4 mb-4">
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-5 h-5 ${
                            i < Math.floor(product.average_rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-sm font-semibold text-gray-900">
                      {product.average_rating.toFixed(1)}
                    </span>
                    <span className="text-sm text-gray-600">({product.rating_count} voti)</span>
                  </div>
                )}

                <p className="text-4xl font-bold text-gray-900 mb-4">
                  €{product.price.toFixed(2)}
                </p>

                <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full">
                  {product.category}
                </span>
              </div>

              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Descrizione</h3>
                <p className="text-gray-600 leading-relaxed">
                  {product.description}
                </p>
              </div>

              {!canPurchase && (
                <div className={`p-4 rounded-lg border ${
                  product.shops?.marketplace_type === 'women'
                    ? 'bg-rose-50 border-rose-200'
                    : 'bg-blue-50 border-blue-200'
                }`}>
                  <p className={`font-medium ${
                    product.shops?.marketplace_type === 'women'
                      ? 'text-rose-800'
                      : 'text-blue-800'
                  }`}>
                    {product.shops?.marketplace_type === 'women'
                      ? 'Solo le donne possono acquistare questo prodotto'
                      : 'Solo gli uomini possono acquistare questo prodotto'}
                  </p>
                </div>
              )}

              {canPurchase && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Quantità
                    </label>
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="w-10 h-10 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
                      >
                        -
                      </button>
                      <span className="text-xl font-semibold w-12 text-center">
                        {quantity}
                      </span>
                      <button
                        onClick={() => setQuantity(quantity + 1)}
                        className="w-10 h-10 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={handleAddToCart}
                      disabled={loading}
                      className={`flex-1 py-4 rounded-xl font-medium transition-all flex items-center justify-center gap-2 ${
                        product.shops?.marketplace_type === 'women'
                          ? 'bg-rose-600 hover:bg-rose-700 text-white'
                          : 'bg-blue-600 hover:bg-blue-700 text-white'
                      } disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                      {loading ? (
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : showSuccess ? (
                        '✓ Aggiunto!'
                      ) : (
                        <>
                          <ShoppingCart className="w-5 h-5" />
                          Aggiungi al Carrello
                        </>
                      )}
                    </button>

                    <button className="p-4 border-2 border-gray-300 rounded-xl hover:bg-gray-50 transition-colors">
                      <Heart className="w-6 h-6" />
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
