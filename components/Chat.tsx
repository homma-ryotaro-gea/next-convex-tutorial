"use client";

import { useMutation, useQuery } from "convex/react";
import { useEffect, useRef, useState } from "react";
import { api } from "../convex/_generated/api";
import { Id } from "../convex/_generated/dataModel";

interface ChatProps {
  channelId: Id<"channels">;
}

export default function Chat({ channelId }: ChatProps) {
  const [message, setMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const messages = useQuery(api.chat.listMessages, { channelId });
  const channel = useQuery(api.chat.getChannel, { channelId });
  const currentUserId = useQuery(api.chat.getCurrentUserId);
  const sendMessage = useMutation(api.chat.sendMessage);
  
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };
  
  useEffect(() => {
    scrollToBottom();
  }, [messages]);
  
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    
    try {
      await sendMessage({
        channelId,
        content: message.trim(),
      });
      setMessage("");
    } catch (error) {
      console.error("メッセージの送信に失敗しました:", error);
    }
  };
  
  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString("ja-JP", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };
  
  // 現在のユーザーがメッセージの送信者かどうかを判定
  const isCurrentUser = (authorId: Id<"users"> | undefined) => {
    return currentUserId && authorId && currentUserId === authorId;
  };
  
  if (!channel) {
    return <div className="p-4">チャンネルを読み込み中...</div>;
  }
  
  return (
    <div className="flex flex-col h-full">
      {/* チャンネルヘッダー */}
      <div className="bg-gray-100 p-4 border-b">
        <h2 className="text-lg font-semibold">#{channel.name}</h2>
        {channel.description && (
          <p className="text-sm text-gray-600">{channel.description}</p>
        )}
      </div>
      
      {/* メッセージエリア */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages?.map((msg) => (
          <div
            key={msg._id}
            className={`flex ${
              msg.messageType === "system" ? "justify-center" : "justify-start"
            }`}
          >
            <div
              className={`max-w-xs lg:max-w-md px-3 py-2 rounded-lg ${
                msg.messageType === "system"
                  ? "bg-gray-200 text-gray-700 text-sm"
                  : isCurrentUser(msg.authorId)
                  ? "bg-blue-500 text-white ml-auto"
                  : "bg-gray-300 text-gray-800"
              }`}
            >
              <div className="text-sm">
                {msg.messageType === "system" ? (
                  <span className="italic">{msg.content}</span>
                ) : (
                  <>
                    <span className="font-medium">
                      {msg.author 
                        ? (isCurrentUser(msg.authorId) 
                            ? "あなた" 
                            : (msg.author.name || msg.author.email || "不明なユーザー")
                          )
                        : "システム"
                      }
                    </span>
                    <span className="text-xs ml-2 opacity-75">
                      {formatTime(msg.createdAt)}
                    </span>
                  </>
                )}
              </div>
              {msg.messageType !== "system" && (
                <div className="mt-1">{msg.content}</div>
              )}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      
      {/* メッセージ入力フォーム */}
      <form onSubmit={handleSendMessage} className="p-4 border-t">
        <div className="flex space-x-2">
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="メッセージを入力..."
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={!message.trim()}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            送信
          </button>
        </div>
      </form>
    </div>
  );
}
