"use client";

import { Provider } from "jotai";

interface JotaiProviderProps{
    children:React.ReactNode;
};

export const JotaiProvider = ({}:JotaiProviderProps)=>{
    return(
        <div>
            <Provider>
                
            </Provider>
        </div>
    )
}