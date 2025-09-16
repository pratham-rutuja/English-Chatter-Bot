"use client";

import Login from "@/components/Login";
import { useAuth } from "@/context/AuthContext";

export default function Page(){
    const {login} = useAuth();
    return <Login onSuccess={login} />
}