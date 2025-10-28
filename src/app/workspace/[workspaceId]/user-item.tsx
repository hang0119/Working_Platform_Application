import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Id } from "../../../../convex/_generated/dataModel";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useWorkspaceId } from "@/hooks/use-workspace-id";
import { useChannelId } from "@/hooks/use-channel-id";
import { useCreateOrGetConversation } from "@/features/conversations/api/use-create-or-get-conversation";
import { useGetChannels } from "@/features/channels/api/use-get-channels";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

const userItemVariants = cva(
    "group flex items-center gap-2 w-full justify-start text-sm px-3 py-1.5 rounded-md transition-all",
    {
        variants: {
            variant: {
                default: "text-[#f9edffcc] hover:bg-[#5e2c5f]/40 hover:text-white",
                active: "text-[#481349] bg-white hover:bg-white font-semibold",
            }
        },
        defaultVariants: {
            variant: "default",
        }
    }
);

interface UserItemProps {
    id: Id<"members">;
    label?: string;
    image?: string;
    variant?: VariantProps<typeof userItemVariants>["variant"];
};

export const UserItem = ({
    id,
    label = "Member",
    image,
    variant,
}: UserItemProps) => {
    const workspaceId = useWorkspaceId();
    const channelId = useChannelId();
    const router = useRouter();
    const avatarFallback = label.charAt(0).toUpperCase();
    const [isNavigating, setIsNavigating] = useState(false);
    
    const { data: channels } = useGetChannels({ workspaceId: workspaceId as Id<"workspaces"> });
    const { mutate: createOrGetConversation } = useCreateOrGetConversation();

    const handleClick = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        
        if (!workspaceId || isNavigating) {
            console.log("Missing workspaceId or already navigating:", { workspaceId, isNavigating });
            return;
        }

        // 确定要使用的channelId
        let currentChannelId = channelId;
        if (!currentChannelId && channels && channels.length > 0) {
            currentChannelId = channels[0]._id;
            console.log("Using first available channel:", currentChannelId);
        }

        if (!currentChannelId) {
            console.error("No channel available for DMs");
            return;
        }

        setIsNavigating(true);
        console.log("Creating conversation with user:", { id, label, workspaceId, currentChannelId });
        
        createOrGetConversation({
            workspaceId: workspaceId as Id<"workspaces">,
            memberId: id,
        }, {
            onSuccess: (conversationId) => {
                console.log("Conversation created/found:", conversationId);
                if (conversationId) {
                    const targetUrl = `/workspace/${workspaceId}/channel/${currentChannelId}/dms/${conversationId}`;
                    console.log("Navigating to:", targetUrl);
                    
                    // 使用window.location.href确保导航成功
                    window.location.href = targetUrl;
                } else {
                    console.error("Failed to get conversation ID");
                    setIsNavigating(false);
                }
            },
            onError: (error) => {
                console.error("Error creating conversation:", error);
                setIsNavigating(false);
            },
            onSettled: () => {
                // 无论成功还是失败，2秒后重置状态（除非页面已经跳转）
                setTimeout(() => {
                    setIsNavigating(false);
                }, 2000);
            }
        });
    };

    return (
        <Button
            variant="ghost"
            size="sm"
            className={cn(userItemVariants({ variant }), "cursor-pointer")}
            onClick={handleClick}
            disabled={isNavigating}
        >
            <div className="flex items-center w-full">
                {variant === "active" && (
                    <span className="w-1 h-5 bg-[#8e49a8] rounded-r-sm mr-2" />
                )}
                {isNavigating ? (
                    <Loader2 className="size-4 animate-spin shrink-0" />
                ) : (
                <Avatar className="size-4 rounded-md shrink-0">
                    <AvatarImage className="rounded-md" src={image} />
                    <AvatarFallback className="rounded-md bg-sky-500 text-white text-xs">
                        {avatarFallback}
                    </AvatarFallback>
                </Avatar>
                )}
                <span className="ml-2 truncate">
                    {isNavigating ? "Opening..." : label}
                </span>
            </div>
        </Button>
    );
};
