interface WorkspaceIdLayoutProps{
    children:React.ReactNode;
}

const WorkspaceLayout = ({children} : WorkspaceIdLayoutProps) => {
    return ( 
        <div className="h-full ">
            <Tool/>
            {children}
        </div>
     );
}
 
export default WorkspaceLayout;