import { Doc ,i} from "convex/_generated/dataModel";

interface ReactionsProps{
    data:Array<
        Omit<Doc<"reactions">,"memberId">&{
            count:number;
            memberIds:Id<"members">
        }
    >
}