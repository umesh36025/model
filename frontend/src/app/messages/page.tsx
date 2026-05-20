"use client";
import { useState, useEffect, useRef, Suspense } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import { messageAPI } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";
import { MessageSquare, Send, Loader2, Search } from "lucide-react";
import { timeAgo, cn } from "@/lib/utils";
import toast from "react-hot-toast";

function MessagesContent() {
  const { user } = useAuthStore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const [selectedUser, setSelectedUser] = useState<string | null>(searchParams.get("user"));
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => { if (!user) router.push("/auth/login"); }, [user, router]);

  const { data: conversations, isLoading: convLoading } = useQuery({
    queryKey: ["conversations"],
    queryFn: () => messageAPI.conversations().then((r) => r.data.data),
    enabled: !!user,
    refetchInterval: 5000,
  });

  const { data: thread, isLoading: threadLoading } = useQuery({
    queryKey: ["thread", selectedUser],
    queryFn: () => messageAPI.thread(selectedUser!).then((r) => r.data.data),
    enabled: !!selectedUser,
    refetchInterval: 3000,
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [thread]);

  const sendMutation = useMutation({
    mutationFn: (content: string) => messageAPI.send({ receiverId: selectedUser, content }),
    onSuccess: () => {
      setNewMessage("");
      queryClient.invalidateQueries({ queryKey: ["thread", selectedUser] });
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
    onError: () => toast.error("Failed to send message"),
  });

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedUser) return;
    sendMutation.mutate(newMessage.trim());
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="pt-16 h-screen flex flex-col">
        <div className="flex-1 flex overflow-hidden max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-4 gap-4">
          {/* Conversations sidebar */}
          <div className="w-80 flex-shrink-0 card flex flex-col overflow-hidden">
            <div className="p-4 border-b border-gray-100">
              <h2 className="font-bold text-gray-900 flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-primary-600" /> Messages
              </h2>
              <div className="relative mt-3">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="text" placeholder="Search conversations..." className="input pl-9 text-sm py-2" />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto">
              {convLoading ? (
                <div className="flex items-center justify-center py-10">
                  <Loader2 className="w-5 h-5 animate-spin text-primary-600" />
                </div>
              ) : !conversations?.length ? (
                <div className="text-center py-10 px-4">
                  <MessageSquare className="w-10 h-10 text-gray-200 mx-auto mb-2" />
                  <p className="text-sm text-gray-400">No conversations yet</p>
                </div>
              ) : (
                conversations.map((conv: any) => (
                  <button
                    key={conv.partner.id}
                    onClick={() => setSelectedUser(conv.partner.id)}
                    className={cn(
                      "w-full flex items-center gap-3 p-4 hover:bg-gray-50 transition-colors text-left border-b border-gray-50",
                      selectedUser === conv.partner.id && "bg-primary-50 border-primary-100"
                    )}
                  >
                    <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold flex-shrink-0">
                      {conv.partner.name?.[0] || "?"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="font-semibold text-gray-900 text-sm">{conv.partner.name}</p>
                        <p className="text-xs text-gray-400">{timeAgo(conv.lastMessage.createdAt)}</p>
                      </div>
                      <p className="text-xs text-gray-500 line-clamp-1">{conv.lastMessage.content}</p>
                    </div>
                    {conv.unreadCount > 0 && (
                      <span className="w-5 h-5 bg-primary-600 text-white text-xs rounded-full flex items-center justify-center flex-shrink-0">
                        {conv.unreadCount}
                      </span>
                    )}
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Chat area */}
          <div className="flex-1 card flex flex-col overflow-hidden">
            {!selectedUser ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                <MessageSquare className="w-16 h-16 text-gray-200 mb-4" />
                <h3 className="text-lg font-semibold text-gray-600 mb-2">Select a conversation</h3>
                <p className="text-gray-400 text-sm">Choose a conversation from the left to start chatting</p>
              </div>
            ) : (
              <>
                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {threadLoading ? (
                    <div className="flex items-center justify-center py-10">
                      <Loader2 className="w-5 h-5 animate-spin text-primary-600" />
                    </div>
                  ) : !thread?.length ? (
                    <div className="text-center py-10">
                      <p className="text-gray-400 text-sm">No messages yet. Say hello!</p>
                    </div>
                  ) : (
                    thread.map((msg: any) => {
                      const isMine = msg.senderId === user.id;
                      return (
                        <div key={msg.id} className={cn("flex", isMine ? "justify-end" : "justify-start")}>
                          {!isMine && (
                            <div className="w-7 h-7 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-600 mr-2 flex-shrink-0 mt-1">
                              {msg.sender?.name?.[0] || "?"}
                            </div>
                          )}
                          <div className={cn(
                            "max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl text-sm",
                            isMine
                              ? "bg-primary-600 text-white rounded-br-sm"
                              : "bg-gray-100 text-gray-800 rounded-bl-sm"
                          )}>
                            <p>{msg.content}</p>
                            <p className={cn("text-xs mt-1", isMine ? "text-primary-200" : "text-gray-400")}>
                              {timeAgo(msg.createdAt)}
                            </p>
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <form onSubmit={handleSend} className="p-4 border-t border-gray-100 flex gap-2">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="input flex-1 text-sm"
                    autoFocus
                  />
                  <button
                    type="submit"
                    disabled={!newMessage.trim() || sendMutation.isPending}
                    className="btn-primary px-4 flex items-center gap-2 disabled:opacity-50"
                  >
                    {sendMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function MessagesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary-600" /></div>}>
      <MessagesContent />
    </Suspense>
  );
}
