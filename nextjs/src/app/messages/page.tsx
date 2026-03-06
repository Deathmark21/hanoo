'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, Send, User as UserIcon, Loader2 } from 'lucide-react';
import { supabase, getCurrentUser } from '@/lib/supabase/client';

interface Conversation {
  id: string;
  other_user: any;
  last_message: string;
  last_message_time: string;
  unread: number;
}

export default function MessagesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const targetUserId = searchParams.get('userId');
  const listingIdParam = searchParams.get('listingId');

  const [user, setUser] = useState<any>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [conversationSearch, setConversationSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [activeListingId] = useState<string | null>(listingIdParam);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const init = async () => {
      const currentUser = await getCurrentUser();
      if (!currentUser) {
        router.push('/auth/login');
        return;
      }

      setUser(currentUser);
      const loadedConversations = await fetchConversations(currentUser.id);

      if (targetUserId && targetUserId !== currentUser.id) {
        let directConversation = loadedConversations.find((conv) => conv.id === targetUserId);

        if (!directConversation) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', targetUserId)
            .single();

          directConversation = {
            id: targetUserId,
            other_user: profile,
            last_message: '',
            last_message_time: new Date().toISOString(),
            unread: 0,
          };
        }

        await handleSelectConversation(directConversation, currentUser.id);
      }

      setIsLoading(false);
    };

    init();
  }, [router, targetUserId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel(`messages-${user.id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        async (payload) => {
          const msg = payload.new as any;
          const involved = msg.sender_id === user.id || msg.receiver_id === user.id;
          if (!involved) return;

          await fetchConversations(user.id);
          if (
            selectedConversation &&
            (msg.sender_id === selectedConversation.id || msg.receiver_id === selectedConversation.id)
          ) {
            await fetchMessages(selectedConversation.id, user.id);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, selectedConversation]);

  const fetchConversations = async (userId: string) => {
    const { data } = await supabase
      .from('messages')
      .select('*')
      .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
      .order('created_at', { ascending: false });

    const convMap = new Map<string, Conversation>();

    data?.forEach((msg) => {
      const otherId = msg.sender_id === userId ? msg.receiver_id : msg.sender_id;
      if (!otherId) {
        return;
      }

      if (!convMap.has(otherId)) {
        convMap.set(otherId, {
          id: otherId,
          other_user: null,
          last_message: msg.content,
          last_message_time: msg.created_at,
          unread: msg.receiver_id === userId && !msg.is_read ? 1 : 0,
        });
      }
    });

    const result = await Promise.all(
      Array.from(convMap.values()).map(async (conv) => {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', conv.id)
          .single();
        return { ...conv, other_user: profile };
      })
    );

    setConversations(result);
    return result;
  };

  const fetchMessages = async (conversationId: string, userId: string) => {
    const { data } = await supabase
      .from('messages')
      .select('*')
      .or(`and(sender_id.eq.${userId},receiver_id.eq.${conversationId}),and(sender_id.eq.${conversationId},receiver_id.eq.${userId})`)
      .order('created_at', { ascending: true });

    setMessages(data || []);

    await supabase
      .from('messages')
      .update({ is_read: true })
      .eq('receiver_id', userId)
      .eq('sender_id', conversationId);
  };

  const handleSelectConversation = async (conv: Conversation, userIdParam?: string) => {
    const activeUserId = userIdParam || user?.id;
    if (!activeUserId) {
      return;
    }

    setSelectedConversation(conv);
    await fetchMessages(conv.id, activeUserId);
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation || !user) return;

    const { error } = await supabase.from('messages').insert({
      sender_id: user.id,
      receiver_id: selectedConversation.id,
      listing_id: activeListingId || null,
      content: newMessage,
    });

    if (!error) {
      setNewMessage('');
      await fetchMessages(selectedConversation.id, user.id);
      await fetchConversations(user.id);
    }
  };

  const filteredConversations = useMemo(() => {
    const q = conversationSearch.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter((conv) => {
      const name = (conv.other_user?.full_name || '').toLowerCase();
      const username = (conv.other_user?.username || '').toLowerCase();
      const preview = (conv.last_message || '').toLowerCase();
      return name.includes(q) || username.includes(q) || preview.includes(q);
    });
  }, [conversations, conversationSearch]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-yellow-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto py-8 px-4">
        <h1 className="text-2xl font-bold text-slate-900 mb-6">Messages</h1>

        <div className="bg-white rounded-2xl shadow-sm overflow-hidden h-[600px] flex">
          <div className="w-1/3 border-r">
            <div className="p-4 border-b">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={conversationSearch}
                  onChange={(e) => setConversationSearch(e.target.value)}
                  placeholder="Search conversations..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg"
                />
              </div>
            </div>
            <div className="overflow-y-auto h-[calc(100%-65px)]">
              {filteredConversations.length === 0 ? (
                <div className="p-8 text-center text-gray-500">No conversations yet</div>
              ) : (
                filteredConversations.map((conv) => (
                  <button
                    key={conv.id}
                    onClick={() => handleSelectConversation(conv)}
                    className={`w-full p-4 flex items-center gap-3 hover:bg-gray-50 transition-colors ${
                      selectedConversation?.id === conv.id ? 'bg-yellow-50' : ''
                    }`}
                  >
                    <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                      {conv.other_user?.avatar_url ? (
                        <img src={conv.other_user.avatar_url} alt="" className="w-full h-full rounded-full object-cover" />
                      ) : (
                        <UserIcon className="w-6 h-6 text-yellow-600" />
                      )}
                    </div>
                    <div className="flex-1 text-left">
                      <p className="font-medium">{conv.other_user?.full_name || 'Unknown User'}</p>
                      <p className="text-sm text-gray-500 truncate">{conv.last_message || 'No messages yet'}</p>
                    </div>
                    {conv.unread > 0 && <span className="bg-yellow-500 text-white text-xs px-2 py-1 rounded-full">{conv.unread}</span>}
                  </button>
                ))
              )}
            </div>
          </div>

          <div className="flex-1 flex flex-col">
            {selectedConversation ? (
              <>
                <div className="p-4 border-b flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                      {selectedConversation.other_user?.avatar_url ? (
                        <img
                          src={selectedConversation.other_user.avatar_url}
                          alt=""
                          className="w-full h-full rounded-full object-cover"
                        />
                      ) : (
                        <UserIcon className="w-5 h-5 text-yellow-600" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium">{selectedConversation.other_user?.full_name || 'Unknown'}</p>
                      <p className="text-xs text-gray-500">Direct chat</p>
                    </div>
                  </div>
                  {activeListingId && <span className="text-xs px-2 py-1 rounded-full bg-yellow-100 text-yellow-800">About listing</span>}
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {messages.map((msg) => (
                    <div key={msg.id} className={`flex ${msg.sender_id === user?.id ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[70%] px-4 py-2 rounded-2xl ${
                          msg.sender_id === user?.id ? 'bg-yellow-500 text-white' : 'bg-gray-100 text-gray-900'
                        }`}
                      >
                        <p>{msg.content}</p>
                        <p className={`text-xs mt-1 ${msg.sender_id === user?.id ? 'text-white/70' : 'text-gray-500'}`}>
                          {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>

                <div className="p-4 border-t">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                      placeholder="Type a message..."
                      className="flex-1 px-4 py-2 border border-gray-200 rounded-full focus:outline-none focus:border-yellow-500"
                    />
                    <button onClick={handleSendMessage} className="p-3 bg-yellow-500 text-white rounded-full hover:bg-yellow-600">
                      <Send className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-gray-500">Select a conversation to start messaging</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
