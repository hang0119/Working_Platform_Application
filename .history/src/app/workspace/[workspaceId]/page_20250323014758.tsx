"use client";

import { useCreateChannelModal } from "@/features/channels/store/use-create-channel-modal";
import { useWorkspaceId } from "@/hooks/use-workspace-id";
import { useRouter } from "next/navigation";


const WorkspaceIdPage = ()=>{
    const workspaceId = useWorkspaceId();
    const router = useRouter();
    const [ open, setOpen ] = useCreateChannelModal();
    const = {} = useGetWorks

    return ( 
        <div>
            Workspace id page
        </div>
     );
}
 
export default WorkspaceIdPage;