import { useQueryState } from "nuqs";

const [parentMessageId, setParentMessageId] = useState(null); <=> https://localhost3000?parent

export const useParentMessageId = () => {
  return useQueryState("parentMessageId");
};
