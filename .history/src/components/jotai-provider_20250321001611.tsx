"use client";

import { Provider } from "jotai";
import { Children } from "react";

interface JotaiProviderProps{
    children:React.ReactNode;
};

export const JotaiProvider = ({}:JotaiProviderProps)=>{
    return(
        <div>
            <Provider>
                {Children}
            </Provider>
        </div>
    )
}