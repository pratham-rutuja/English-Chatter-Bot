"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import App from "@/components/app";
import { APP_CONFIG_DEFAULTS } from "@/app-config";

export default function ChatPage(){
    const { isLoggedIn } = useAuth();
    const router = useRouter();

    useEffect(()=>{
        // console.log("isLoggedIn",isLoggedIn);
        if (!isLoggedIn){
            router.push("/");
        }
    }, [isLoggedIn, router]);
    if(!isLoggedIn) return null;

    return <App appConfig={APP_CONFIG_DEFAULTS}/>
}