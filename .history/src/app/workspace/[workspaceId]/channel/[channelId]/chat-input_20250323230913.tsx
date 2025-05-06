import Editor from "@/components/editor";
import dynamic from "next/dynamic";

const ChatInput = () => {
    return (
        <div className="px-5 w-full">
            <Editor/>
        </div>
    );
}
 
export default ChatInput;