"use client";

import { Button } from "@/components/ui/button";
import { useGetWorkspaceInfo } from "@/features/workspaces/api/use-get-workspace-info";
import { useJoin } from "@/features/workspaces/api/use-join";
import { useWorkspaceId } from "@/hooks/use-workspace-id";
import { Loader } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import VerificationInput from "react-verification-input";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useMemo, useEffect } from "react";

interface JoinPageProps{
    params:{
        workspaceId:string;
    };
};

const JoinPage = ({params}:JoinPageProps) => {
    const workspaceId = useWorkspaceId();
    const router = useRouter();

    const { mutate, isPending } = useJoin();
    const {data, isLoading} = useGetWorkspaceInfo({ id: workspaceId });
    const isMember = useMemo(() =>data?.isMember, [data?.isMember]);

    useEffect(() => {
        if(isMember){
            router.push(`/workspace/${workspaceId}`);
        }
    }, [isMember, router, workspaceId])

    const handleComplete = (value:string) =>{
        mutate({workspaceId, joinCode:value}, {
            onSuccess: (id) => {
                router.replace(`/workspace/${id}`);
                toast.success("Workspace Joined!");
            },
            onError: () => {
                toast.error("Failed To Join Workspace!")
            }
        })
    }

    if(isLoading){
        return(
            <div className="h-full flex items-center justify-center">
                <Loader className="size-6 animate-spin text-muted-foreground"/>
            </div>
        );
    }

    return ( 
        <div id="login-page" className="h-full flex flex-col gap-y-8 items-center justify-center bg-white p-8 rounded-lg shadow-md">
            <Image src="/image.png" width={60} height={60} alt="Logo"/>
            <div className="flex flex-col gap-y-4 items-center justify-center max-w-md">
                <div className="flex flex-col gap-y-2 items-center justify-center">
                    <h1 className="text-2xl font-semibold">
                        Join Workspace {data?.name}
                    </h1>
                    <p className="text-md text-muted-foreground">
                        Enter The Workspace Code To Join!
                    </p>
                </div>
                <VerificationInput
                    onComplete={handleComplete}
                    length={6}
                    classNames={{
                        container:cn("flex gap-x-2", isPending && "opacity-50 cursoe-not-allowed"),
                        character:
                            "uppercase h-12 w-12 rounded-md border border-gray-300 flex items-center justify-center text-lg font-medium text-gray-500",
                        characterInactive:
                            "bg-gray-200 border border-gray-300",  // 更清晰的灰色背景
                        characterSelected:
                            "bg-blue-100 border border-blue-500 text-black",  // 聚焦状态更明显
                        characterFilled:
                            "bg-white border border-gray-400 text-black"  // 已填充字符
                    }}
                    autoFocus
                />
                <div className="flex gap-x-4 mt-4">
                    <Button
                        size="lg"
                        variant="outline" 
                        asChild
                    >
                        <Link href="/">
                            Back To Home
                        </Link>
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default JoinPage;
