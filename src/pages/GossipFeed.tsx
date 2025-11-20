import { useState, useEffect } from 'react';
import { MessageCircle, Heart, Send, Plus, X, Image as ImageIcon, UserCircle, Eye, EyeOff } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

type GossipPost = {
  id: string;
  user_id: string;
  content: string;
  image_url: string;
  is_anonymous: boolean;
  target_gender: 'female' | 'male' | 'all';
  likes_count: number;
  comments_count: number;
  created_at: string;
  profiles?: {
    full_name: string;
  };
};

type Comment = {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  is_anonymous: boolean;
  created_at: string;
  profiles?: {
    full_name: string;
  };
};

export function GossipFeed() {
  const { user, profile } = useAuth();
  const [posts, setPosts] = useState<GossipPost[]>([]);
  const [comments, setComments] = useState<{ [key: string]: Comment[] }>({});
  const [myLikes, setMyLikes] = useState<string[]>([]);
  const [showNewPostModal, setShowNewPostModal] = useState(false);
  const [selectedPost, setSelectedPost] = useState<string | null>(null);
  const [newComment, setNewComment] = useState('');
  const [commentAnonymous, setCommentAnonymous] = useState(false);

  const [newPost, setNewPost] = useState({
    content: '',
    image_url: '',
    is_anonymous: false,
    target_gender: 'all' as 'female' | 'male' | 'all',
  });

  useEffect(() => {
    loadPosts();
    if (user) {
      loadMyLikes();
    }
  }, [user, profile]);

  const loadPosts = async () => {
    const { data } = await supabase
      .from('gossip_posts')
      .select('*, profiles(full_name)')
      .order('created_at', { ascending: false });

    if (data) setPosts(data);
  };

  const loadComments = async (postId: string) => {
    const { data } = await supabase
      .from('gossip_comments')
      .select('*, profiles(full_name)')
      .eq('post_id', postId)
      .order('created_at', { ascending: true });

    if (data) {
      setComments(prev => ({ ...prev, [postId]: data }));
    }
  };

  const loadMyLikes = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('gossip_likes')
      .select('post_id')
      .eq('user_id', user.id);

    if (data) {
      setMyLikes(data.map(l => l.post_id));
    }
  };

  const createPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    await supabase.from('gossip_posts').insert({
      user_id: user.id,
      content: newPost.content,
      image_url: newPost.image_url,
      is_anonymous: newPost.is_anonymous,
      target_gender: newPost.target_gender,
    });

    setShowNewPostModal(false);
    setNewPost({ content: '', image_url: '', is_anonymous: false, target_gender: 'all' });
    loadPosts();
  };

  const toggleLike = async (postId: string) => {
    if (!user) return;

    if (myLikes.includes(postId)) {
      await supabase
        .from('gossip_likes')
        .delete()
        .eq('post_id', postId)
        .eq('user_id', user.id);

      await supabase.rpc('decrement_gossip_likes', { post_id: postId });
      setMyLikes(myLikes.filter(id => id !== postId));
    } else {
      await supabase.from('gossip_likes').insert({
        post_id: postId,
        user_id: user.id,
      });

      await supabase.rpc('increment_gossip_likes', { post_id: postId });
      setMyLikes([...myLikes, postId]);
    }

    loadPosts();
  };

  const addComment = async (postId: string) => {
    if (!user || !newComment.trim()) return;

    await supabase.from('gossip_comments').insert({
      post_id: postId,
      user_id: user.id,
      content: newComment,
      is_anonymous: commentAnonymous,
    });

    await supabase.rpc('increment_gossip_comments', { post_id: postId });

    setNewComment('');
    setCommentAnonymous(false);
    loadComments(postId);
    loadPosts();
  };

  const toggleComments = (postId: string) => {
    if (selectedPost === postId) {
      setSelectedPost(null);
    } else {
      setSelectedPost(postId);
      loadComments(postId);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">
                Gossip & Pensieri
              </h1>
              <p className="text-gray-600">
                Condividi pensieri, gossip e confidenze con la comunità
              </p>
            </div>
            {user && (
              <button
                onClick={() => setShowNewPostModal(true)}
                className="px-6 py-3 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition-colors flex items-center gap-2 font-medium"
              >
                <Plus className="w-5 h-5" />
                Nuovo Post
              </button>
            )}
          </div>
        </div>

        <div className="space-y-6">
          {posts.map(post => (
            <div key={post.id} className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center">
                  <UserCircle className="w-8 h-8 text-white" />
                </div>
                <div className="flex-1">
                  <p className="font-bold text-gray-900">
                    {post.is_anonymous ? 'Anonimo' : (post.profiles?.full_name || 'Utente')}
                  </p>
                  <p className="text-sm text-gray-500">
                    {new Date(post.created_at).toLocaleDateString('it-IT', {
                      day: 'numeric',
                      month: 'long',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
                {post.target_gender !== 'all' && (
                  <span className="text-xs font-medium px-2 py-1 rounded bg-purple-100 text-purple-600">
                    {post.target_gender === 'female' ? 'Solo Donne' : 'Solo Uomini'}
                  </span>
                )}
              </div>

              <p className="text-gray-800 mb-4 whitespace-pre-wrap">{post.content}</p>

              {post.image_url && (
                <img
                  src={post.image_url}
                  alt="Post"
                  className="w-full rounded-lg mb-4"
                />
              )}

              <div className="flex items-center gap-6 pt-4 border-t border-gray-200">
                <button
                  onClick={() => toggleLike(post.id)}
                  className={`flex items-center gap-2 transition-colors ${
                    myLikes.includes(post.id)
                      ? 'text-red-600'
                      : 'text-gray-600 hover:text-red-600'
                  }`}
                >
                  <Heart className={`w-5 h-5 ${myLikes.includes(post.id) ? 'fill-current' : ''}`} />
                  <span className="font-medium">{post.likes_count}</span>
                </button>

                <button
                  onClick={() => toggleComments(post.id)}
                  className="flex items-center gap-2 text-gray-600 hover:text-purple-600 transition-colors"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span className="font-medium">{post.comments_count}</span>
                </button>
              </div>

              {selectedPost === post.id && (
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <div className="space-y-4 mb-4">
                    {comments[post.id]?.map(comment => (
                      <div key={comment.id} className="flex gap-3">
                        <div className="w-8 h-8 bg-gradient-to-br from-purple-300 to-pink-300 rounded-full flex items-center justify-center flex-shrink-0">
                          <UserCircle className="w-6 h-6 text-white" />
                        </div>
                        <div className="flex-1 bg-gray-50 rounded-lg p-3">
                          <p className="font-medium text-sm text-gray-900 mb-1">
                            {comment.is_anonymous ? 'Anonimo' : (comment.profiles?.full_name || 'Utente')}
                          </p>
                          <p className="text-gray-800 text-sm">{comment.content}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {user && (
                    <div className="space-y-2">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newComment}
                          onChange={(e) => setNewComment(e.target.value)}
                          placeholder="Scrivi un commento..."
                          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                          onKeyPress={(e) => e.key === 'Enter' && addComment(post.id)}
                        />
                        <button
                          onClick={() => addComment(post.id)}
                          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                        >
                          <Send className="w-5 h-5" />
                        </button>
                      </div>
                      <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={commentAnonymous}
                          onChange={(e) => setCommentAnonymous(e.target.checked)}
                          className="rounded border-gray-300"
                        />
                        Commenta in anonimo
                      </label>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}

          {posts.length === 0 && (
            <div className="text-center py-12 bg-white rounded-xl">
              <MessageCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Nessun post ancora
              </h3>
              <p className="text-gray-500 mb-6">
                Sii il primo a condividere un pensiero!
              </p>
              {user && (
                <button
                  onClick={() => setShowNewPostModal(true)}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                >
                  <Plus className="w-5 h-5" />
                  Nuovo Post
                </button>
              )}
            </div>
          )}
        </div>

        {showNewPostModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Nuovo Post</h2>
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
                    onChange={(e) => setNewPost({ ...newPost, target_gender: e.target.value as any })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                    required
                  >
                    <option value="all">Tutti</option>
                    <option value="female">Solo Donne</option>
                    <option value="male">Solo Uomini</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Contenuto *
                  </label>
                  <textarea
                    value={newPost.content}
                    onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                    placeholder="Condividi un pensiero, gossip o confidenza..."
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
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                    placeholder="https://esempio.com/immagine.jpg"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="anonymous"
                    checked={newPost.is_anonymous}
                    onChange={(e) => setNewPost({ ...newPost, is_anonymous: e.target.checked })}
                    className="rounded border-gray-300"
                  />
                  <label htmlFor="anonymous" className="text-sm text-gray-700 flex items-center gap-2">
                    {newPost.is_anonymous ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    Pubblica in anonimo
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
                >
                  Pubblica Post
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
