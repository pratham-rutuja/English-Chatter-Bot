import React from 'react';

export default function Header({ user, onLogout }) {
  return (
    <header>
      <div className="container" style={{display:'flex',justifyContent:'space-between',alignItems:'center',width:'100%'}}>
        <div style={{display:'flex',alignItems:'center',gap:12}}>
          <img src="" alt="" style={{width:36,height:36,borderRadius:8,background:'#fff'}}/>
          <div>
            <div style={{fontWeight:700}}>LiveKit Chatbot</div>
            <div style={{fontSize:12,color:'#ddd'}}>Realtime chat/voice</div>
          </div>
        </div>
        <div style={{display:'flex',alignItems:'center',gap:12}}>
          <span style={{color:'#fff'}}>{user?.username}</span>
          <button onClick={onLogout} style={{padding:'8px 12px'}}>Logout</button>
        </div>
      </div>
    </header>
  );
}
