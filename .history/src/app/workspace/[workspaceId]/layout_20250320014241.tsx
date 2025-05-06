"use client";

import { Toolbar } from "./toolbar";

interface WorkspaceIdLayoutProps{
    children:React.ReactNode;
}

const WorkspaceIdLayout = ({children} : WorkspaceIdLayoutProps) => {
    return ( 
        <div className="h-full ">
            <Toolbar/>
            <div className="">
            {children}
            </div>
        </div>
     );
};
 
export default WorkspaceIdLayout;