"use client";

import { useWorkspaceId } from "@/hooks/use-workspace-id";
import { useMemberId } from "@/hooks/use-member-id";
import { Loader, AlertTriangle } from "lucide-react";
import { useCreateOrGetConversation } from "@/features/conversations/api/use-create-or-get-conversation";
import { useEffect, useState } from "react";
import { Id } from "../../../../../../convex/_generated/dataModel"
import { toast } from "sonner";
import { Conversation } from "@/app/workspace/[workspaceId]/member/[memberId]/conversation";

const MemberIdPage = () => {
    const memberId = useMemberId();
    const workspaceId = useWorkspaceId();
    const [error, setError] = useState<string | null>(null);
    const [conversationId, setConversationId] = useState<Id<"conversations"> | null>(null);

    const { mutate, isPending } = useCreateOrGetConversation();

    useEffect(() => {
        if (!workspaceId || !memberId) {
            setError("Missing workspace or member information");
            return;
        }

        // 重置状态
        setError(null);
        setConversationId(null);

        mutate({
            workspaceId,
            memberId,
        }, {
            onSuccess(data) {
                if (!data) {
                    setError("Failed to create conversation");
                    return;
                }
                setConversationId(data);
                setError(null);
            },
            onError(error) {
                console.error("Conversation error:", error);
                const errorMessage = error?.message || "Failed to create or get conversation";
                setError(errorMessage);
                toast.error(errorMessage);
            }
        });
    }, [memberId, workspaceId, mutate]);

    if (error) {
        return (
            <div className="h-full flex items-center justify-center">
                <AlertTriangle className="size-6 text-red-500 mr-2"/>
                <span className="text-sm text-red-500">
                    {error}
                </span>
            </div>
        );
    }

    if (isPending) {
        return (
            <div className="h-full flex items-center justify-center">
                <Loader className="size-6 animate-spin text-muted-foreground"/>
                <span className="ml-2 text-sm text-muted-foreground">
                    Creating conversation...
                </span>
            </div>
        );
    }

    if (!conversationId) {
        return (
            <div className="h-full flex items-center justify-center">
                <AlertTriangle className="size-6 text-muted-foreground"/>
                <span className="ml-2 text-sm text-muted-foreground">
                    Conversation Not Found
                </span>
            </div>
        );
    }


    return (
        <div className="h-full flex flex-col overflow-hidden bg-background">
            <Conversation conversationId={conversationId} />
        </div>
    );
}

export default MemberIdPage;