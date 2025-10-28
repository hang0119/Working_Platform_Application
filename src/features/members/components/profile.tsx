import { Button } from "@/components/ui/button";
import { Id } from "../../../../convex/_generated/dataModel"
import { useGetMember} from "../api/use-get-member";
import { XIcon, Loader,AlertTriangle, MailIcon, ChevronDownIcon, TrophyIcon } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";
import { useUpdateMember } from "../api/use-update-member";
import { useRemoveMember } from "../api/use-remove-member";
import { useCurrentMember } from "../api/use-current-member";
import { useWorkspaceId } from "@/hooks/use-workspace-id";
import { toast } from "sonner";
import { useConfirm } from "@hooks/use-confirm";
import { useRouter } from "next/navigation";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger, DropdownMenuRadioGroup, DropdownMenuRadioItem} from "@/components/ui/dropdown-menu"
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

interface ProfileProps{
    memberId:Id<"members">;
    onClose:() =>void;
};

export const Profile =({memberId, onClose}:ProfileProps) =>{
    const router = useRouter();
    const workspaceId = useWorkspaceId();

    const [ UpdateDialog, confirmUpdate ] = useConfirm(
        "Change Role",
        "Are You Sure You Want To Change This Member's Role?",
    );

    const [ LeaveDialog, confirmLeave ] = useConfirm(
        "Leave Workspace",
        "Are You Sure You Want To Levae This Workspace?",
    );

    const [ RemoveDialog, confirmRemove ] = useConfirm(
        "Remove Member",
        "Are You Sure You Want To Remove This Member?",
    );


    const { data: member, isLoading:isLoadingMember} = useGetMember({id:memberId});
    const { data: currentMember, isLoading: isLoadingCurrentMember } = useCurrentMember({
        workspaceId
    });

    const { mutate:updateMember, isPending:isUpdatingMember } = useUpdateMember();
    const { mutate:removeMember, isPending:isRemovingMember } = useRemoveMember();

    // 查询成就
    const achievements = useQuery(
        api.achievements.getUserAchievements,
        member?.userId ? { userId: member.userId } : "skip"
    );

    const onRemove = async() => {
        const ok = await confirmRemove();
        if(!ok) return;
        removeMember({ id:memberId },{
            onSuccess:() => {
                toast.success("Member Removed!");
                onClose();
            },
            onError:() =>{
                toast.error("Failed To Remove Member!");
            }
        })
    };

    const onLeave = async() => {
        const ok = await confirmLeave();
        if(!ok) return;
        removeMember({ id:memberId } , {
            onSuccess:() => {
                router.replace("/");
                toast.success("You Left The Workspace!");
                onClose();
            },
            onError:() =>{
                toast.error("Failed To Leave The Workspace!");
            }
        })
    };

    const onUpdate = async(role:"admin" | "member") => {
        const ok = await confirmUpdate();
        if(!ok) return;

        updateMember({ id:memberId, role } , {
            onSuccess:() => {
                toast.success("Role Changed!");
                onClose();
            },
            onError:() => {
                toast.error("Failed To Change Role!");
            }
        });
    };


    if(isLoadingMember || isLoadingCurrentMember){
        return(
            <div className="h-full flex flex-col">
                <div className="h-[49px] flex justify-between items-center px-4 border-b">
                    <p className="text-lg font-bold">Profile</p>
                    <Button onClick={onClose} size="iconSm" variant="ghost">
                        <XIcon className="size-5 stroke-[1.5]"/>
                    </Button>
                </div>
                <div className="flex flex-col gap-y-2 h-full items-center justify-center">
                    <Loader className="size-5 animate-spin text-muted-foreground"/>
                </div>
            </div>
        );
    }

    if(!member){
        return(
            <div className="h-full flex flex-col">
                <div className="h-[49px] flex justify-between items-center px-4 border-b">
                    <p className="text-lg font-bold">Profile</p>
                    <Button onClick={onClose} size="iconSm" variant="ghost">
                        <XIcon className="size-5 stroke-[1.5]"/>
                    </Button>
                </div>
                <div className="flex flex-col gap-y-2 h-full items-center justify-center">
                    <AlertTriangle className="size-5 text-muted-foreground"/>
                    <p className="text-sm text-muted-foreground">Profile Not Found</p>
                </div>
            </div>
        );
    }

    const avatarFallback = member.user.name?.[0] ?? "M";

    return(
        <>
        <RemoveDialog/>
        <LeaveDialog/>
        <UpdateDialog/>
        <div className="h-full flex flex-col">
        <div className="h-[49px] flex justify-between items-center px-4 border-b">
            <p className="text-lg font-bold">Profile</p>
            <Button onClick={onClose} size="iconSm" variant="ghost">
                <XIcon className="size-5 stroke-[1.5]"/>
            </Button>
        </div>
        <div className="flex flex-col items-center justify-center p-4">
            <Avatar className="max-w-[256px] max-h-[256px] size-full">
                <AvatarImage src={member.user.image}/>
                <AvatarFallback className="aspect-square text-6xl">
                    {avatarFallback}
                </AvatarFallback>
            </Avatar>
        </div>
        <div className="flex flex-col p-4">
            <p className="text-xl font-bold">{member.user.name}</p>
            {currentMember?.role === "admin" &&  
                currentMember?._id !== memberId ?(
                    <div className="flex gap-2 items-center mt-4">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" className="capitalize flex-1">
                                {member.role} <ChevronDownIcon className="size-4 ml-2"/>
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-full">
                            <DropdownMenuRadioGroup
                                value={member.role}
                                onValueChange={(role) => onUpdate(role as "admin" | "member")}
                            >
                                <DropdownMenuRadioItem value="admin">
                                    Admin
                                </DropdownMenuRadioItem>
                                <DropdownMenuRadioItem value="member">
                                    Member
                                </DropdownMenuRadioItem>
                            </DropdownMenuRadioGroup>
                        </DropdownMenuContent>
                    </DropdownMenu>
                    <Button onClick={onRemove} variant="outline" className="capitalize flex-1">
                      Remove
                    </Button>
                  </div>
                ) : currentMember?._id === memberId &&
                currentMember?.role !== "admin" ? (
                    <div className="mt-4">
                        <Button onClick={onLeave} variant="outline" className="w-full">
                            Leave
                        </Button>
                    </div>
                ): null
            }
        </div>
        <Separator />
        <div className="flex flex-col p-4">
            <p className="text-sm font-bold mb-4">Contact Information</p>
            <div className="flex items-center gap-2">
                <div className="size-9 rounded-md bg-muted flex items-center justify-center">
                    <MailIcon className="size-4"/>
                </div>
                <div className="flex flex-col">
                    <p className="text-[13px] font-semibold text-muted-foreground">
                        Email Address
                    </p>
                    <Link
                        href={ `mailto:${member.user.email}`}
                        className="text-sm hover:underline text-[#1264a3]"
                    >
                        {member.user.email}
                    </Link>
                </div>
            </div>
        </div>
        <Separator />
        <div className="flex flex-col p-4">
            <p className="text-sm font-bold mb-4">Achievements</p>
            {achievements && achievements.length > 0 ? (
                <div className="flex flex-wrap gap-3">
                    {achievements.map((ach) => (
                        <div
                            key={ach.key}
                            className="flex flex-col items-center p-2 rounded bg-slate-100 dark:bg-slate-800 shadow"
                            title={ach.description}
                        >
                            {ach.icon === "trophy" ? (
                                <TrophyIcon className="w-8 h-8 text-yellow-500" />
                            ) : (
                                <span className="text-3xl">{ach.icon}</span>
                            )}
                            <span className="text-xs font-semibold mt-1">{ach.name}</span>
                        </div>
                    ))}
                </div>
            ) : (
                <span className="text-xs text-muted-foreground">No achievements yet.</span>
            )}
        </div>
    </div>
    </>
    );
}