import { useCreateMessage } from "@/features/messages/api/use-create-message";
import { useGenerateUploadUrl } from "@/features/upload/api/use-generate-upload-url";
import { useCreateDraft } from "@/features/messages/api/use-create-draft";
import { useChannelId } from "@/hooks/use-channel-id";
import { useWorkspaceId } from "@/hooks/use-workspace-id";
import dynamic from "next/dynamic";
import Quill from "quill";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Id } from "../../../../../../convex/_generated/dataModel";

const Editor = dynamic(() => import("@/components/editor"),{ssr:false})

interface ChatInputProps{
    placeholder:string;
}

type CreateMessageValues = {
    channelId: Id<"channels">;
    workspaceId: Id<"workspaces">;
    body: string;
    image: Id<"_storage"> | undefined;
};


export const ChatInput = ({ placeholder } : ChatInputProps) => {
    const [editorKey, setEditorKey] = useState(0);
    const [isPending, setIsPending ] = useState(false);
    const [isDraftSaving, setIsDraftSaving] = useState(false);

    const editorRef = useRef<Quill | null>(null);

    const workspaceId = useWorkspaceId();
    const channelId = useChannelId();

    const { mutate: generateUploadUrl} = useGenerateUploadUrl();
    const { mutate: createMessage} = useCreateMessage();
    const { mutate: createDraft} = useCreateDraft();

    const handleSubmit = async({
        body,
        image
    }:{
        body:string;
        image:File | null;
    }) =>{
        if (!channelId || !workspaceId) {
            toast.error("Channel or workspace not found!");
            return;
        }
        try{
        setIsPending(true);
        editorRef?.current?.enable(false);

        const values:CreateMessageValues = {
            channelId,
            workspaceId,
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
    } catch {
        toast.error("Failed To Send Message!")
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
            toast.error("Channel or workspace not found!");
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

    return (
        <div className="px-5 w-full">
            <Editor
                key={editorKey}
                placeholder={placeholder}
                onSubmit={handleSubmit}
                onSaveDraft={handleSaveDraft}
                disabled={isPending}
                isDraftSaving={isDraftSaving}
                innerRef={editorRef}
            
            />
        </div>
    );
}
 
export default ChatInput;