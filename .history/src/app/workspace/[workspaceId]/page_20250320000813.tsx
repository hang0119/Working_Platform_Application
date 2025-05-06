interface WorkspaceIdPageProps{
    params:{
        workspaceId:string;
    };
};

const WorkspaceIdPage = ({params}:WorkspaceIdPageProps) => {
    return ( 
        <div>
            ID:{params}
        </div>
     );
}
 
export default WorkspaceIdPage;