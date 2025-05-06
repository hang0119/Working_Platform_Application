import dynamic from "next/dynamic";

const Editor = dynamic(() => import("@/components/editor"),{ssr:false})

const ChatInput = () => {
    return (
        <div className="px-5 w-full">
            <Editor 
                placeholder="Test Placeholder"
                onSubmit={()=>{}}
            />
        </div>
    );
}
 
export default ChatInput;