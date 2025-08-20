"use client";

import { useMutation, useQuery } from "convex/react";
import { useState } from "react";
import { api } from "../convex/_generated/api";
import { Id } from "../convex/_generated/dataModel";

interface ChannelListProps {
  selectedChannelId: Id<"channels"> | null;
  onChannelSelect: (channelId: Id<"channels">) => void;
}

export default function ChannelList({ selectedChannelId, onChannelSelect }: ChannelListProps) {
  const [newChannelName, setNewChannelName] = useState("");
  const [newChannelDescription, setNewChannelDescription] = useState("");
  const [showCreateForm, setShowCreateForm] = useState(false);
  
  const channels = useQuery(api.chat.listChannels);
  const createChannel = useMutation(api.chat.createChannel);
  
  const handleCreateChannel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChannelName.trim()) return;
    
    try {
      const result = await createChannel({
        name: newChannelName.trim(),
        description: newChannelDescription.trim() || undefined,
      });
      
      setNewChannelName("");
      setNewChannelDescription("");
      setShowCreateForm(false);
      
      // 新しく作成したチャンネルを選択
      onChannelSelect(result.channelId);
    } catch (error) {
      console.error("チャンネルの作成に失敗しました:", error);
    }
  };
  
  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString("ja-JP", {
      month: "short",
      day: "numeric",
    });
  };
  
  return (
    <div className="w-64 bg-gray-50 border-r">
      {/* ヘッダー */}
      <div className="p-4 border-b">
        <h2 className="text-lg font-semibold text-gray-800">チャンネル</h2>
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="mt-2 w-full px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 text-sm"
        >
          {showCreateForm ? "キャンセル" : "新しいチャンネル"}
        </button>
      </div>
      
      {/* チャンネル作成フォーム */}
      {showCreateForm && (
        <div className="p-4 border-b bg-white">
          <form onSubmit={handleCreateChannel}>
            <input
              type="text"
              value={newChannelName}
              onChange={(e) => setNewChannelName(e.target.value)}
              placeholder="チャンネル名"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
            <input
              type="text"
              value={newChannelDescription}
              onChange={(e) => setNewChannelDescription(e.target.value)}
              placeholder="説明（オプション）"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              disabled={!newChannelName.trim()}
              className="w-full px-3 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              作成
            </button>
          </form>
        </div>
      )}
      
      {/* チャンネル一覧 */}
      <div className="overflow-y-auto">
        {channels?.map((channel) => (
          <div
            key={channel._id}
            onClick={() => onChannelSelect(channel._id)}
            className={`p-3 cursor-pointer hover:bg-gray-100 transition-colors ${
              selectedChannelId === channel._id ? "bg-blue-100 border-r-2 border-blue-500" : ""
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-gray-800 truncate">
                  #{channel.name}
                </h3>
                {channel.description && (
                  <p className="text-sm text-gray-600 truncate">
                    {channel.description}
                  </p>
                )}
              </div>
              <span className="text-xs text-gray-500 ml-2">
                {formatDate(channel.createdAt)}
              </span>
            </div>
          </div>
        ))}
        
        {channels?.length === 0 && (
          <div className="p-4 text-center text-gray-500">
            <p>チャンネルがありません</p>
            <p className="text-sm">新しいチャンネルを作成してください</p>
          </div>
        )}
      </div>
    </div>
  );
}
