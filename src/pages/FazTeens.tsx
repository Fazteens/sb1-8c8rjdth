import { useState, useEffect } from 'react';
import { Baby, Heart, ShoppingBag, Palette, Utensils, Search, Star, MessageCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

type TeenProduct = {
  id: string;
  seller_id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  subcategory: string;
  age_range: string;
  images: string[];
  condition: string;
  size: string;
  is_available: boolean;
  profiles?: {
    full_name: string;
  };
};

type ParentAdvice = {
  id: string;
  author_id: string;
  title: string;
  content: string;
  category: string;
  age_relevance: string[];
  likes_count: number;
  profiles?: {
    full_name: string;
  };
};

type ClothingDesign = {
  id: string;
  creator_id: string;
  title: string;
  description: string;
  design_image_url: string;
  category: string;
  age_range: string;
  gender: string;
  fabric_suggestions: string;
  difficulty_level: string;
  likes_count: number;
  profiles?: {
    full_name: string;
  };
};

type BabyFood = {
  id: string;
  food_name: string;
  description: string;
  category: string;
  age_range: string;
  allergen_info: string[];
  preparation_tips: string;
  nutritional_benefits: string;
  image_url: string;
  rating: number;
  reviews_count: number;
  profiles?: {
    full_name: string;
  };
};

export function FazTeens() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'shop' | 'advice' | 'designs' | 'food'>('shop');
  const [products, setProducts] = useState<TeenProduct[]>([]);
  const [advice, setAdvice] = useState<ParentAdvice[]>([]);
  const [designs, setDesigns] = useState<ClothingDesign[]>([]);
  const [foods, setFoods] = useState<BabyFood[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  useEffect(() => {
    if (activeTab === 'shop') loadProducts();
    if (activeTab === 'advice') loadAdvice();
    if (activeTab === 'designs') loadDesigns();
    if (activeTab === 'food') loadFoods();
  }, [activeTab, selectedCategory]);

  const loadProducts = async () => {
    let query = supabase
      .from('teen_products')
      .select('*, profiles(full_name)')
      .eq('is_available', true)
      .order('created_at', { ascending: false });

    if (selectedCategory) {
      query = query.eq('category', selectedCategory);
    }

    const { data } = await query;
    if (data) setProducts(data);
  };

  const loadAdvice = async () => {
    let query = supabase
      .from('parent_advice')
      .select('*, profiles(full_name)')
      .order('created_at', { ascending: false });

    if (selectedCategory) {
      query = query.eq('category', selectedCategory);
    }

    const { data } = await query;
    if (data) setAdvice(data);
  };

  const loadDesigns = async () => {
    let query = supabase
      .from('clothing_designs')
      .select('*, profiles(full_name)')
      .order('created_at', { ascending: false });

    if (selectedCategory) {
      query = query.eq('category', selectedCategory);
    }

    const { data } = await query;
    if (data) setDesigns(data);
  };

  const loadFoods = async () => {
    let query = supabase
      .from('baby_food_recommendations')
      .select('*, profiles(full_name)')
      .order('rating', { ascending: false });

    if (selectedCategory) {
      query = query.eq('category', selectedCategory);
    }

    const { data } = await query;
    if (data) setFoods(data);
  };

  const productCategories = [
    'Abbigliamento Neonato',
    'Abbigliamento Bambino',
    'Abbigliamento Teen',
    'Scarpe',
    'Accessori',
    'Giocattoli',
    'Libri',
  ];

  const adviceCategories = [
    { id: 'new_mom', label: 'Neo Mamma' },
    { id: 'new_dad', label: 'Neo Papà' },
    { id: 'pregnancy', label: 'Gravidanza' },
    { id: 'baby_care', label: 'Cura Neonato' },
    { id: 'toddler', label: 'Bambini Piccoli' },
    { id: 'education', label: 'Educazione' },
  ];

  const designCategories = ['dress', 'shirt', 'pants', 'jacket', 'accessories', 'costume', 'sleepwear'];

  const foodCategories = ['puree', 'snack', 'meal', 'drink', 'breakfast', 'dessert'];

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white pb-20">
      <div className="max-w-7xl mx-auto px-4 py-4 md:py-8">
        <div className="mb-6 md:mb-8">
          <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4 mb-4">
            <div>
              <h1 className="text-2xl md:text-4xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent mb-2">
                FAZTEENS
              </h1>
              <p className="text-sm md:text-base text-gray-600">
                Tutto per bambini e ragazzi: shopping, consigli, design e alimentazione
              </p>
            </div>
          </div>

          <div className="flex gap-2 md:gap-4 border-b border-gray-200 mb-4 md:mb-6 overflow-x-auto">
            <button
              onClick={() => {
                setActiveTab('shop');
                setSelectedCategory(null);
              }}
              className={`px-3 md:px-6 py-2 md:py-3 font-medium transition-colors border-b-2 whitespace-nowrap text-sm md:text-base ${
                activeTab === 'shop'
                  ? 'border-pink-600 text-pink-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <ShoppingBag className="w-4 h-4 md:w-5 md:h-5 inline mr-1 md:mr-2" />
              Shop
            </button>
            <button
              onClick={() => {
                setActiveTab('advice');
                setSelectedCategory(null);
              }}
              className={`px-3 md:px-6 py-2 md:py-3 font-medium transition-colors border-b-2 whitespace-nowrap text-sm md:text-base ${
                activeTab === 'advice'
                  ? 'border-pink-600 text-pink-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <Baby className="w-4 h-4 md:w-5 md:h-5 inline mr-1 md:mr-2" />
              Consigli Genitori
            </button>
            <button
              onClick={() => {
                setActiveTab('designs');
                setSelectedCategory(null);
              }}
              className={`px-3 md:px-6 py-2 md:py-3 font-medium transition-colors border-b-2 whitespace-nowrap text-sm md:text-base ${
                activeTab === 'designs'
                  ? 'border-pink-600 text-pink-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <Palette className="w-4 h-4 md:w-5 md:h-5 inline mr-1 md:mr-2" />
              Design Vestiti
            </button>
            <button
              onClick={() => {
                setActiveTab('food');
                setSelectedCategory(null);
              }}
              className={`px-3 md:px-6 py-2 md:py-3 font-medium transition-colors border-b-2 whitespace-nowrap text-sm md:text-base ${
                activeTab === 'food'
                  ? 'border-pink-600 text-pink-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <Utensils className="w-4 h-4 md:w-5 md:h-5 inline mr-1 md:mr-2" />
              Alimentazione
            </button>
          </div>
        </div>

        <div className="mb-6">
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Cerca..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent"
            />
          </div>

          {activeTab === 'shop' && (
            <div className="flex gap-2 overflow-x-auto pb-2">
              <button
                onClick={() => setSelectedCategory(null)}
                className={`px-4 py-2 rounded-full whitespace-nowrap transition-colors text-sm ${
                  selectedCategory === null
                    ? 'bg-pink-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                Tutti
              </button>
              {productCategories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-full whitespace-nowrap transition-colors text-sm ${
                    selectedCategory === cat
                      ? 'bg-pink-600 text-white'
                      : 'bg-white text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {activeTab === 'advice' && (
            <div className="flex gap-2 overflow-x-auto pb-2">
              <button
                onClick={() => setSelectedCategory(null)}
                className={`px-4 py-2 rounded-full whitespace-nowrap transition-colors text-sm ${
                  selectedCategory === null
                    ? 'bg-pink-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                Tutti
              </button>
              {adviceCategories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-4 py-2 rounded-full whitespace-nowrap transition-colors text-sm ${
                    selectedCategory === cat.id
                      ? 'bg-pink-600 text-white'
                      : 'bg-white text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {activeTab === 'shop' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {products
              .filter(p => p.title.toLowerCase().includes(searchTerm.toLowerCase()))
              .map(product => (
                <div key={product.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
                  <div className="h-48 bg-gradient-to-br from-pink-100 to-purple-100 flex items-center justify-center">
                    {product.images[0] ? (
                      <img src={product.images[0]} alt={product.title} className="w-full h-full object-cover" />
                    ) : (
                      <ShoppingBag className="w-16 h-16 text-pink-300" />
                    )}
                  </div>
                  <div className="p-4">
                    <span className="inline-block text-xs font-medium text-pink-600 bg-pink-50 px-2 py-1 rounded mb-2">
                      {product.age_range} anni
                    </span>
                    <span className="inline-block text-xs font-medium text-purple-600 bg-purple-50 px-2 py-1 rounded mb-2 ml-2">
                      {product.condition}
                    </span>
                    <h3 className="text-lg font-bold text-gray-900 mb-1">{product.title}</h3>
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">{product.description}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-bold text-pink-600">€{product.price}</span>
                      <span className="text-xs text-gray-500">da {product.profiles?.full_name}</span>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        )}

        {activeTab === 'advice' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            {advice
              .filter(a => a.title.toLowerCase().includes(searchTerm.toLowerCase()))
              .map(item => (
                <div key={item.id} className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
                  <span className="inline-block text-xs font-medium text-pink-600 bg-pink-50 px-3 py-1 rounded-full mb-3">
                    {adviceCategories.find(c => c.id === item.category)?.label}
                  </span>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{item.title}</h3>
                  <p className="text-gray-600 mb-4 line-clamp-3">{item.content}</p>
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>da {item.profiles?.full_name}</span>
                    <span className="flex items-center gap-1">
                      <Heart className="w-4 h-4" />
                      {item.likes_count}
                    </span>
                  </div>
                </div>
              ))}
          </div>
        )}

        {activeTab === 'designs' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {designs
              .filter(d => d.title.toLowerCase().includes(searchTerm.toLowerCase()))
              .map(design => (
                <div key={design.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
                  <div className="h-48 bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center">
                    {design.design_image_url ? (
                      <img src={design.design_image_url} alt={design.title} className="w-full h-full object-cover" />
                    ) : (
                      <Palette className="w-16 h-16 text-purple-300" />
                    )}
                  </div>
                  <div className="p-4">
                    <div className="flex gap-2 mb-2">
                      <span className="text-xs font-medium text-purple-600 bg-purple-50 px-2 py-1 rounded">
                        {design.difficulty_level}
                      </span>
                      <span className="text-xs font-medium text-pink-600 bg-pink-50 px-2 py-1 rounded">
                        {design.gender}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-1">{design.title}</h3>
                    <p className="text-sm text-gray-600 mb-2 line-clamp-2">{design.description}</p>
                    {design.fabric_suggestions && (
                      <p className="text-xs text-gray-500 mb-3">Tessuto: {design.fabric_suggestions}</p>
                    )}
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">di {design.profiles?.full_name}</span>
                      <span className="flex items-center gap-1 text-pink-600">
                        <Heart className="w-4 h-4" />
                        {design.likes_count}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        )}

        {activeTab === 'food' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {foods
              .filter(f => f.food_name.toLowerCase().includes(searchTerm.toLowerCase()))
              .map(food => (
                <div key={food.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
                  <div className="h-48 bg-gradient-to-br from-green-100 to-blue-100 flex items-center justify-center">
                    {food.image_url ? (
                      <img src={food.image_url} alt={food.food_name} className="w-full h-full object-cover" />
                    ) : (
                      <Utensils className="w-16 h-16 text-green-300" />
                    )}
                  </div>
                  <div className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded">
                        {food.category}
                      </span>
                      <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded">
                        {food.age_range}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-1">{food.food_name}</h3>
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">{food.description}</p>
                    {food.nutritional_benefits && (
                      <p className="text-xs text-green-600 mb-2">✓ {food.nutritional_benefits}</p>
                    )}
                    {food.allergen_info.length > 0 && (
                      <p className="text-xs text-red-600 mb-2">⚠️ Allergeni: {food.allergen_info.join(', ')}</p>
                    )}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-yellow-500 fill-current" />
                        <span className="font-bold text-gray-900">{food.rating?.toFixed(1) || '0.0'}</span>
                        <span className="text-xs text-gray-500">({food.reviews_count})</span>
                      </div>
                      <span className="text-xs text-gray-500">da {food.profiles?.full_name}</span>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}
