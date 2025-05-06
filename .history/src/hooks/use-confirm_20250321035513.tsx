import { useState } from "react";

import { Button } from "@/components/ui/button";
import { 
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogFooter,
    DialogTitle,
} from "@/components/ui/dialog";

export const useConfirm = (
    title: string,
    message: string,
): [() => JSX.Element, () => Promise<boolean>] => {
    const [promise, setPromise] = useState<Promise<boolean> | null>(null);

    const confirm = () => new Promise<boolean>((resolve) => {
        setPromise(
            new Promise((res) => resolve(res)) // 确保类型正确
        );
    });

    const handleClose = () => setPromise(null);

    const handleCancel = () => {
        (promise as any)?.resolve(false);
        handleClose();
    };

    const handleConfirm = () => {
        (promise as any)?.resolve(true);
        handleClose();
    };

    const ConfirmDialog = () => (
        <Dialog open={!!promise} onOpenChange={handleClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>{message}</DialogDescription>
                </DialogHeader>
                <DialogFooter className="pt-2">
                    <Button onClick={handleCancel} variant="outline">
                        Cancel
                    </Button>
                    <Button onClick={handleConfirm}>
                        Confirm
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );

    return [ConfirmDialog, confirm];
};
