"use client";

import Image from "next/image";

const JoinPage = () => {
    return ( 
        <div className="h-full flex flex-col gap-y-8 items-center justify-center bg-white p-8 rounded-lg shadow-md">
            <Image src="/image.png" width={60} height={60 alt="Logo"}/>
        </div>
     );
}

 
export default JoinPage;