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
    setOpen
}

export const PreferencesModal = () =>{
    return(
        <div>
            Preference Modsal
        </div>
    )

}

export default PreferencesModal;