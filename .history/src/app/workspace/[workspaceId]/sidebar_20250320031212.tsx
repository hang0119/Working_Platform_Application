import { UserButton } from "@/features/auth/components/user-button"
import { WorkspaceSwitcher } from "./workspace-switcher"
import { SidebarButton } from "./sidebar-button"
import { Home, MessageSquare } from "lucide-react"

export const Sidebar = ()=>{
    return(
        <div className="w-[70px] h-full bg-[#481349] flex flex-col gap-y-4 items-center pt-[9px] pb-4">
            <WorkspaceSwitcher/>
            <SidebarButton icon={Home} label="Home" isActive/>
            <SidebarButton icon={MessageSquare} label="Home" isActive/>
            <SidebarButton icon={Home} label="Home" isActive/>
            <SidebarButton icon={Home} label="Home" isActive/>
            <div className="flex flex-col items-center justify-center gap-y-1 mt-auto">
                <UserButton/>
            </div>
        </div>
    )
}