"use client";

import { useWorkspaceId } from "@/hooks/use-workspace-id";


const WorkspaceIdPage = ()=>{
    const workspaceId = useWorkspaceId();
    const router = useRou

    return ( 
        <div>
            Workspace id page
        </div>
     );
}
 
export default WorkspaceIdPage;