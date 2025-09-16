import React from 'react';

export default function Footer() {
  return (
    <footer style={{ width: "100%", position: "absolute", bottom: "0", padding: "1rem", background: "black", display: "flex", justifyContent: "space-between", bottom: 0 }}>
      <div>Copyright © {new Date().getFullYear()} All rights reserved.</div>
      <a target='blank' href='https://www.prathamopenschool.org/' className="text-blue-400 hover:underline">Pratham.org</a>
      <div style={{color:'#ddd'}}>Need help? Contact abc@xyz.com</div>
    </footer>
  );
}
