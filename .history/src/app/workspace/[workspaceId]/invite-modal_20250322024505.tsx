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
    name:string;
    joinCode:string;
};

export const InviteModal = ({
    open, 
    setOpen,
    name,
    joinCode,
}:InviteModalProps) =>{
    return(
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Invite People to {name}</DialogTitle>
                    <DialogDescription>
                        Use the Code Below to Invite People to Your Workspace
                    </DialogDescription>
                </DialogHeader>
                <div className="flex flex-col gap-y-4 items-center justify-center py-10">
                    <p className="text-4x1 font-bold tracking-widest uppercase">
                        {joinCode}
                    </p>
                </div>
            </DialogContent>
        </Dialog>
        
    )
}