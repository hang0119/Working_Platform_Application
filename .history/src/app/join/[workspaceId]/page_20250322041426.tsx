"use client";

import Image from "next/image";
import { Button } from "@/components/ui/button";

const JoinPage = () => {
    return ( 
        <div className="h-full flex flex-col gap-y-8 items-center justify-center bg-white p-6 sm:p-8 rounded-lg shadow-md">
            <Image 
                src="/image.png" 
                width={48} 
                height={48} 
                alt="Logo"
                className="object-contain"
            />
            <div className="flex flex-col gap-y-4 items-center justify-center max-w-md w-full">
                <div className="flex flex-col gap-y-2 items-center justify-center">
                    <h1 className="text-2xl font-semibold">
                        Join Workspace
                    </h1>
                    <p className="text-gray-500 text-md">
                        Enter The Workspace Code To Join!
                    </p>
                </div>
                <input 
                    type="text" 
                    placeholder="Enter Code"
                    className="border border-gray-300 rounded-md px-4 py-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <Button className="bg-blue-500 text-white px-4 py-2 rounded-md w-full">
                    Join
                </Button>
            </div>
        </div>
     );
}
 
export default JoinPage;
