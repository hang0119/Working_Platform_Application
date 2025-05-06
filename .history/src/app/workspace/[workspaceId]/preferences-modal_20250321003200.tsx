import { 
    Dialog,
    DialogContent,
    DialogTrigger,
    DialogHeader,
    DialogTitle,
    DialogClose,
    DialogFooter} from "@/components/ui/dialog";

interface PreferencesModalProps{
    open:boolean;
    setOpen:(open:boolean)=>void;
    initialValue:string;
}

export const PreferencesModal = ({
    open,
    setOpen
    ,initialValue
}:PreferencesModalProps) =>{
    return(
        <Dialog>
            <DialogContent>
                <DialogHeader>
                    <D
                </DialogHeader>
            </DialogContent>
        </Dialog>
    )

}

export default PreferencesModal;