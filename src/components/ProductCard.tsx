import { ShoppingBag, Store, Star } from 'lucide-react';
import { Product } from '../lib/supabase';

interface ProductCardProps {
  product: Product;
  onClick: () => void;
}

export function ProductCard({ product, onClick }: ProductCardProps) {
  return (
    <div
      onClick={onClick}
      className="bg-white rounded-xl shadow-sm hover:shadow-md transition-all cursor-pointer overflow-hidden group"
    >
      <div className="h-56 overflow-hidden bg-gray-100">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <ShoppingBag className="w-16 h-16 text-gray-300" />
          </div>
        )}
      </div>

      <div className="p-4">
        {product.shops && (
          <div className="flex items-center gap-2 mb-2">
            <Store className="w-3 h-3 text-gray-400" />
            <p className="text-xs text-gray-500 truncate">{product.shops.name}</p>
          </div>
        )}

        <h3 className="text-lg font-semibold text-gray-900 mb-1 line-clamp-2">
          {product.name}
        </h3>

        <p className="text-gray-600 text-sm line-clamp-2 mb-2">
          {product.description}
        </p>

        {product.average_rating > 0 && (
          <div className="flex items-center gap-1 mb-3">
            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            <span className="text-sm font-semibold text-gray-900">
              {product.average_rating.toFixed(1)}
            </span>
            <span className="text-xs text-gray-500">
              ({product.rating_count} voti)
            </span>
          </div>
        )}

        <div className="flex items-center justify-between">
          <div>
            <p className="text-2xl font-bold text-rose-600">
              €{product.price.toFixed(2)}
            </p>
            {product.stock > 0 && (
              <p className="text-xs text-gray-500">
                {product.stock} disponibili
              </p>
            )}
          </div>

          {product.category && (
            <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs font-medium rounded-full">
              {product.category}
            </span>
          )}
        </div>

        {product.stock === 0 && (
          <div className="mt-3 text-center text-sm text-red-600 font-medium">
            Esaurito
          </div>
        )}
      </div>
    </div>
  );
}
