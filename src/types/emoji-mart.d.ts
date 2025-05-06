declare module '@emoji-mart/react' {
    import React from 'react';

    interface PickerProps {
        data: any;
        onEmojiSelect: (emoji: any) => void;
    }

    const Picker: React.FC<PickerProps>;

    export default Picker;
}
