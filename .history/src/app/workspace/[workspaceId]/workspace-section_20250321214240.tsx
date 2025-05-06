import { Button } from "@/components/ui/button";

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
                    <FaCare
               </Button>
            </div>
            {children}
        </div>
    )
};