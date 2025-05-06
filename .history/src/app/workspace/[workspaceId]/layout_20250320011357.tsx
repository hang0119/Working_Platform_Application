interface WorkspaceIdLayoutProps{
    children:React.ReactNode;
}

const WorkspaceLayout = ({children} : WorkspaceIdLayoutProps) => {
    return ( 
        <div className="h-full bg-amber-200">
            {children}
        </div>
     );
}
 
export default WorkspaceLayout;