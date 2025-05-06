import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Id } from "../../../../convex/_generated/dataModel";

interface UserItemProps{
    id:Id<"users">;
    label?:string;
    image?:string;
    variant?:string;

}
export const UserItem = ({

}: Use) =>{
    return(
        <div>
            <Button>

            </Button>
        </div>
    )
}