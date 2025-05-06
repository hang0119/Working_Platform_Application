import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { useCreateWorkspaceModal } from "../store/use-create-workspace-modal"

export const CraeteWorkSpaceModal = () =>{
    const [ open, setOpen ] = useCreateWorkspaceModal();

    return(
        <div>
            
        </div>
    )
};