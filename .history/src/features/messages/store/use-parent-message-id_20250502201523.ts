import { useQueryState } from "nuqs";

const [parentMessageId, setParentMessageId] = useState()

export const useParentMessageId = () => {
    return useQueryState("parentMessageId");
}