"use client";

import { useEffect, useState } from "react";
import { CraeteWorkSpaceModal } from "@/features/workspaces/components/create-worskspace-modal";

export const Modals = () =>{
    const [mounted, setMounted] = useState();

    useEffect(()=>{
        setMounted(true);
    },[]) 
    
    return(
        <>
            <CraeteWorkSpaceModal/>
        </>
    );
};