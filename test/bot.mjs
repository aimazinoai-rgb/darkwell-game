import WebSocket from 'ws';
const N=+process.argv[2]||2, classes=['barb','sorc','hunter','plague'];
let stats={snap:0,kills:0,dmg:0,lvl:{},err:0,drops:0};
for(let i=0;i<N;i++){
  const ws=new WebSocket('ws://localhost:7777'); let me=null,x=0,y=0,zone=null,mons=[];
  ws.on('open',()=>ws.send(JSON.stringify({t:'join',pass:'1234',name:'bot'+i+Date.now()%1000,cls:classes[i%4],race:'human'})));
  ws.on('message',r=>{const m=JSON.parse(r);
    if(m.t==='zone'){zone=m;x=m.x;y=m.y; if(m.zid==='town') setTimeout(()=>ws.send(JSON.stringify({t:'portal',zone:i%2?'d1':'wilds',tier:0})),300);}
    if(m.t==='s'){stats.snap++; mons=m.e.filter(e=>e[1]==='m'); for(const f of m.fx){if(f.k==='die')stats.kills++; if(f.k==='dmg'&&!f.p)stats.dmg++;} stats.lvl[i]=m.me.lvl; if(m.me.hp<=0&&!m.me.dead)stats.err++;}
    if(m.t==='drop')stats.drops++;
    if(m.t==='tele'){x=m.x;y=m.y;}
  });
  setInterval(()=>{ if(!zone||zone.zid==='town'||ws.readyState!==1)return;
    let t=null,bd=1e9; for(const e of mons){const d=Math.hypot(e[2]-x,e[3]-y); if(d<bd){bd=d;t=e;}}
    if(t){ if(bd>2.5){const a=Math.atan2(t[3]-y,t[2]-x); x+=Math.cos(a)*.25;y+=Math.sin(a)*.25; ws.send(JSON.stringify({t:'pos',x,y,f:a}));}
      ws.send(JSON.stringify({t:'cast',s:(Math.random()*2)|0,x:t[2],y:t[3]})); }
  },50);
}
setTimeout(()=>{console.log(JSON.stringify(stats));process.exit(0)},+process.argv[3]||20000);
