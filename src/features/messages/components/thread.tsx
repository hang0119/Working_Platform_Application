import { Button } from "@/components/ui/button";
import { Id, Doc } from "../../../../convex/_generated/dataModel";
import { XIcon } from "lucide-react";
import { useGetMessage } from "@/features/messages/api/use-get-message";
import { useGetMessages } from "@/features/messages/api/use-get-messages";
import { Loader, AlertTriangle } from "lucide-react";
import { Message } from "@/components/message";
import { useCurrentMember } from "@/features/members/api/use-current-member";
import { useWorkspaceId } from "@/hooks/use-workspace-id";
import { useState, useRef } from "react";
import dynamic from "next/dynamic";
import Quill from "quill";
import { useCreateMessage } from "@/features/messages/api/use-create-message";
import { useGenerateUploadUrl } from "@/features/upload/api/use-generate-upload-url";
import { useCreateDraft } from "@/features/messages/api/use-create-draft";
import { useChannelId } from "@/hooks/use-channel-id";
import { toast } from "sonner";
import { format, isToday, isYesterday, differenceInMinutes } from "date-fns";

const TIME_THRESHOLD = 5;

const Editor = dynamic(() => import("@/components/editor"),{ssr:false});

interface ThreadProps{
    messageId:Id<"messages">;
    onClose:() => void;
};

type CreateMessageValues = {
    channelId: Id<"channels">;
    workspaceId: Id<"workspaces">;
    parentMessageId:Id<"messages">;
    body: string;
    image: Id<"_storage"> | undefined;
};

interface MessageWithUser extends Doc<"messages"> {
    user: {
        _id: Id<"users">;
        name: string;
        image: string;
    };
    reactions: Array<Omit<Doc<"reactions">, "memberId"> & {
        count: number;
        memberIds: Id<"members">[];
    }>;
    threadCount?: number;
    threadImage?: string;
    threadName?: string;
    threadTimestamp?: number;
}

const formatDateLabel = (dateStr:string) =>{
    const date = new Date(dateStr);
    if(isToday(date)) return "Today";
    if(isYesterday(date)) return "Yesterday";
    return format(date, "EEEE, MMMM d")
}

