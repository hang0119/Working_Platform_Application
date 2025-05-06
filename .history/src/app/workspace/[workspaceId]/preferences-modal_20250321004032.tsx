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
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="p-0 bg-gray-50 overflow-hidden">
                <DialogHeader className="p-4 border-b bg-white">
                    <DialogTitle>
                        {value}
                    </DialogTitle>
                </DialogHeader>
                <div>
                    
                </div>
            </DialogContent>
        </Dialog>
    )

}

export default PreferencesModal;