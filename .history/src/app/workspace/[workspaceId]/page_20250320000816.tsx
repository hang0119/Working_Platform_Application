interface WorkspaceIdPageProps{
    params:{
        workspaceId:string;
    };
};

const WorkspaceIdPage = ({params}:WorkspaceIdPageProps) => {
    return ( 
        <div>
            ID:{params.works}
        </div>
     );
}
 
export default WorkspaceIdPage;