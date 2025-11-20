import { useState, useEffect } from 'react';
import { Plus, Search, X, Heart, MessageCircle } from 'lucide-react';
import { supabase, AdvicePost, AdviceCategory } from '../lib/supabase';
import { AdviceCard } from '../components/AdviceCard';
import { useAuth } from '../contexts/AuthContext';

export function AdviceMarketplace() {
  const { user, profile } = useAuth();
  const [posts, setPosts] = useState<AdvicePost[]>([]);
  const [categories, setCategories] = useState<AdviceCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [showNewPostModal, setShowNewPostModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [newPost, setNewPost] = useState({
    title: '',
    content: '',
    category_id: '',
    image_url: '',
    target_gender: 'all' as 'female' | 'male' | 'all',
  });

  useEffect(() => {
    loadCategories();
    loadPosts();
  }, [selectedCategory, profile]);

  const loadCategories = async () => {
    const { data } = await supabase
      .from('advice_categories')
      .select('*')
      .order('name');

    if (data) setCategories(data);
  };

  const loadPosts = async () => {
    setLoading(true);
    let query = supabase
      .from('advice_posts')
      .select(`
        *,
        profiles!advice_posts_user_id_fkey(full_name),
        advice_categories(name, icon)
      `)
      .eq('is_published', true)
      .order('created_at', { ascending: false });

    if (selectedCategory) {
      query = query.eq('category_id', selectedCategory);
    }

    const { data } = await query;
    if (data) {
      const filtered = data.filter((post: any) => {
        if (post.target_gender === 'all') return true;
        if (!profile) return post.target_gender === 'all';
        return post.target_gender === profile.gender || post.target_gender === 'all';
      });
      setPosts(filtered);
    }
    setLoading(false);
  };

  const createPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setSubmitting(true);

    const { data, error } = await supabase
      .from('advice_posts')
      .insert({
        user_id: user.id,
        title: newPost.title,
        content: newPost.content,
        category_id: newPost.category_id || null,
        image_url: newPost.image_url || '',
        target_gender: newPost.target_gender,
        is_published: true,
      })
      .select()
      .single();

    if (data && !error) {
      await loadPosts();
      setShowNewPostModal(false);
      setNewPost({ title: '', content: '', category_id: '', image_url: '', target_gender: 'all' });
    }

    setSubmitting(false);
  };

  const filteredPosts = posts.filter(post =>
    post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    post.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-rose-50 to-white">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
            Consigli dalla Comunità
          </h1>
          <p className="text-gray-600">
            Condividi e scopri consigli su relazioni, moda, bellezza e molto altro
          </p>
        </div>

        <div className="mb-6 flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Cerca consigli..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-transparent"
            />
          </div>
          {user && (
            <button
              onClick={() => setShowNewPostModal(true)}
              className="px-6 py-3 bg-rose-600 text-white rounded-xl hover:bg-rose-700 transition-colors flex items-center justify-center gap-2 font-medium whitespace-nowrap"
            >
              <Plus className="w-5 h-5" />
              <span className="hidden sm:inline">Nuovo Consiglio</span>
              <span className="sm:hidden">Nuovo</span>
            </button>
          )}
        </div>

        <div className="mb-8 flex gap-2 overflow-x-auto pb-2">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`px-4 py-2 rounded-full whitespace-nowrap transition-colors ${
              selectedCategory === null
                ? 'bg-rose-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            Tutte
          </button>
          {categories.map(category => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`px-4 py-2 rounded-full whitespace-nowrap transition-colors ${
                selectedCategory === category.id
                  ? 'bg-rose-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              {category.name}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block w-8 h-8 border-4 border-rose-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : filteredPosts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPosts.map(post => (
              <AdviceCard
                key={post.id}
                post={post}
                onClick={() => {}}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-xl">
            <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              Nessun consiglio trovato
            </h3>
            <p className="text-gray-500 mb-6">
              Sii il primo a condividere un consiglio con la comunità!
            </p>
            {user && (
              <button
                onClick={() => setShowNewPostModal(true)}
                className="inline-flex items-center gap-2 px-6 py-3 bg-rose-600 text-white rounded-lg hover:bg-rose-700 transition-colors"
              >
                <Plus className="w-5 h-5" />
                Condividi un Consiglio
              </button>
            )}
          </div>
        )}

        {showNewPostModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl max-w-2xl w-full p-6 my-8 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Condividi un Consiglio</h2>
                <button
                  onClick={() => setShowNewPostModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-full"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={createPost} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    A chi è rivolto? *
                  </label>
                  <select
                    value={newPost.target_gender}
                    onChange={(e) => setNewPost({ ...newPost, target_gender: e.target.value as 'female' | 'male' | 'all' })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                    required
                  >
                    <option value="all">Tutti</option>
                    <option value="female">Solo Donne</option>
                    <option value="male">Solo Uomini</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Categoria
                  </label>
                  <select
                    value={newPost.category_id}
                    onChange={(e) => setNewPost({ ...newPost, category_id: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                  >
                    <option value="">Seleziona una categoria</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Titolo *
                  </label>
                  <input
                    type="text"
                    value={newPost.title}
                    onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                    placeholder="Es. Come superare una relazione tossica"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Contenuto *
                  </label>
                  <textarea
                    value={newPost.content}
                    onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                    placeholder="Condividi il tuo consiglio o esperienza..."
                    rows={6}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    URL Immagine (opzionale)
                  </label>
                  <input
                    type="url"
                    value={newPost.image_url}
                    onChange={(e) => setNewPost({ ...newPost, image_url: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                    placeholder="https://esempio.com/immagine.jpg"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Aggiungi un'immagine per rendere il tuo post più coinvolgente
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 bg-rose-600 text-white rounded-lg hover:bg-rose-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                >
                  {submitting ? 'Pubblicazione...' : 'Pubblica Consiglio'}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
