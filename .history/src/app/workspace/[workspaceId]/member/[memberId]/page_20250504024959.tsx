"use client";

import { useWorkspaceId } from "@/hooks/use-workspace-id";
import { useMemberId } from "@/hooks/use-member-id";
import { Loader, AlertTriangle } from "lucide-react";
import { useCreateOrGetConversation } from "@/features/conversations/api/use-create-or-get-conversation";
import { useEffect } from "react";


const MemberIdPage = () => {
    const memberId = useMemberId();
    const workspaceId = useWorkspaceId();

    const { data, mutate, isPending } = useCreateOrGetConversation();

    useEffect(()=>{
        mutate({
            workspaceId,
            memberId,
        })
    }, [memberId, workspaceId, mutate]);

    if(isPending){
        return(
                <div className="h-full flex items-center justify-center">
                    <Loader className="size-6 animate-spin text-muted-foreground"/>
                </div>
        )
    }
    if(!data){
        return(
                <div className="h-full flex items-center justify-center">
                    <AlertTriangle className="size-6 text-muted-foreground"/>
                    <span>
                        Conversation Not Found
                    </span>
                </div>
        )
    }

    return(
        <div>
            {JSON.stringify({memberId, workspaceId})}
        </div>
    );

}

export default MemberIdPage;