export const Thread = ({messageId, onClose }: ThreadProps) => {
    const workspaceId = useWorkspaceId();
    const channelId = useChannelId();

    const [editingId, setEditingId] = useState<Id<"messages"> | null>(null);
    const [editorKey, setEditorKey] = useState(0);
    const [isPending, setIsPending ] = useState(false);
    const [isDraftSaving, setIsDraftSaving] = useState(false);

    const editorRef = useRef<Quill | null>(null);
        
    const { mutate: generateUploadUrl} = useGenerateUploadUrl();
    const { mutate: createMessage} = useCreateMessage();
    const { mutate: createDraft} = useCreateDraft();

    const { data:currentMember } = useCurrentMember({workspaceId});
    const { data:message, isLoading:loadingMessage } = useGetMessage({id:messageId});
    const { results, status, loadMore } = useGetMessages({
        channelId,
        parentMessageId:messageId,
    });

    const canLoadMore = status === "CanLoadMore";
    const isLoadingMore = status === "LoadingMore";

    const handleSubmit = async({
        body,
        image
    }:{
        body:string;
        image:File | null;
    }) =>{
        if (!channelId || !workspaceId) {
            toast.error("Missing channel or workspace information");
            return;
        }

        try{
        setIsPending(true);
        editorRef?.current?.enable(false);

        const values:CreateMessageValues = {
            channelId,
            workspaceId,
            parentMessageId:messageId,
            body,
            image:undefined,
        };

        if(image){
            const url = await generateUploadUrl({} , {throwError:true});

            if(!url){
                throw new Error("Url Not Found!");
            }

            const result = await fetch(url, {
                method:"POST",
                headers:{ "Content-Type":image.type},
                body:image,
            });

            if(!result.ok){
                throw new Error("Failed To Upload Image!");
            }

            const { storageId } = await result.json();

            values.image = storageId;
        }
        await createMessage(values,{throwError:true});

        setEditorKey((prevKey) => prevKey + 1);
        } catch(err){
            console.error("Failed to send message:", err);
            toast.error("Failed To Send Message!");
    } finally{
        setIsPending(false);
        editorRef?.current?.enable(true);
    }
};

    const handleSaveDraft = async({
        body,
        image
    }:{
        body:string;
        image:File | null;
    }) =>{
        if (!channelId || !workspaceId) {
            toast.error("Missing channel or workspace information");
            return;
        }

        if (isDraftSaving) {
            return; // Prevent duplicate submissions
        }

        try{
            setIsDraftSaving(true);
            editorRef?.current?.enable(false);

            let imageId: Id<"_storage"> | undefined;

            if(image){
                const url = await generateUploadUrl({} , {throwError:true});

                if(!url){
                    throw new Error("Url Not Found!");
                }

                const result = await fetch(url, {
                    method:"POST",
                    headers:{ "Content-Type":image.type},
                    body:image,
                });

                if(!result.ok){
                    throw new Error("Failed To Upload Image!");
                }

                const { storageId } = await result.json();
                imageId = storageId;
            }

            createDraft({
                channelId,
                workspaceId,
                parentMessageId: messageId,
                body,
                image: imageId,
            }, {
                throwError: true,
                onSuccess: () => {
                    toast.success("Draft saved successfully!");
                    setEditorKey((prevKey) => prevKey + 1);
                },
                onError: (error: Error) => {
                    console.error("Failed to save draft:", error);
                    toast.error("Failed to save draft!");
                }
            });
        } catch(error){
            console.error("Failed to save draft:", error);
            toast.error("Failed to save draft!");
        } finally{
            setIsDraftSaving(false);
        editorRef?.current?.enable(true);
    }
};

  const groupedMessages = results?.reduce(
        (groups, message: MessageWithUser) => {
            const date = new Date(message._creationTime);
            const dateKey = format(date,"yyy-MM-dd");
            if(!groups[dateKey]){
                groups[dateKey] = [];
            }
            groups[dateKey].unshift(message);
            return groups;
        },
        {} as Record<string, MessageWithUser[]>
    );

    if(loadingMessage || status === "LoadingFirstPage"){
        return(
            <div className="h-full flex flex-col">
                <div className="h-[49px] flex justify-between items-center px-4 border-b">
                    <p className="text-lg font-bold">Thread</p>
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

    if(!message){
        return(
            <div className="h-full flex flex-col">
                <div className="h-[49px] flex justify-between items-center px-4 border-b">
                    <p className="text-lg font-bold">Thread</p>
                    <Button onClick={onClose} size="iconSm" variant="ghost">
                        <XIcon className="size-5 stroke-[1.5]"/>
                    </Button>
                </div>
                <div className="flex flex-col gap-y-2 h-full items-center justify-center">
                    <AlertTriangle className="size-5 text-muted-foreground"/>
                    <p className="text-sm text-muted-foreground">Message Not Found</p>
                </div>
            </div>
        );
    }

    return(
        <div className="h-full flex flex-col">
            <div className="h-[49px] flex justify-between items-center px-4 border-b">
                <p className="text-lg font-bold">Thread</p>
                <Button onClick={onClose} size="iconSm" variant="ghost">
                    <XIcon className="size-5 stroke-[1.5]"/>
                </Button>
            </div>
            <div className="flex-1 flex flex-col-reverse pb-4 overflow-y-auto messages-scrollbar">
                {Object.entries(groupedMessages || {}).map(([dateKey, messages])=>(
                    <div key={dateKey}>
                                <div className="text-center my-2 relative">
                                    <hr className="absolute top-1/2 left-0 right-0 border-t border-gray-300"/>
                                    <span className="relative inline-block bg-white px-4 py-1 rounded-full text-xs border-gray-300 shadow-sm">
                                        {formatDateLabel(dateKey)}
                                    </span>
                                </div>
                        {(messages as MessageWithUser[]).map((message, index)=>{
                            const prevMessage = (messages as MessageWithUser[])[index - 1];
                                    const isCompact = 
                                        prevMessage &&
                                        prevMessage.user?._id === message.user?._id &&
                                        differenceInMinutes(
                                            new Date(message._creationTime),
                                            new Date(prevMessage._creationTime)
                                        ) < TIME_THRESHOLD;
                
                                    return(
                                      <Message
                                        key={message._id}
                                        id={message._id}
                                        memberId={message.memberId}
                                        authorImage={message.user.image}
                                        authorName={message.user.name}
                                        isAuthor={message.memberId === currentMember?._id}
                                        reactions={message.reactions}
                                        body={message.body}
                                        image={message.image}
                                        updatedAt={message.updatedAt}
                                        createdAt={message._creationTime}
                                        isEditing={editingId === message._id}
                                        setEditingId={setEditingId}
                                        isCompact={isCompact}
                                        hideThreadButton
                                        threadCount={message.threadCount}
                                        threadImage={message.threadImage}
                                        threadName={message.threadName}
                                        threadTimestamp={message.threadTimestamp}
                                      />
                                    )
                                })}
                            </div>     
                        ))}
                        <div
                            className="h-1"
                            ref={(el) =>{
                                if(el){
                                    const observer = new IntersectionObserver(
                                        ([entry]) => {
                                            if(entry.isIntersecting && canLoadMore){
                                                loadMore();
                                            }
                                        },
                                        {threshold:1.0}
                                    );
                
                                    observer.observe(el)
                
                                    return() => observer.disconnect();
                                }
                            }}
                        />
                         {isLoadingMore && (
                            <div className="text-center my-2 relative">
                                <hr className="absolute top-1/2 left-0 right-0 border-t border-gray-300"/>
                                <span className="relative inline-block bg-white px-4 py-1 rounded-full text-xs border-gray-300 shadow-sm">
                                <Loader/>
                                </span>
                            </div>
                        )}
                <Message
                    hideThreadButton
                    memberId={message.memberId}
                    authorImage={message.user.image}
                    authorName={message.user.name}
                    isAuthor={message.memberId === currentMember?._id}
                    body={message.body}
                    image={message.image}
                    createdAt={message._creationTime}
                    updatedAt={message.updatedAt}
                    id={message._id}
                    reactions={message.reactions}
                    isEditing={editingId === message._id}
                    setEditingId={setEditingId}
                />
            </div>
            <div className="px-4">
                <Editor
                    key={editorKey}
                    onSubmit={handleSubmit}
                    onSaveDraft={handleSaveDraft}
                    innerRef={editorRef}
                    disabled={isPending}
                    isDraftSaving={isDraftSaving}
                    placeholder="Reply..."
                />
            </div>
        </div>
    );
};