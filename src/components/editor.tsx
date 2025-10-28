import Quill, { type QuillOptions } from "quill";
import "quill/dist/quill.snow.css";
import { RefObject, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Button } from "./ui/button";
import { PiTextAa } from "react-icons/pi";
import { ImageIcon, Keyboard, SmileIcon, XIcon } from "lucide-react";
import { MdSend } from "react-icons/md";
import { Hint } from "./hint";
import { Delta, Op } from "quill/core";
import { cn } from "@/lib/utils";
import { EmojiPopover } from "./emoji-popover";
import Image from "next/image";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";

// Helper function to convert Quill Delta to plain text
const deltaToText = (delta: Delta | undefined): string => {
  if (!delta || !delta.ops) return "";
  
  return delta.ops
    .map((op: any) => {
      if (typeof op.insert === "string") {
        return op.insert;
      }
      return "";
    })
    .join("")
    .trim();
}; 

type EditorValue = {
  image: File | null;
  body: string;
};

interface EditorProps {
  onSubmit: ({ image, body }: EditorValue) => void;
  onCancel?: () => void;
  onSaveDraft?: ({ image, body }: EditorValue) => void;
  placeholder?: string;
  defaultValue?: Delta | Op[];
  disabled?: boolean;
  isDraftSaving?: boolean;
  innerRef?: RefObject<Quill | null>;
  variant?: "create" | "update";
}

