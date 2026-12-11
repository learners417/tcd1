// Dibuja los íconos de la Colección (ver PLAY-STORE.md). Uso: node android/iconos.render.cjs <carpeta>
const { chromium } = require('playwright');
const fs=require('fs'); const path=require('path');
const fontDir=path.join(__dirname,'..','node_modules','@fontsource-variable','literata','files')+'/';
const ital=fs.readFileSync(fontDir+'literata-latin-wght-italic.woff2').toString('base64');
function html(size, pad, bg){ // pad = fraction of glyph area
 return `<html><head><style>@font-face{font-family:L;src:url(data:font/woff2;base64,${ital});font-style:italic;font-weight:100 900}
 html,body{margin:0;width:${size}px;height:${size}px;background:${bg};}
 .c{position:relative;width:${size}px;height:${size}px;display:flex;align-items:center;justify-content:center;overflow:hidden}
 .l{font-family:L;font-style:italic;font-weight:500;color:#F1EBE0;font-size:${size*0.56*pad}px;line-height:1;transform:translate(-${size*0.02*pad}px,-${size*0.03*pad}px)}
 .h{position:absolute;left:${size*(0.5-0.25*pad)}px;width:${size*0.5*pad}px;top:${size*(0.5+0.2*pad)}px;height:${Math.max(2,size*0.012*pad)}px;background:#C9A45C;border-radius:99px}
 .s{position:absolute;width:${size*0.07*pad}px;height:${size*0.07*pad}px;border-radius:50%;background:#C9A45C;left:${size*(0.5+0.13*pad)}px;top:${size*(0.5-0.22*pad)}px}
 </style></head><body><div class="c"><div class="s"></div><div class="l">L</div><div class="h"></div></div></body></html>`;}
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage();
 const out=process.argv[2];
 const jobs=[['icon-512.png',512,1],['icon-192.png',192,1],['apple-touch-icon.png',180,1],['icon-maskable-512.png',512,0.78],['icon-maskable-192.png',192,0.78],['play-icon-512.png',512,1]];
 for(const [n,s,pad] of jobs){ await p.setViewportSize({width:s,height:s}); await p.setContent(html(s,pad,'#1C3345')); await p.waitForTimeout(150); await p.screenshot({path:path.join(out,n),omitBackground:false}); }
 // feature graphic 1024x500
 await p.setViewportSize({width:1024,height:500});
 await p.setContent(`<html><head><style>@font-face{font-family:L;src:url(data:font/woff2;base64,${ital});font-style:italic;font-weight:100 900}
 body{margin:0;width:1024px;height:500px;background:linear-gradient(180deg,#1C3345 0%,#243f55 100%);display:flex;align-items:center;justify-content:center;flex-direction:column;font-family:L;font-style:italic;color:#F1EBE0}
 h1{font-weight:500;font-size:96px;margin:0;letter-spacing:.5px} p{font-size:30px;margin:18px 0 0;color:#C9A45C;font-weight:400}
 .h{width:220px;height:3px;background:#C9A45C;border-radius:9px;margin-top:26px}</style></head>
 <body><h1>Colección Libres</h1><div class="h"></div><p>Los libros y el camino de 90 días</p></body></html>`);
 await p.waitForTimeout(200); await p.screenshot({path:path.join(out,'feature-graphic-1024x500.png')});
 await b.close();})();
