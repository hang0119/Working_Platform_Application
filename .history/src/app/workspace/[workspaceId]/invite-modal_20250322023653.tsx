import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

interface InviteModalProps{
    open:boolean;
    setOpen:(open:boolean) => void;
};

export const InviteModal = ({}) =>{
    return(
        <Dialog>
            Invite Modal
        </Dialog>
        
    )
}