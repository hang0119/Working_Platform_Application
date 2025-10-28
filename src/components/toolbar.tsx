import { MessageSquareTextIcon, Smile, Trash, Pencil } from "lucide-react";
import { Button } from "./ui/button";
import { Hint } from "./hint";
import { EmojiPopover } from "./emoji-popover";

interface ToolbarProps {
  isAuthor: boolean;
  isPending: boolean;
  handleEdit: () => void;
  handleThread: () => void;
  handleDelete: () => void;
  handleReaction: (value: string) => void;
  hideThreadButton?: boolean;
}

export const Toolbar = ({
  isAuthor,
  isPending,
  handleEdit,
  handleThread,
  handleDelete,
  handleReaction,
  hideThreadButton,
}: ToolbarProps) => (
  <div className="absolute top-0 right-5">
    {/* Tooltip Container with fade-in effect */}
    <div className="group-hover:opacity-100 opacity-0 transition-opacity duration-300 ease-in-out border bg-white rounded-md shadow-sm p-1 flex items-center space-x-1 z-10">
      
      {/* Emoji Reaction with bounce effect */}
      <EmojiPopover onEmojiSelect={(emoji) => handleReaction(emoji.native)}>
        <Button
          variant="ghost"
          size="iconSm"
          disabled={isPending}
          aria-label="Add Reaction"
          className="hover:bg-muted/40 rounded-lg transition-transform transform hover:scale-110"
        >
          <Smile className="size-4" />
        </Button>
      </EmojiPopover>

      {/* Reply in Thread Button with smooth slide effect */}
      {!hideThreadButton && (
        <Hint label="Reply In Thread">
          <Button
            variant="ghost"
            size="iconSm"
            disabled={isPending}
            onClick={handleThread}
            aria-label="Reply in Thread"
            className="hover:bg-muted/40 rounded-lg transition-transform transform hover:scale-110"
          >
            <MessageSquareTextIcon className="size-4" />
          </Button>
        </Hint>
      )}

      {/* Edit and Delete Buttons (only visible to the author) */}
      {isAuthor && (
        <>
          <Hint label="Edit Message">
            <Button
              variant="ghost"
              size="iconSm"
              disabled={isPending}
              onClick={handleEdit}
              aria-label="Edit Message"
              className="hover:bg-muted/40 rounded-lg transition-transform transform hover:scale-110"
            >
              <Pencil className="size-4" />
            </Button>
          </Hint>

          <Hint label="Delete Message">
            <Button
              variant="ghost"
              size="iconSm"
              disabled={isPending}
              onClick={handleDelete}
              aria-label="Delete Message"
              className="hover:bg-red-100 text-red-500 rounded-lg transition-transform transform hover:scale-110"
            >
              <Trash className="size-4" />
            </Button>
          </Hint>
        </>
      )}
    </div>
  </div>
);
