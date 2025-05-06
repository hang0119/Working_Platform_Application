import { format } from "date-fns";

interface ConversationHeroProps{
    name:string;
    creationTime:number;
};

export const ConversationHero = ({name, creationTime}: ConversationHeroProps)=>{
    return(
        <div className="mt-[88px] mx-5 mb-4">
            <p className="text-2x1 font-bold flex items-center mb-2">
                # {name}
            </p>
            <p className="font-normal text-slate-800 mb-4">
                This Channel Was Created On {format(creationTime, "MMM do, yyyy")}. This Is The Very Beginning Of The <strong>{name}</strong> Channel.
            </p>
        </div>
    )
}