const Editor = ({
  onCancel,
  onSubmit,
  onSaveDraft,
  placeholder = "Write Something...",
  defaultValue = [],
  disabled = false,
  isDraftSaving = false,
  innerRef,
  variant = "create",
}: EditorProps) => {
  const [text, setText] = useState("");
  const [isToolbarVisible, setIsToolbarVisible] = useState(true);
  const [image, setImage] = useState<File | null>(null);
  const [showSaveDraftDialog, setShowSaveDraftDialog] = useState(false);
  const [pendingDraftData, setPendingDraftData] = useState<EditorValue | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const submitRef = useRef(onSubmit);
  const placeholderRef = useRef(placeholder);
  const quillRef = useRef<Quill | null>(null);
  const defaultValueRef = useRef(defaultValue);
  const disableRef = useRef(disabled);
  const imageElementRef = useRef<HTMLInputElement>(null);

  useLayoutEffect(() => {
    submitRef.current = onSubmit;
    placeholderRef.current = placeholder;
    defaultValueRef.current = defaultValue;
    disableRef.current = disabled;
  });

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const editorContainer = container.appendChild(
      container.ownerDocument.createElement("div")
    );

    const options: QuillOptions = {
      theme: "snow",
      placeholder: placeholderRef.current,
      modules: {
        keyboard: {
          bindings: {
            enter: {
              key: "Enter",
              handler: () => {
                const text = quill.getText();
                const addedImage = imageElementRef.current?.files?.[0] || null;

                const isEmpty = !addedImage && text.replace(/<(.|\n)*?>/g, "").trim().length === 0;

                if(isEmpty) return;

                const body = deltaToText(quill.getContents());
                submitRef.current?.({body, image : addedImage})

                return;
              },
            },
            shift_enter:{
              key:"Enter",
              shiftKey:true,
              handler:() => {
                quill.insertText(quill.getSelection()?.index || 0, "\n");
              }
            }
          },
        },
      },
    };
    

    const quill = new Quill(editorContainer, options);
    quillRef.current = quill;
    quillRef.current.focus();

    if (innerRef) {
      innerRef.current = quill;
    }

    quill.setContents(defaultValueRef.current);
    setText(quill.getText());

    quill.on(Quill.events.TEXT_CHANGE, () => {
      setText(quill.getText());
    });

    return () => {
      quill.off(Quill.events.TEXT_CHANGE);
      if (container) {
        container.innerHTML = "";
      }
      if (quillRef.current) {
        quillRef.current = null;
      }
      if (innerRef) {
        innerRef.current = null;
      }
    };
  }, [innerRef]);

  const toggleToolbar = () => {
    setIsToolbarVisible((current) => !current);
    const toolbarElement = containerRef.current?.querySelector(".ql-toolbar");

    if(toolbarElement){
      toolbarElement.classList.toggle("hidden");
    }
  };

  const onEmojiSelect = (emoji:any) => {
    const quill = quillRef.current;

    quill?.insertText(quill?.getSelection()?.index || 0, emoji.native);
  }

  const isEmpty =!image && text.replace(/<(.|\n)*?>/g, "").trim().length === 0;

  const handleSaveDraft = () => {
    if (!onSaveDraft) return;
    
    const draftData = {
      body: deltaToText(quillRef.current?.getContents()),
      image,
    };
    
    setPendingDraftData(draftData);
    setShowSaveDraftDialog(true);
  };

  const confirmSaveDraft = () => {
    if (!pendingDraftData || !onSaveDraft) return;
    
    onSaveDraft(pendingDraftData);
    setShowSaveDraftDialog(false);
    setPendingDraftData(null);
  };

  console.log({isEmpty, text});

  return (
    <div className="flex flex-col">
      <input 
          type="file"
          accept="image/*"
          ref={ imageElementRef }
          onChange={(event) => setImage(event.target.files![0])}
          className="hidden"
      />
      <div className={cn(
        "flex flex-col border border-slate-200 rounded-md overflow-hidden focus-within:border-slate-300 focus-within:shadow-sm transition bg-white",
        disabled && "opacity-50"
      )}>
        <div ref={containerRef} className="h-full ql-custom" />
        {!!image && (
          <div className="p-2">
            <div className="relative size-[62px] flex items-center justify-center group/image">
                <Hint label="Remove Image">
                <button
                  onClick={() =>{
                    setImage(null);
                    imageElementRef.current!.value = "";
                  }}
                  className="hidden group-hover/image:flex rounded-full bg-black/70 hover:bg-black absolute -top-2.5 -right-2.5 text-white size-6 z-[4] border-2 border-white items-center justify-center"
                >
                  <XIcon className="size-3.5"/>
                </button>
                </Hint>
                <Image
                  src={URL.createObjectURL(image)}
                  alt="Uploaded"
                  fill
                  className="rounded-xl overflow-hidden border object-cover"
                  />
            </div>
          </div>
        )}
        <div className="flex px-2 pb-2 z-[5]">
          <Hint label={isToolbarVisible ? "Hide Formatting" : "Show Formatting"}>
            <Button
              disabled={disabled}
              size="iconSm"
              variant="ghost"
              onClick={toggleToolbar}
            >
              <PiTextAa className="size-4" />
            </Button>
          </Hint>
          <EmojiPopover onEmojiSelect={onEmojiSelect}>
            <Button
              disabled={disabled}
              size="iconSm"
              variant="ghost"
            >
              <SmileIcon className="size-4" />
            </Button>
          </EmojiPopover>
          {variant === "update" && (
            <div className="ml-auto flex items-center gap-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={onCancel}
                disabled={disabled}
              >
                Cancel
              </Button>
              <Button
                disabled={disabled || isEmpty}
                onClick={() => {}}
                size="sm"
                className="bg-[#007a5a] hover:bg-[#007a5a]/80 text-white"
              >
                Save
              </Button>
            </div>
          )}
          {variant === "create" && (
            <Hint label="Image">
              <Button
                disabled={false}
                size="iconSm"
                variant="ghost"
                onClick={() => imageElementRef.current?.click()}
              >
                <ImageIcon className="size-4" />
              </Button>
            </Hint>
          )}
          {variant === "create" && (
            <div className="ml-auto flex items-center gap-x-2">
              {onSaveDraft && (
                <Button
                  disabled={disabled || isEmpty || isDraftSaving}
                  onClick={handleSaveDraft}
                  size="sm"
                  variant="outline"
                  className="border-purple-200 text-purple-600 hover:bg-purple-50 hover:text-purple-700 hover:border-purple-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-sm"
                >
                  {isDraftSaving ? (
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
                      Saving...
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                      Save Draft
                    </div>
                  )}
                </Button>
              )}
              <Button
                disabled={disabled || isEmpty}
                onClick={() => {
                  onSubmit({
                    body: deltaToText(quillRef.current?.getContents()),
                    image,
                  })
                }}
                size="iconSm"
                className={cn(
                  "transition-all duration-200 rounded-lg shadow-sm",
                  isEmpty
                   ?"bg-gray-100 hover:bg-gray-100 text-gray-400 cursor-not-allowed"
                   :"bg-[#007a5a] hover:bg-[#006648] text-white shadow-lg hover:shadow-xl transform hover:scale-105" 
                  )}
              >
                <MdSend className="size-4" />
              </Button>
            </div>
          )}
        </div>
      </div>
      {variant === "create" && (
      <div className={
        cn(
        "p-2 text-[10px] text-muted-foreground flex justify-end opacity-0 transition",
        !isEmpty && "opacity-100"
        )}>
        <p>
          <strong>Shift + Return</strong> to add a new line
        </p>
      </div>
      )}

      {/* Save Draft Confirmation Dialog */}
      <Dialog open={showSaveDraftDialog} onOpenChange={setShowSaveDraftDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Save Draft</DialogTitle>
            <DialogDescription>
              Are you sure you want to save this as a draft? You can edit it later from the drafts page.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowSaveDraftDialog(false);
                setPendingDraftData(null);
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={confirmSaveDraft}
              disabled={isDraftSaving}
              className="bg-purple-500 hover:bg-purple-600 text-white"
            >
              {isDraftSaving ? "Saving..." : "Save Draft"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Editor;
