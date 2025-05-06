interface WorkspaceIdPageProps{
    params:{
        workspaceId:string;
    };
};

const WorkspaceIdPage = ({params:}:WorkspaceIdPageProps) => {
    return ( 
        <div>
            ID:{}
        </div>
     );
}
 
export default WorkspaceIdPage;