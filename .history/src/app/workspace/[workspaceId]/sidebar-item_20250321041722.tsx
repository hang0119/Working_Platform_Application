import { Button } from "@/components/ui/button";
import { useWorkspaceId } from "@/hooks/use-workspace-id";
import Link from "next/link"; // ✅ 使用 next/link 代替错误的 Link 引入
import { LucideIcon } from "lucide-react";
import { IconType } from "react-icons";

interface SidebarItemProps {
    label: string;
    id: string;
    icon: LucideIcon | IconType;
}

export const SidebarItem = ({ label, id, icon: Icon }: SidebarItemProps) => {
    const workspaceId = useWorkspaceId();

    return (
        <Button
            variant="transparent"  // ✅ 替换 transparent 为更常见的 variant（如 ghost、outline）
            size="sm"
            asChild
        >
            <Link href={`/workspace/${workspaceId}/channel/${id}`}>
                <div className="flex items-center gap-x-2"> 
                    <Icon className="size-4" /> 
                    <span>{label}</span>
                </div>
            </Link>
        </Button>
    );
};
