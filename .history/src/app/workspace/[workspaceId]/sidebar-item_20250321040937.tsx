import { Button } from "@/components/ui/button";
import { Link, LucideIcon } from "lucide-react";
import { IconType } from "react-icons/lib";



interface SidebarItemProps{
    label:string;
    id:string;
    icon:LucideIcon | IconType;
}

export const SidebarItem = () =>({
    label,
    id,
    icon: Icon,
}: SidebarItemProps) => {

    const workspaceId = 
    return (
        <Button>
            <Link href={`/workspace/`}>

            </Link>
        </Button>
    )
};