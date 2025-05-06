"use client"

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { useCreateWorkspaceModal } from "../store/use-create-workspace-modal"
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useCreateWorkspace } from "../api/use-create-workspace";
import { Router } from "lucide-react";

export const CraeteWorkSpaceModal = () =>{
    const [ open, setOpen ] = useCreateWorkspaceModal();

    const {mutate} = useCreateWorkspace();

    const handleClose = () =>{
        setOpen(false);

    };

    const handleSubmit = () =>{
        mutate({
            name:"Workspace 1",
        },{
            onSuccess(data) {
                Router.push("/workspaces/${data")
            },
        })
    };

    return(
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>
                        Add a workspace
                    </DialogTitle>
                </DialogHeader>
                <form className="space-y-4">
                    <Input
                        value=""
                        disabled={false}
                        required
                        autoFocus
                        minLength={3}
                        placeholder="Workspace name e.g 'Work' , 'Personal' , 'Home'"
                    />
                    <div className="flex justify-end">
                        <Button disabled={false}>
                            Create
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    )
};