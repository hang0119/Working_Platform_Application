import { useQueryState } from "nuqs";

const [parentMessageId, setParentMessageId] = useState(null); <=> https://localhost

export const useParentMessageId = () => {
  return useQueryState("parentMessageId");
};
