interface MessageListProps{
    memberName?:string;
    memberImage?:string;
    channelName?:string;
    channelCreationTime?:number;
    variant?:"channel" | "thread" | "conversation"
    data: GetMessagesR
}