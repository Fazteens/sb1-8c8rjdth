import { useState, useEffect, useRef } from 'react';
import { Send, Search, Users, Plus, Lock, Globe, ImagePlus, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

type Group = {
  id: string;
  name: string;
  description: string;
  image_url: string;
  creator_id: string;
  is_private: boolean;
  gender_restricted: 'female' | 'male' | 'all';
  created_at: string;
  member_count?: number;
};

type GroupMessage = {
  id: string;
  group_id: string;
  user_id: string;
  content: string;
  image_url: string;
  created_at: string;
  profiles?: {
    full_name: string;
  };
};

export function Groups() {
  const { user, profile } = useAuth();
  const [groups, setGroups] = useState<Group[]>([]);
  const [myGroups, setMyGroups] = useState<string[]>([]);
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const [messages, setMessages] = useState<GroupMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [newGroup, setNewGroup] = useState({
    name: '',
    description: '',
    is_private: false,
    gender_restricted: 'all' as 'female' | 'male' | 'all',
  });

  useEffect(() => {
    if (user) {
      loadGroups();
      loadMyGroups();
    }
  }, [user, profile]);

  useEffect(() => {
    if (selectedGroup) {
      loadMessages();
      const subscription = supabase
        .channel(`group_${selectedGroup}`)
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'group_messages',
            filter: `group_id=eq.${selectedGroup}`,
          },
          (payload) => {
            loadMessages();
          }
        )
        .subscribe();

      return () => {
        subscription.unsubscribe();
      };
    }
  }, [selectedGroup]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadGroups = async () => {
    const { data } = await supabase
      .from('groups')
      .select('*')
      .order('created_at', { ascending: false });

    if (data) {
      const filtered = data.filter((group) => {
        if (group.gender_restricted === 'all') return true;
        if (!profile) return group.gender_restricted === 'all';
        return group.gender_restricted === profile.gender || group.gender_restricted === 'all';
      });

      const groupsWithCounts = await Promise.all(
        filtered.map(async (group) => {
          const { count } = await supabase
            .from('group_members')
            .select('*', { count: 'exact', head: true })
            .eq('group_id', group.id);

          return { ...group, member_count: count || 0 };
        })
      );
      setGroups(groupsWithCounts);
    }
  };

  const loadMyGroups = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('group_members')
      .select('group_id')
      .eq('user_id', user.id);

    if (data) {
      setMyGroups(data.map((m) => m.group_id));
    }
  };

  const loadMessages = async () => {
    if (!selectedGroup) return;

    const { data } = await supabase
      .from('group_messages')
      .select(`
        *,
        profiles(full_name)
      `)
      .eq('group_id', selectedGroup)
      .order('created_at', { ascending: true });

    if (data) {
      setMessages(data);
    }
  };

  const createGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newGroup.name.trim()) return;

    setLoading(true);

    const { data: group, error: groupError } = await supabase
      .from('groups')
      .insert({
        name: newGroup.name,
        description: newGroup.description,
        creator_id: user.id,
        is_private: newGroup.is_private,
        gender_restricted: newGroup.gender_restricted,
      })
      .select()
      .single();

    if (group && !groupError) {
      await supabase.from('group_members').insert({
        group_id: group.id,
        user_id: user.id,
        role: 'admin',
      });

      await loadGroups();
      await loadMyGroups();
      setShowCreateModal(false);
      setNewGroup({ name: '', description: '', is_private: false, gender_restricted: 'all' });
    }

    setLoading(false);
  };

  const joinGroup = async (groupId: string) => {
    if (!user) return;

    await supabase.from('group_members').insert({
      group_id: groupId,
      user_id: user.id,
      role: 'member',
    });

    await loadMyGroups();
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user || !selectedGroup) return;

    setLoading(true);

    await supabase.from('group_messages').insert({
      group_id: selectedGroup,
      user_id: user.id,
      content: newMessage.trim(),
    });

    setNewMessage('');
    setLoading(false);
  };

  const selectedGroupData = groups.find((g) => g.id === selectedGroup);
  const isMember = selectedGroup ? myGroups.includes(selectedGroup) : false;

  const filteredGroups = groups.filter((group) =>
    group.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getGenderColor = (gender: string) => {
    if (gender === 'female') return 'from-rose-400 to-pink-500';
    if (gender === 'male') return 'from-blue-400 to-blue-600';
    return 'from-purple-400 to-purple-600';
  };

  const getGenderBadge = (gender: string) => {
    if (gender === 'female') return 'Solo Donne';
    if (gender === 'male') return 'Solo Uomini';
    return 'Tutti';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto h-[calc(100vh-4rem)] flex flex-col md:flex-row">
        <div className="w-full md:w-80 bg-white border-r border-b md:border-b-0 flex flex-col max-h-[40vh] md:max-h-none">
          <div className="p-4 border-b">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-2xl font-bold text-gray-900">Gruppi</h1>
              <button
                onClick={() => setShowCreateModal(true)}
                className="p-2 bg-rose-600 text-white rounded-full hover:bg-rose-700 transition-colors"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Cerca gruppi..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {filteredGroups.length > 0 ? (
              filteredGroups.map((group) => (
                <button
                  key={group.id}
                  onClick={() => setSelectedGroup(group.id)}
                  className={`w-full p-4 flex items-center gap-3 hover:bg-gray-50 transition-colors border-b ${
                    selectedGroup === group.id ? 'bg-rose-50' : ''
                  }`}
                >
                  <div
                    className={`w-12 h-12 rounded-full bg-gradient-to-br ${getGenderColor(
                      group.gender_restricted
                    )} flex items-center justify-center text-white`}
                  >
                    <Users className="w-6 h-6" />
                  </div>
                  <div className="flex-1 text-left">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-gray-900">{group.name}</p>
                      {group.is_private && <Lock className="w-3 h-3 text-gray-500" />}
                    </div>
                    <p className="text-sm text-gray-500">
                      {group.member_count} membri
                    </p>
                  </div>
                </button>
              ))
            ) : (
              <div className="p-8 text-center text-gray-500">
                <p>Nessun gruppo trovato</p>
              </div>
            )}
          </div>
        </div>

        <div className="flex-1 flex flex-col min-h-0">
          {selectedGroup ? (
            <>
              <div className="bg-white border-b p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-12 h-12 rounded-full bg-gradient-to-br ${getGenderColor(
                        selectedGroupData?.gender_restricted || 'all'
                      )} flex items-center justify-center text-white`}
                    >
                      <Users className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="font-bold text-gray-900">
                          {selectedGroupData?.name}
                        </h2>
                        {selectedGroupData?.is_private && (
                          <Lock className="w-4 h-4 text-gray-500" />
                        )}
                      </div>
                      <p className="text-sm text-gray-500">
                        {selectedGroupData?.member_count} membri •{' '}
                        {getGenderBadge(selectedGroupData?.gender_restricted || 'all')}
                      </p>
                    </div>
                  </div>
                  {!isMember && (
                    <button
                      onClick={() => joinGroup(selectedGroup)}
                      className="px-4 py-2 bg-rose-600 text-white rounded-lg hover:bg-rose-700 transition-colors"
                    >
                      Unisciti
                    </button>
                  )}
                </div>
              </div>

              {isMember ? (
                <>
                  <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50">
                    {messages.map((message) => {
                      const isMe = message.user_id === user?.id;
                      return (
                        <div key={message.id} className="flex gap-3">
                          <div
                            className={`w-10 h-10 rounded-full bg-gradient-to-br ${getGenderColor(
                              selectedGroupData?.gender_restricted || 'all'
                            )} flex items-center justify-center text-white font-bold flex-shrink-0`}
                          >
                            {message.profiles?.full_name.charAt(0).toUpperCase()}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <p className="font-semibold text-sm text-gray-900">
                                {message.profiles?.full_name}
                              </p>
                              <p className="text-xs text-gray-500">
                                {new Date(message.created_at).toLocaleTimeString('it-IT', {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </p>
                            </div>
                            <div className="bg-white border rounded-lg p-3">
                              <p className="text-gray-900">{message.content}</p>
                            </div>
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
                      placeholder="Scrivi un messaggio nel gruppo..."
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
                    <div
                      className={`w-24 h-24 mx-auto mb-4 bg-gradient-to-br ${getGenderColor(
                        selectedGroupData?.gender_restricted || 'all'
                      )} rounded-full flex items-center justify-center`}
                    >
                      <Lock className="w-12 h-12 text-white" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                      Gruppo Privato
                    </h2>
                    <p className="text-gray-600 mb-6">
                      Unisciti al gruppo per vedere i messaggi
                    </p>
                    <button
                      onClick={() => joinGroup(selectedGroup)}
                      className="px-6 py-3 bg-rose-600 text-white rounded-lg hover:bg-rose-700 transition-colors"
                    >
                      Unisciti al Gruppo
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center bg-gray-50">
              <div className="text-center">
                <div className="w-24 h-24 mx-auto mb-4 bg-gradient-to-br from-rose-400 to-pink-500 rounded-full flex items-center justify-center">
                  <Users className="w-12 h-12 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  Seleziona un gruppo
                </h2>
                <p className="text-gray-600">
                  Scegli un gruppo dalla lista o creane uno nuovo
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Crea Nuovo Gruppo</h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-2 hover:bg-gray-100 rounded-full"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={createGroup} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nome Gruppo
                </label>
                <input
                  type="text"
                  value={newGroup.name}
                  onChange={(e) => setNewGroup({ ...newGroup, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                  placeholder="Es. Donne Imprenditrici"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Descrizione
                </label>
                <textarea
                  value={newGroup.description}
                  onChange={(e) =>
                    setNewGroup({ ...newGroup, description: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                  placeholder="Descrivi il gruppo..."
                  rows={3}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Restrizioni di Genere
                </label>
                <select
                  value={newGroup.gender_restricted}
                  onChange={(e) =>
                    setNewGroup({
                      ...newGroup,
                      gender_restricted: e.target.value as 'female' | 'male' | 'all',
                    })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                >
                  <option value="all">Aperto a Tutti</option>
                  <option value="female">Solo Donne</option>
                  <option value="male">Solo Uomini</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="private"
                  checked={newGroup.is_private}
                  onChange={(e) =>
                    setNewGroup({ ...newGroup, is_private: e.target.checked })
                  }
                  className="w-4 h-4 text-rose-600 focus:ring-rose-500"
                />
                <label htmlFor="private" className="text-sm text-gray-700">
                  Gruppo Privato
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-rose-600 text-white rounded-lg hover:bg-rose-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Creazione...' : 'Crea Gruppo'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
