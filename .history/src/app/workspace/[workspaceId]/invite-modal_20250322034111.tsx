import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { useNewJoinCode } from "@/features/workspaces/api/use-new-join-code";
import { useConfirm } from "@/hooks/use-confirm";
import { useWorkspaceId } from "@/hooks/use-workspace-id";
import { CopyIcon, RefreshCcw } from "lucide-react";
import { toast } from "sonner";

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
    const workspaceId = useWorkspaceId();

    const [ ConfirmDialog, confirm ] = useConfirm(
        "Are You Sure?",
        "This Will Deactivate The Current Invite Code And Generate A New One!"
    );

    const { mutate, isPending } = useNewJoinCode();

    const handleNewCode = async() =>{
        const ok = await confirm();

        if(!ok) return;

        mutate({workspaceId},{
            onSuccess:() => {
                toast.success("Invite Code Regenerated!");
            },
            onError:() =>{
                toast.error("Failed to Regenerate Invite Code!");
            },
        })
    }

    const handleCopy = () =>{
        const inviteLink = `${window.location.origin}/join${workspaceId}`

        navigator.clipboard
        .writeText(inviteLink)
        .then(()=>toast.success("Invite Link Copied to Clipboard!"));
    };

    return(
        <>
        <ConfirmDialog/>
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Invite People to {name}</DialogTitle>
                    <DialogDescription>
                        Use the Code Below to Invite People to Your Workspace
                    </DialogDescription>
                </DialogHeader>
                <div className="flex flex-col gap-y-4 items-center justify-center py-10">
                    <p className="text-4xl font-bold tracking-widest uppercase">
                        {joinCode}
                    </p>
                    <Button
                        onClick={handleCopy}
                        variant="ghost"
                        size="sm"
                    >
                        Copy Link
                        <CopyIcon className="size-4 ml-2"/>
                    </Button> 
                </div>
                <div className="flex items-center justify-between w-full">
                    <Button onClick={handleNewCode} variant="outline">
                        New Code
                        <RefreshCcw className="size-4 ml-2"/>
                    </Button>
                    <DialogClose asChild>
                        <Button>Close</Button>
                    </DialogClose>
                </div>
            </DialogContent>
        </Dialog>
    </>
        
    )
}