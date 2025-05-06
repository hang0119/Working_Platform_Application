interface WorkspaceIdLayoutProps{
    children:React.ReactNode;
}

const WorkspaceLayout = ({children} : WorkspaceIdLayoutProps) => {
    return ( 
        <div className="h-full ">
            {children}
        </div>
     );
}
 
export default WorkspaceLayout;