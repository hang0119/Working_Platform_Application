import { useQueryState } from "nuqs";
import {}

const [parentMessageId, setParentMessageId] = useState(null);

export const useParentMessageId = () => {
    return useQueryState("parentMessageId");
}