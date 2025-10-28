import { Avatar , AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { formatDistanceToNow } from "date-fns";
import { ChevronRight } from "lucide-react";

interface ThreadBarProps{
    count?:number;
    image?:string;
    timestamp?:number;
    name?:string;
    onClick?:() => void;
};

export const ThreadBar=({
    count,
    image,
    name = "Member",
    timestamp,
    onClick,
}: ThreadBarProps) =>{
    const avatarFallback = name.charAt(0).toUpperCase();



    if(!count || !timestamp || count === 0) return null;

    return(
        <button
            onClick={onClick}
            className="p-2 mt-2 rounded-md bg-slate-50 hover:bg-slate-100 border border-slate-200 hover:border-slate-300 flex items-center justify-start group/thread-bar transition max-w-[600px] min-h-[32px]"
            style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0' }}
        >
            <div className="flex items-center gap-2 overflow-hidden">
                 <Avatar className="size-6 shrink-0">
                    <AvatarImage src={image} />
                    <AvatarFallback>
                        {avatarFallback}
                    </AvatarFallback>
                </Avatar>
                <span className="text-xs text-sky-700 hover:underline font-bold truncate">
                    {count} {count > 1 ? "replies" : "reply"}
                </span>
                <span className="text-xs text-muted-foreground truncate group-hover/thread-bar:hidden block">
                    Last Reply {formatDistanceToNow(timestamp,{addSuffix:true})}
                </span>
                <span className="text-xs text-muted-foreground truncate group-hover/thread-bar:block">
                    View Thread
                </span>
            </div>
            <ChevronRight
                className="size-4 text-muted-foreground ml-auto opacity-0 group-hover/thread-bar:opacity-100 transition shrink-0"
            />
        </button>
    )
}