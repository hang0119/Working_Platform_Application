import { Button } from "@/components/ui/button";
import { FaCaretDown } from "react-icons/fa";

interface WorkspaceSectionProps{
    children:React.ReactNode;
    label:string;
    hint:string;
    onNew?:()=>void;
};

export const WorkspaceSection = ({
    children,
    label,
    hint,
    onNew,
}: WorkspaceSectionProps)=>{
    return(
        <div className="flex flex-col mt-3 px-2">
            <div className="flex items-center px-3.5 group">
               <Button>
                    <FaCaretDown className=""/>
               </Button>
            </div>
            {children}
        </div>
    )
};