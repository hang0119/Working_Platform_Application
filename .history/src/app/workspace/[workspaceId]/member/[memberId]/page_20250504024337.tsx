"use client";

import { useWorkspaceId } from "@/hooks/use-workspace-id";
import { useMemberId } from "@/hooks/use-member-id";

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
            <div>
                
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