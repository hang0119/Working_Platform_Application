import { useState, useRef, useEffect } from "react";
import { format, isToday, isYesterday, differenceInMinutes } from "date-fns";
import { GetMessagesReturnType } from "@/features/messages/api/use-get-messages";
import { useWorkspaceId } from "@/hooks/use-workspace-id";
import { useCurrentMember } from "@/features/members/api/use-current-member";
import { Message } from "./message";
import { ChannelHero } from "./channel-hero";
import { ConversationHero } from "./conversation-hero";
import { Loader } from "lucide-react";
import { cn } from "@/lib/utils";
import { Id } from "../../convex/_generated/dataModel";

const TIME_THRESHOLD = 5;

interface MessageListProps {
  memberName?: string;
  memberImage?: string;
  channelName?: string;
  channelCreationTime?: number;
  variant?: "channel" | "thread" | "conversation";
  data: GetMessagesReturnType | undefined;
  loadMore: () => void;
  isLoadingMore: boolean;
  canLoadMore: boolean;
}

const formatDateLabel = (dateStr: string) => {
  const date = new Date(dateStr);
  if (isToday(date)) return "Today";
  if (isYesterday(date)) return "Yesterday";
  return format(date, "EEEE, MMMM d");
};

export const MessageList = ({
  memberName,
  memberImage,
  channelName,
  channelCreationTime,
  data,
  variant = "channel",
  loadMore,
  isLoadingMore,
  canLoadMore,
}: MessageListProps) => {
  const [editingId, setEditingId] = useState<Id<"messages"> | null>(null);
  const workspaceId = useWorkspaceId();
  const { data: currentMember } = useCurrentMember({ workspaceId });

  // 分组并排序
  const grouped = data?.reduce((acc, msg) => {
    const key = format(new Date(msg._creationTime), "yyyy-MM-dd");
    if (!acc[key]) acc[key] = [];
    acc[key].push(msg);
    return acc;
  }, {} as Record<string, typeof data>) || {};
  const sortedDates = Object.keys(grouped).sort(); // 旧到新

  // 自动滚到底部 & 加载更多时平滑恢复
  const containerRef = useRef<HTMLDivElement>(null);
  const prevHeightRef = useRef<number>(0);
  const prevScrollTopRef = useRef<number>(0);

  // 记录加载前的高度和scrollTop
  useEffect(() => {
    if (isLoadingMore && containerRef.current) {
      prevHeightRef.current = containerRef.current.scrollHeight;
      prevScrollTopRef.current = containerRef.current.scrollTop;
    }
  }, [isLoadingMore]);

  // 恢复加载前的相对位置
  useEffect(() => {
    if (!isLoadingMore && canLoadMore && containerRef.current) {
      const el = containerRef.current;
      el.scrollTop = el.scrollHeight - prevHeightRef.current + prevScrollTopRef.current;
    }
  }, [data]);

  // 新消息自动滚到底部
  useEffect(() => {
    if (!isLoadingMore && !canLoadMore && containerRef.current) {
      const el = containerRef.current;
      setTimeout(() => {
        el.scrollTop = el.scrollHeight;
      }, 0);
    }
  }, [data, isLoadingMore, canLoadMore]);

  // 页面加载时请求通知权限
  useEffect(() => {
    if (typeof window !== 'undefined' && window.Notification && Notification.permission !== 'granted') {
      Notification.requestPermission();
    }
  }, []);

  // 新消息提醒（只保留声音提醒，移除 Notification 弹窗）
  useEffect(() => {
    if (!data || data.length === 0) return;
    const lastMsg = data[data.length - 1];
    if (lastMsg && lastMsg.user?.name) {
      // 声音提醒
      const audio = new Audio('/notification.mp3');
      audio.play().catch(() => {});
    }
  }, [data]);

  return (
    <div
      ref={containerRef}
      className="flex-1 flex flex-col overflow-y-auto messages-scrollbar"
    >
      {/* ==== Hero 固定在最上方 ==== */}
      {variant === "channel" && channelName && channelCreationTime && (
        <ChannelHero name={channelName} creationTime={channelCreationTime} />
      )}
      {variant === "conversation" && (
        <ConversationHero name={memberName} image={memberImage} />
      )}

      <div className="flex-1 flex flex-col pb-4">
        {/* 顶部 IntersectionObserver 触发点 */}
        <div
          ref={el => {
            if (!el) return;
            const obs = new window.IntersectionObserver(
              ([entry]) => {
                if (entry.isIntersecting && canLoadMore) {
                  loadMore();
                }
              },
              { rootMargin: "0px 0px 100% 0px", threshold: 0.01 }
            );
            obs.observe(el);
            return () => obs.disconnect();
          }}
          style={{ height: 24 }}
        />

        {/* 加载中指示（顶部更明显） */}
        {isLoadingMore && (
          <div className="flex justify-center items-center py-2">
            <Loader className="animate-spin text-purple-500" />
            <span className="ml-2 text-xs text-purple-500">Loading more...</span>
          </div>
        )}

        {sortedDates.map((dateKey) => (
          <div key={dateKey}>
            {/* 日期分隔 */}
            <div className="flex items-center my-6">
              <div className="flex-1 h-px bg-gradient-to-r from-transparent via-purple-300 to-transparent" />
              <span className="mx-4 px-4 py-1 rounded-full text-sm font-semibold bg-purple-50 text-purple-700 border border-purple-200 shadow">
                {formatDateLabel(dateKey)}
              </span>
              <div className="flex-1 h-px bg-gradient-to-l from-transparent via-purple-300 to-transparent" />
            </div>

            {/* 当天消息 */}
            {grouped[dateKey]
              .sort((a, b) => (a._creationTime < b._creationTime ? -1 : 1))
              .map((message, idx, arr) => {
                // const prev = arr[idx - 1];
                // const isCompact =
                //   prev &&
                //   prev.user?._id === message.user?._id &&
                //   differenceInMinutes(
                //     new Date(message._creationTime),
                //     new Date(prev._creationTime)
                //   ) < TIME_THRESHOLD;

                const isAuthor = message.memberId === currentMember?._id;
                // Channel 模式统一左对齐，Conversation 模式区分左右
                const justifyClass =
                  variant === "conversation"
                    ? isAuthor
                      ? "justify-start"
                      : "justify-end"
                    : "justify-start";

                return (
                  <div
                    key={message._id}
                    className={cn("flex mb-2 px-4", justifyClass)}
                  >
                    <Message
                      id={message._id}
                      memberId={message.memberId}
                      authorImage={message.user.image}
                      authorName={message.user.name}
                      isAuthor={isAuthor}
                      reactions={message.reactions}
                      body={message.body}
                      image={message.image}
                      updatedAt={message.updatedAt}
                      createdAt={message._creationTime}
                      isEditing={editingId === message._id}
                      setEditingId={setEditingId}
                      isCompact={false}
                      hideThreadButton={variant === "thread"}
                      threadCount={message.threadCount}
                      threadImage={message.threadImage}
                      threadName={message.threadName}
                      threadTimestamp={message.threadTimestamp}
                      isRead={message.isRead}
                      variant={variant}
                    />
                  </div>
                );
              })}
          </div>
        ))}
      </div>
    </div>
  );
};
