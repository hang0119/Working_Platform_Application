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

export const PreferencesModal = ({}:Pref) =>{
    return(
        <div>
            Preference Modsal
        </div>
    )

}

export default PreferencesModal;