import http from 'node:http'
function gif(hex, still) {
  const rgb = Buffer.from(hex, 'hex'), word = n => [n & 255, n >> 8 & 255]
  const b = [...Buffer.from('GIF89a'), ...word(48), ...word(48), 0x81, 0, 0, 0,0,0, ...rgb, 0,0,0, 0,0,0, 0x21,0xff,11, ...Buffer.from('NETSCAPE2.0'),3,1,0,0,0]
  for (let f=0; f<(still?1:8); f++) {
    b.push(0x21,0xf9,4,0x05,8,0,0,0, 0x2c,0,0,0,0,...word(48),...word(48),0,2)
    const c=[]; let bits=0, count=0
    const code=n=>{bits|=n<<count; count+=3; while(count>=8){c.push(bits&255);bits>>=8;count-=8}}
    for(let y=0;y<48;y++) for(let x=0;x<48;x++) {
      const bar=Math.floor((x-4)/8), inside=x>=4 && bar<5 && (x-4)%8<5
      const h=10+Math.round(25*(1+Math.sin(f*Math.PI/4+bar*1.7))/2)
      code(4); code(inside && y>=42-h && y<42 ? 1 : 0)
    }
    code(5); if(count)c.push(bits&255)
    for(let i=0;i<c.length;i+=255)b.push(Math.min(255,c.length-i),...c.slice(i,i+255))
    b.push(0)
  }
  return Buffer.from([...b,0x3b])
}
http.createServer((req,res)=>{
  const m=/^\/equalizer\/([0-9a-f]{6})(-still)?\.gif$/i.exec(req.url||'')
  if(req.method!=='GET'||!m){res.writeHead(404).end();return}
  res.writeHead(200,{'Content-Type':'image/gif','Cache-Control':'public, max-age=86400'})
  res.end(gif(m[1],Boolean(m[2])))
}).listen(Number(process.env.PORT||10000),'0.0.0.0')
