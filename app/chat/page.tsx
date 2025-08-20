"use client";

import { useQuery } from "convex/react";
import { useEffect, useState } from "react";
import ChannelList from "../../components/ChannelList";
import Chat from "../../components/Chat";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";

export default function ChatPage() {
  const [selectedChannelId, setSelectedChannelId] = useState<Id<"channels"> | null>(null);
  const channels = useQuery(api.chat.listChannels);
  
  // 初回読み込み時に最初のチャンネルを選択
  useEffect(() => {
    if (channels && channels.length > 0 && !selectedChannelId) {
      setSelectedChannelId(channels[0]._id);
    }
  }, [channels, selectedChannelId]);
  
  const handleChannelSelect = (channelId: Id<"channels">) => {
    setSelectedChannelId(channelId);
  };
  
  if (!channels) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">読み込み中...</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="flex h-screen bg-white">
      <ChannelList
        selectedChannelId={selectedChannelId}
        onChannelSelect={handleChannelSelect}
      />
      
      <div className="flex-1">
        {selectedChannelId ? (
          <Chat channelId={selectedChannelId} />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-500">
            <div className="text-center">
              <h3 className="text-lg font-medium mb-2">チャンネルを選択してください</h3>
              <p>左側のチャンネルリストからチャンネルを選択するか、新しいチャンネルを作成してください。</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
