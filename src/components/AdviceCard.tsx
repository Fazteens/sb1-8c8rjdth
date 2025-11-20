import { Heart, MessageCircle, User } from 'lucide-react';
import { AdvicePost } from '../lib/supabase';

interface AdviceCardProps {
  post: AdvicePost;
  onClick: () => void;
}

export function AdviceCard({ post, onClick }: AdviceCardProps) {
  return (
    <div
      onClick={onClick}
      className="bg-white rounded-xl shadow-sm hover:shadow-md transition-all cursor-pointer overflow-hidden group"
    >
      {post.image_url && (
        <div className="h-48 overflow-hidden">
          <img
            src={post.image_url}
            alt={post.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
      )}

      <div className="p-5">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 bg-gradient-to-br from-rose-400 to-pink-500 rounded-full flex items-center justify-center">
            <User className="w-4 h-4 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">
              {post.author_name || post.profiles?.full_name || 'Utente'}
            </p>
          </div>
          {post.advice_categories && (
            <span className="px-2 py-1 bg-rose-50 text-rose-700 text-xs font-medium rounded-full">
              {post.advice_categories.name}
            </span>
          )}
        </div>

        <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
          {post.title}
        </h3>

        <p className="text-gray-600 text-sm line-clamp-3 mb-4">
          {post.content}
        </p>


        <div className="flex items-center gap-4 text-sm text-gray-500">
          <div className="flex items-center gap-1 hover:text-rose-600 transition-colors">
            <Heart className="w-4 h-4" />
            <span>{post.likes_count}</span>
          </div>
          <div className="flex items-center gap-1 hover:text-rose-600 transition-colors">
            <MessageCircle className="w-4 h-4" />
            <span>{post.comments_count}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
