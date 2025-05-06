"use client";

import { useWorkspaceId } from "@/hooks/use-workspace-id";

const MemberIdPage = () => {
    const memberId = useMember
    const workspaceId = useWorkspaceId();

    return(
        <div>
            Member Id Page
        </div>
    );

}

export default MemberIdPage;