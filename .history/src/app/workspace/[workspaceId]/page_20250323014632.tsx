"use client";

import { useWorkspaceId } from "@/hooks/use-workspace-id";
import { useRouter } from "next/navigation";


const WorkspaceIdPage = ()=>{
    const workspaceId = useWorkspaceId();
    const router = useRouter();
    const [ open, setOpen ] = useCrae

    return ( 
        <div>
            Workspace id page
        </div>
     );
}
 
export default WorkspaceIdPage;