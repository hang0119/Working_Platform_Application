import { Id } from "../../convex/_generated/dataModel"

interface MessageProps{
    id:Id<"messages">;
    memberId:Id<"members">;
    authorImage?:string;
    authorImage?:string;

    isAuthor:boolean;
    reactions:boolean;
    
}