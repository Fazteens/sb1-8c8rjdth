import { useState, useEffect, useRef } from 'react';
import { Send, Search, User, ImagePlus, MoreVertical } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

type Message = {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  image_url: string;
  is_read: boolean;
  created_at: string;
};

type Conversation = {
  id: string;
  user1_id: string;
  user2_id: string;
  last_message_at: string;
  profiles?: {
    id: string;
    full_name: string;
    email: string;
  };
};

export function Chat() {
  const { user, profile } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (user) {
      loadConversations();
    }
  }, [user]);

  useEffect(() => {
    if (selectedConversation) {
      loadMessages();
      const subscription = supabase
        .channel('messages')
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'direct_messages',
            filter: `sender_id=eq.${selectedConversation},receiver_id=eq.${user?.id}`
          },
          (payload) => {
            setMessages((prev) => [...prev, payload.new as Message]);
            scrollToBottom();
          }
        )
        .subscribe();

      return () => {
        subscription.unsubscribe();
      };
    }
  }, [selectedConversation, user]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadConversations = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('conversations')
      .select(`
        *,
        profiles!conversations_user2_id_fkey(id, full_name, email)
      `)
      .or(`user1_id.eq.${user.id},user2_id.eq.${user.id}`)
      .order('last_message_at', { ascending: false });

    if (data) {
      const formatted = data.map((conv: any) => ({
        ...conv,
        profiles: conv.user1_id === user.id
          ? { id: conv.user2_id, full_name: conv.profiles?.full_name || 'Utente', email: conv.profiles?.email || '' }
          : { id: conv.user1_id, full_name: conv.profiles?.full_name || 'Utente', email: conv.profiles?.email || '' }
      }));
      setConversations(formatted);
    }
  };

  const loadMessages = async () => {
    if (!user || !selectedConversation) return;

    const { data } = await supabase
      .from('direct_messages')
      .select('*')
      .or(
        `and(sender_id.eq.${user.id},receiver_id.eq.${selectedConversation}),and(sender_id.eq.${selectedConversation},receiver_id.eq.${user.id})`
      )
      .order('created_at', { ascending: true });

    if (data) {
      setMessages(data);
      markAsRead();
    }
  };

  const markAsRead = async () => {
    if (!user || !selectedConversation) return;

    await supabase
      .from('direct_messages')
      .update({ is_read: true })
      .eq('sender_id', selectedConversation)
      .eq('receiver_id', user.id)
      .eq('is_read', false);
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user || !selectedConversation) return;

    setLoading(true);

    const { data, error } = await supabase
      .from('direct_messages')
      .insert({
        sender_id: user.id,
        receiver_id: selectedConversation,
        content: newMessage.trim(),
      })
      .select()
      .single();

    if (data && !error) {
      setMessages((prev) => [...prev, data]);
      setNewMessage('');
      await loadConversations();
    }

    setLoading(false);
  };

  const selectedUser = conversations.find(
    (c) => c.profiles?.id === selectedConversation
  );

  const filteredConversations = conversations.filter((conv) =>
    conv.profiles?.full_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto h-[calc(100vh-4rem)] flex flex-col md:flex-row">
        <div className="w-full md:w-80 bg-white border-r border-b md:border-b-0 flex flex-col max-h-[40vh] md:max-h-none">
          <div className="p-4 border-b">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Messaggi</h1>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Cerca conversazioni..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {filteredConversations.length > 0 ? (
              filteredConversations.map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => setSelectedConversation(conv.profiles?.id || null)}
                  className={`w-full p-4 flex items-center gap-3 hover:bg-gray-50 transition-colors border-b ${
                    selectedConversation === conv.profiles?.id ? 'bg-rose-50' : ''
                  }`}
                >
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-rose-400 to-pink-500 flex items-center justify-center text-white font-bold">
                    {conv.profiles?.full_name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 text-left">
                    <p className="font-semibold text-gray-900">
                      {conv.profiles?.full_name}
                    </p>
                    <p className="text-sm text-gray-500 truncate">
                      {new Date(conv.last_message_at).toLocaleDateString('it-IT')}
                    </p>
                  </div>
                </button>
              ))
            ) : (
              <div className="p-8 text-center text-gray-500">
                <p>Nessuna conversazione ancora</p>
                <p className="text-sm mt-2">Inizia a chattare con qualcuno!</p>
              </div>
            )}
          </div>
        </div>

        <div className="flex-1 flex flex-col min-h-0">
          {selectedConversation ? (
            <>
              <div className="bg-white border-b p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-rose-400 to-pink-500 flex items-center justify-center text-white font-bold">
                    {selectedUser?.profiles?.full_name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h2 className="font-semibold text-gray-900">
                      {selectedUser?.profiles?.full_name}
                    </h2>
                    <p className="text-sm text-gray-500">Online</p>
                  </div>
                </div>
                <button className="p-2 hover:bg-gray-100 rounded-full">
                  <MoreVertical className="w-5 h-5 text-gray-600" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50">
                {messages.map((message) => {
                  const isMe = message.sender_id === user?.id;
                  return (
                    <div
                      key={message.id}
                      className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-md px-4 py-3 rounded-2xl ${
                          isMe
                            ? 'bg-rose-600 text-white'
                            : 'bg-white text-gray-900 border'
                        }`}
                      >
                        <p>{message.content}</p>
                        <p
                          className={`text-xs mt-1 ${
                            isMe ? 'text-rose-100' : 'text-gray-500'
                          }`}
                        >
                          {new Date(message.created_at).toLocaleTimeString('it-IT', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              <form
                onSubmit={sendMessage}
                className="bg-white border-t p-4 flex items-center gap-3"
              >
                <button
                  type="button"
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <ImagePlus className="w-6 h-6 text-gray-600" />
                </button>
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Scrivi un messaggio..."
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-full focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                />
                <button
                  type="submit"
                  disabled={loading || !newMessage.trim()}
                  className="p-3 bg-rose-600 text-white rounded-full hover:bg-rose-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send className="w-5 h-5" />
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center bg-gray-50">
              <div className="text-center">
                <div className="w-24 h-24 mx-auto mb-4 bg-gradient-to-br from-rose-400 to-pink-500 rounded-full flex items-center justify-center">
                  <User className="w-12 h-12 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  Seleziona una conversazione
                </h2>
                <p className="text-gray-600">
                  Scegli una conversazione dalla lista per iniziare a chattare
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
