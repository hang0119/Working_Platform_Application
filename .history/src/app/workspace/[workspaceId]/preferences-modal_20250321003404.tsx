import { 
    Dialog,
    DialogContent,
    DialogTrigger,
    DialogHeader,
    DialogTitle,
    DialogClose,
    DialogFooter} from "@/components/ui/dialog";
import { useState } from "react";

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
    const [value, setValue] = useState(initialValue);

    return(
        <Dialog oprn={open} >
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>
                        {value}
                    </DialogTitle>
                </DialogHeader>
            </DialogContent>
        </Dialog>
    )

}

export default PreferencesModal;