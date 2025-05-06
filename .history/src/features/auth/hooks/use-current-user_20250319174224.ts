import { useQuery } from "convex/react"
import { api } from "../../../../convex/_generated/api"

export default useCurrentUserr = () =>{
    const data = useQuery(api.users.current)
};