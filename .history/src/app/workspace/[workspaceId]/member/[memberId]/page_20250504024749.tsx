"use client";

import { useWorkspaceId } from "@/hooks/use-workspace-id";
import { useMemberId } from "@/hooks/use-member-id";
import { Loader } from "lucide-react";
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
    if(isPending){
        return(
                <div className="h-full flex items-center justify-center">
                    <Loader className="size-6 animate-spin text-muted-foreground"/>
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