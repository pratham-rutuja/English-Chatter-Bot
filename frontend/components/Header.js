"use client";

import { useAuth } from "@/context/AuthContext";

export default function Header() {
  const { isLoggedIn, logout, lang, userInfo, changeLanguage } = useAuth();
  return (
    <header style={{ width: "100%", position: "absolute", top: "0", padding: "1rem", background: "black", display: "grid", gridTemplateColumns: "1fr auto 1fr", alignItems: "center" }}>
      {<img src="pratham_logo.png" alt="" style={{width: 50, height: 50, borderRadius: 8, justifySelf: "start"}}/>}
      <div style={{ fontSize: 28, fontWeight: 700, justifySelf:'center' }}>Tarl Interview Chatbot</div>
      <div style={{ display: 'flex', alignItems: 'center', justifySelf: 'end', gap:12 }}>
        <span style={{fontSize: 18, color:'#fff'}}>{userInfo?.username}</span>
        {
          isLoggedIn && 
          <select id="lang_type" onChange={(e) => changeLanguage(e.target.value)} value={lang}
                className="lang_dropdown form-control d-inline-block dropdown-arrow" autoComplete="off" style={{padding:'8px 12px'}}>
              {/* <option value="" defaultValue>Select language</option> */}
              <option value="en">English</option>
              <option value="hi">हिन्दी</option>
              <option value="mr">मराठी</option>
          </select>
        }
        {isLoggedIn && <button onClick={logout} className="btn" style={{padding:'8px 12px'}}>Logout</button>}
      </div>
    </header>
  );
}