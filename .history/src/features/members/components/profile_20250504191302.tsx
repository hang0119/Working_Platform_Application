import {Id} from "../../../../convex/_generated/dataModel"
import { useGetMember} from "../api/use-get-member";

interface ProfileProps{
    memberId:Id<"members">;
    onClose:() =>void;
};

export const Profile =({memberId, onClose}:ProfileProps) =>{
    const {data:member, isLoading:isLoadingMember} = useGetMember({id:memberId});


    return(
        <div>
            Profile
        </div>
    );
};