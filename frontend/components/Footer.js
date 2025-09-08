import React from 'react';

export default function Footer() {
  return (
    <footer>
      <div className="container" style={{display:'flex',justifyContent:'space-between',alignItems:'center',width:'100%'}}>
        <div>© {new Date().getFullYear()} My Company</div>
        <div style={{fontSize:12,color:'#ddd'}}>Need help? Contact dev@you.com</div>
      </div>
    </footer>
  );
}
