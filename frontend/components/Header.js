"use client";

import { useAuth } from "@/context/AuthContext";

export default function Header() {
  const { isLoggedIn, logout } = useAuth();

  return (
    <header style={{ width: "100%", position: "absolute", top: "0", padding: "1rem", background: "black", display: "flex", justifyContent: "space-between" }}>
      {<img src="pratham_logo.png" alt="" style={{width:50,height:50,borderRadius:8}}/>}
      <div style={{fontSize:28,fontWeight:700,textAlign:'center'}}>Tarl Interview Chatbot</div>
      <div style={{display:'flex',alignItems:'center',gap:12}}>
        {/* <span style={{color:'#fff'}}>{user?.username}</span> */}
        {isLoggedIn && <button onClick={logout} className="btn" style={{padding:'8px 12px'}}>Logout</button>}
      </div>
    </header>
  );
}
