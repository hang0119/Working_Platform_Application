import { Button } from "@/components/ui/button"
import{
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export const WorkspaceSwitcher = () =>{

    return(
        <DropdownMenu>
            <DropdownMenuTrigger>
                <Button className="size-9 relative o">
                    A
                </Button>
            </DropdownMenuTrigger>
        </DropdownMenu>
    )
}