import {Id} from "../../../../convex/_generated/"

interface ProfileProps{
    memberId:Id<"members">;
    onClose:() =>void;
};

export const Profile =({memberId, onClose}:ProfileProps) =>{
    return(
        <div>
            Profile
        </div>
    )
}