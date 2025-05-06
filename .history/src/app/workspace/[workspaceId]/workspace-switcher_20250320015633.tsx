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
                <Button className="">
                    A
                </Button>
            </DropdownMenuTrigger>
        </DropdownMenu>
    )
}