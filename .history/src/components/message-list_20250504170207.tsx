import { Id } from "../../convex/_generated/dataModel";
import { Id } from "../../../../../../convex/_generated/dataModel";

import { GetMessagesReturnType } from "@/features/messages/api/use-get-messages";
import { format, isToday, isYesterday, differenceInMinutes } from "date-fns";
import { Message } from "./message";
import { ChannelHero } from "./channel-hero";
import { useState, useRef, useEffect } from "react";
import { useWorkspaceId } from "@/hooks/use-workspace-id";
import { useCurrentMember } from "@/features/members/api/use-current-member";
import { Loader } from "lucide-react";
import ChatInput from "@/app/workspace/[workspaceId]/member/[memberId]/chat-input";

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
    const [isAtBottom, setIsAtBottom] = useState(true); // 用来判断当前是否滚动到底部

    const messageEndRef = useRef<HTMLDivElement | null>(null); // 用来引用消息列表底部

    const workspaceId = useWorkspaceId();
    const { data: currentMember } = useCurrentMember({ workspaceId });

    // 分组消息
    const groupedMessages = data?.reduce(
        (groups, message) => {
            const date = new Date(message._creationTime);
            const dateKey = format(date, "yyyy-MM-dd");
            if (!groups[dateKey]) {
                groups[dateKey] = [];
            }
            groups[dateKey].unshift(message);
            return groups;
        },
        {} as Record<string, typeof data>
    );

    // 在每次加载新消息后滚动到底部
    useEffect(() => {
        if (isAtBottom && messageEndRef.current) {
            messageEndRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [data, isAtBottom]);

    const handleScroll = (e: React.UIEvent) => {
        const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
        // 当滚动到顶部时，判断是否可以加载更多
        if (scrollTop + clientHeight >= scrollHeight - 50) {
            setIsAtBottom(true);
        } else {
            setIsAtBottom(false);
        }
    };

    return (
        <div
            className="flex-1 flex flex-col pb-4 overflow-y-auto messages-scrollbar"
            onScroll={handleScroll}
        >
            {Object.entries(groupedMessages || {}).map(([dateKey, messages]) => (
                <div key={dateKey}>
                    <div className="text-center my-2 relative">
                        <hr className="absolute top-1/2 left-0 right-0 border-t border-gray-300" />
                        <span className="relative inline-block bg-white px-4 py-1 rounded-full text-xs border-gray-300 shadow-sm">
                            {formatDateLabel(dateKey)}
                        </span>
                    </div>
                    {messages.map((message, index) => {
                        const prevMessage = messages[index - 1];
                        const isCompact =
                            prevMessage &&
                            prevMessage.user?._id === message.user?._id &&
                            differenceInMinutes(
                                new Date(message._creationTime),
                                new Date(prevMessage._creationTime)
                            ) < TIME_THRESHOLD;

                        return (
                            <Message
                                key={message._id}
                                id={message._id}
                                memberId={message.memberId}
                                authorImage={message.user.image}
                                authorName={message.user.name}
                                isAuthor={message.memberId === currentMember?._id}
                                reactions={message.reactions}
                                body={message.body}
                                image={message.image}
                                updatedAt={message.updatedAt}
                                createdAt={message._creationTime}
                                isEditing={editingId === message._id}
                                setEditingId={setEditingId}
                                isCompact={isCompact}
                                hideThreadButton={variant === "thread"}
                                threadCount={message.threadCount}
                                threadImage={message.threadImage}
                                threadTimestamp={message.threadTimestamp}
                            />
                        );
                    })}
                </div>
            ))}

            {/* 用来自动滚动到底部的空 div */}
            <div ref={messageEndRef} />
            
            {/* 加载更多功能 */}
            <div
                className="h-1"
                ref={(el) => {
                    if (el) {
                        const observer = new IntersectionObserver(
                            ([entry]) => {
                                if (entry.isIntersecting && canLoadMore) {
                                    loadMore();
                                }
                            },
                            { threshold: 1.0 }
                        );
                        observer.observe(el);
                        return () => observer.disconnect();
                    }
                }}
            />
            {isLoadingMore && (
                <div className="text-center my-2 relative">
                    <hr className="absolute top-1/2 left-0 right-0 border-t border-gray-300" />
                    <span className="relative inline-block bg-white px-4 py-1 rounded-full text-xs border-gray-300 shadow-sm">
                        <Loader />
                    </span>
                </div>
            )}

            {variant === "channel" && channelName && channelCreationTime && (
                <ChannelHero name={channelName} creationTime={channelCreationTime} />
            )}

            {/* 固定的 ChatInput */}
            <div className="fixed bottom-0 left-0 right-0 bg-white">
                <ChatInput
                    placeholder={`Message ${memberName}`}
                    conversationId={new Id("conversations", "some-conversation-id")} // 使用 Id 生成器创建一个实际的 ID
                />
            </div>
        </div>
    );
};
