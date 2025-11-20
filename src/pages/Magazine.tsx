import { useState, useEffect } from 'react';
import { Plus, Search, Eye, Heart, MessageCircle, BookOpen, Award, TrendingUp, Calendar } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { ArticleForm } from '../components/ArticleForm';

type ArticleCategory = {
  id: string;
  name: string;
  icon: string;
  description: string;
};

type Article = {
  id: string;
  author_id: string;
  title: string;
  subtitle: string;
  content: string;
  cover_image_url: string;
  views_count: number;
  likes_count: number;
  is_published: boolean;
  published_at: string;
  contest_id?: string;
  article_categories?: {
    name: string;
  };
  profiles?: {
    full_name: string;
  };
};

type Contest = {
  id: string;
  title: string;
  description: string;
  prize_description: string;
  start_date: string;
  end_date: string;
  is_active: boolean;
  article_categories?: {
    name: string;
  };
};

export function Magazine() {
  const { user, profile } = useAuth();
  const [articles, setArticles] = useState<Article[]>([]);
  const [categories, setCategories] = useState<ArticleCategory[]>([]);
  const [contests, setContests] = useState<Contest[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'articles' | 'myarticles' | 'contests'>('articles');
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [myArticles, setMyArticles] = useState<Article[]>([]);
  const [myLikes, setMyLikes] = useState<string[]>([]);
  const [showArticleForm, setShowArticleForm] = useState(false);
  const [selectedContestId, setSelectedContestId] = useState<string | undefined>();

  useEffect(() => {
    loadCategories();
    loadArticles();
    loadContests();
    if (user) {
      loadMyArticles();
      loadMyLikes();
    }
  }, [user, selectedCategory]);

  const loadCategories = async () => {
    const { data } = await supabase
      .from('article_categories')
      .select('*')
      .order('name');
    if (data) setCategories(data);
  };

  const loadArticles = async () => {
    let query = supabase
      .from('articles')
      .select('*, article_categories(name), profiles(full_name)')
      .eq('is_published', true)
      .order('published_at', { ascending: false });

    if (selectedCategory) {
      query = query.eq('category_id', selectedCategory);
    }

    const { data } = await query;
    if (data) setArticles(data);
  };

  const loadMyArticles = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('articles')
      .select('*, article_categories(name)')
      .eq('author_id', user.id)
      .order('created_at', { ascending: false });
    if (data) setMyArticles(data);
  };

  const loadContests = async () => {
    const { data } = await supabase
      .from('article_contests')
      .select('*, article_categories(name)')
      .eq('is_active', true)
      .order('end_date', { ascending: true });
    if (data) setContests(data);
  };

  const loadMyLikes = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('article_likes')
      .select('article_id')
      .eq('user_id', user.id);
    if (data) setMyLikes(data.map(l => l.article_id));
  };

  const toggleLike = async (articleId: string) => {
    if (!user) return;

    if (myLikes.includes(articleId)) {
      await supabase
        .from('article_likes')
        .delete()
        .eq('article_id', articleId)
        .eq('user_id', user.id);

      await supabase
        .from('articles')
        .update({ likes_count: articles.find(a => a.id === articleId)!.likes_count - 1 })
        .eq('id', articleId);

      setMyLikes(myLikes.filter(id => id !== articleId));
    } else {
      await supabase.from('article_likes').insert({
        article_id: articleId,
        user_id: user.id,
      });

      await supabase
        .from('articles')
        .update({ likes_count: articles.find(a => a.id === articleId)!.likes_count + 1 })
        .eq('id', articleId);

      setMyLikes([...myLikes, articleId]);
    }
    loadArticles();
  };

  const incrementViews = async (articleId: string) => {
    const article = articles.find(a => a.id === articleId);
    if (article) {
      await supabase
        .from('articles')
        .update({ views_count: article.views_count + 1 })
        .eq('id', articleId);
    }
  };

  const openArticle = (article: Article) => {
    setSelectedArticle(article);
    incrementViews(article.id);
  };

  const filteredArticles = articles.filter(a =>
    a.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.subtitle.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 to-white pb-20">
      <div className="max-w-7xl mx-auto px-4 py-4 md:py-8">
        <div className="mb-6 md:mb-8">
          <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4 mb-4">
            <div>
              <h1 className="text-2xl md:text-4xl font-bold text-gray-900 mb-2">
                FAZ Magazine
              </h1>
              <p className="text-sm md:text-base text-gray-600">
                Articoli, guide e storie su bellezza, casa, famiglia e gossip
              </p>
            </div>
            {user && (
              <button
                onClick={() => {
                  setSelectedContestId(undefined);
                  setShowArticleForm(true);
                }}
                className="w-full md:w-auto px-4 md:px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2 font-medium text-sm md:text-base"
              >
                <Plus className="w-4 h-4 md:w-5 md:h-5" />
                Scrivi Articolo
              </button>
            )}
          </div>

          <div className="flex gap-2 md:gap-4 border-b border-gray-200 mb-4 md:mb-6 overflow-x-auto">
            <button
              onClick={() => setActiveTab('articles')}
              className={`px-3 md:px-6 py-2 md:py-3 font-medium transition-colors border-b-2 whitespace-nowrap text-sm md:text-base ${
                activeTab === 'articles'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <BookOpen className="w-4 h-4 md:w-5 md:h-5 inline mr-1 md:mr-2" />
              Articoli
            </button>
            {user && (
              <button
                onClick={() => setActiveTab('myarticles')}
                className={`px-3 md:px-6 py-2 md:py-3 font-medium transition-colors border-b-2 whitespace-nowrap text-sm md:text-base ${
                  activeTab === 'myarticles'
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                <TrendingUp className="w-4 h-4 md:w-5 md:h-5 inline mr-1 md:mr-2" />
                I Miei
              </button>
            )}
            <button
              onClick={() => setActiveTab('contests')}
              className={`px-3 md:px-6 py-2 md:py-3 font-medium transition-colors border-b-2 whitespace-nowrap text-sm md:text-base ${
                activeTab === 'contests'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <Award className="w-4 h-4 md:w-5 md:h-5 inline mr-1 md:mr-2" />
              Gare
            </button>
          </div>
        </div>

        {activeTab === 'articles' && (
          <>
            <div className="mb-6 flex gap-4 flex-wrap">
              <div className="flex-1 min-w-[300px] relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Cerca articoli..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="mb-8 flex gap-2 overflow-x-auto pb-2">
              <button
                onClick={() => setSelectedCategory(null)}
                className={`px-4 py-2 rounded-full whitespace-nowrap transition-colors ${
                  selectedCategory === null
                    ? 'bg-indigo-600 text-white'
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
                      ? 'bg-indigo-600 text-white'
                      : 'bg-white text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {category.name}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredArticles.map(article => (
                <div
                  key={article.id}
                  className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow cursor-pointer"
                  onClick={() => openArticle(article)}
                >
                  <div className="h-48 bg-gradient-to-br from-indigo-100 to-purple-100">
                    {article.cover_image_url ? (
                      <img src={article.cover_image_url} alt={article.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <BookOpen className="w-16 h-16 text-indigo-300" />
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    {article.contest_id && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-600 bg-amber-50 px-2 py-1 rounded mb-2">
                        <Award className="w-3 h-3" />
                        In Gara
                      </span>
                    )}
                    <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-2 py-1 rounded">
                      {article.article_categories?.name}
                    </span>
                    <h3 className="text-lg font-bold text-gray-900 mt-2 mb-1 line-clamp-2">
                      {article.title}
                    </h3>
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                      {article.subtitle}
                    </p>
                    <p className="text-xs text-gray-500 mb-3">
                      di {article.profiles?.full_name || 'Autore'}
                    </p>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <Eye className="w-4 h-4" />
                        {article.views_count}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleLike(article.id);
                        }}
                        className={`flex items-center gap-1 ${myLikes.includes(article.id) ? 'text-red-600' : ''}`}
                      >
                        <Heart className={`w-4 h-4 ${myLikes.includes(article.id) ? 'fill-current' : ''}`} />
                        {article.likes_count}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {activeTab === 'myarticles' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">I Miei Articoli</h2>
              {myArticles.length > 0 ? (
                <div className="space-y-4">
                  {myArticles.map(article => (
                    <div key={article.id} className="border border-gray-200 rounded-lg p-4 flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className={`text-xs font-medium px-2 py-1 rounded ${
                            article.is_published
                              ? 'bg-green-50 text-green-600'
                              : 'bg-yellow-50 text-yellow-600'
                          }`}>
                            {article.is_published ? 'Pubblicato' : 'Bozza'}
                          </span>
                          {article.contest_id && (
                            <span className="text-xs font-medium text-amber-600 bg-amber-50 px-2 py-1 rounded">
                              In Gara
                            </span>
                          )}
                        </div>
                        <h3 className="font-bold text-gray-900 mb-1">{article.title}</h3>
                        <p className="text-sm text-gray-600 mb-2">{article.subtitle}</p>
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <span className="flex items-center gap-1">
                            <Eye className="w-4 h-4" />
                            {article.views_count} visualizzazioni
                          </span>
                          <span className="flex items-center gap-1">
                            <Heart className="w-4 h-4" />
                            {article.likes_count} likes
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">Non hai ancora scritto articoli</p>
              )}
            </div>
          </div>
        )}

        {activeTab === 'contests' && (
          <div className="space-y-6">
            {contests.map(contest => {
              const daysLeft = Math.ceil((new Date(contest.end_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
              return (
                <div key={contest.id} className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl shadow-lg p-6 border-2 border-amber-200">
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 bg-amber-500 rounded-full flex items-center justify-center flex-shrink-0">
                      <Award className="w-8 h-8 text-white" />
                    </div>
                    <div className="flex-1">
                      <span className="inline-block text-xs font-medium text-amber-600 bg-amber-100 px-2 py-1 rounded mb-2">
                        {contest.article_categories?.name}
                      </span>
                      <h3 className="text-2xl font-bold text-gray-900 mb-2">{contest.title}</h3>
                      <p className="text-gray-700 mb-4">{contest.description}</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div className="bg-white rounded-lg p-4">
                          <p className="text-sm font-medium text-gray-600 mb-1">Premio</p>
                          <p className="text-lg font-bold text-amber-600">{contest.prize_description}</p>
                        </div>
                        <div className="bg-white rounded-lg p-4">
                          <p className="text-sm font-medium text-gray-600 mb-1">Scadenza</p>
                          <p className="text-lg font-bold text-gray-900 flex items-center gap-2">
                            <Calendar className="w-5 h-5" />
                            {daysLeft > 0 ? `${daysLeft} giorni rimanenti` : 'Terminato'}
                          </p>
                        </div>
                      </div>
                      {user && daysLeft > 0 && (
                        <button
                          onClick={() => {
                            setSelectedContestId(contest.id);
                            setShowArticleForm(true);
                          }}
                          className="px-6 py-3 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors font-medium"
                        >
                          Partecipa alla Gara
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {contests.length === 0 && (
              <div className="text-center py-12 bg-white rounded-xl">
                <Award className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">Nessun contest attivo al momento</p>
              </div>
            )}
          </div>
        )}

        {selectedArticle && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl max-w-4xl w-full my-8 max-h-[90vh] overflow-y-auto">
              {selectedArticle.cover_image_url && (
                <img
                  src={selectedArticle.cover_image_url}
                  alt={selectedArticle.title}
                  className="w-full h-64 object-cover"
                />
              )}
              <div className="p-8">
                <button
                  onClick={() => setSelectedArticle(null)}
                  className="float-right text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
                <span className="text-sm font-medium text-indigo-600 bg-indigo-50 px-3 py-1 rounded">
                  {selectedArticle.article_categories?.name}
                </span>
                <h1 className="text-4xl font-bold text-gray-900 mt-4 mb-2">
                  {selectedArticle.title}
                </h1>
                <h2 className="text-xl text-gray-600 mb-4">
                  {selectedArticle.subtitle}
                </h2>
                <p className="text-sm text-gray-500 mb-6">
                  di {selectedArticle.profiles?.full_name} • {new Date(selectedArticle.published_at).toLocaleDateString('it-IT')}
                </p>
                <div className="flex items-center gap-6 mb-8 text-gray-600 border-y border-gray-200 py-4">
                  <span className="flex items-center gap-2">
                    <Eye className="w-5 h-5" />
                    {selectedArticle.views_count} visualizzazioni
                  </span>
                  <button
                    onClick={() => toggleLike(selectedArticle.id)}
                    className={`flex items-center gap-2 ${myLikes.includes(selectedArticle.id) ? 'text-red-600' : ''}`}
                  >
                    <Heart className={`w-5 h-5 ${myLikes.includes(selectedArticle.id) ? 'fill-current' : ''}`} />
                    {selectedArticle.likes_count} likes
                  </button>
                </div>
                <div className="prose prose-lg max-w-none">
                  <div className="whitespace-pre-wrap">{selectedArticle.content}</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {showArticleForm && (
          <ArticleForm
            onClose={() => {
              setShowArticleForm(false);
              setSelectedContestId(undefined);
            }}
            onSuccess={() => {
              loadArticles();
              loadMyArticles();
            }}
            contestId={selectedContestId}
          />
        )}
      </div>
    </div>
  );
}
