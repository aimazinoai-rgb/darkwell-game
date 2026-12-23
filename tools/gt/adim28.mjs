// Canavar yürüyüş/koşu kliplerinin gerçek yer hızı: her karede yere değen DERİ noktalarının geriye kayışı (kemik adına güvenilmez). → client/adim28.js
// Sunucu 7777 açıkken: NODE_PATH=… node tools/film/film.cjs tools/gt/adim28.mjs <klasör>
import fs from 'node:fs';
const ELLE = { 'obv_goblin Run': 430 }; // ölçülemeyen klip (silahı yere değen vb.): elle
export default async ({ api: A, D }) => { const L = Object.keys(D.MONSTERS), T = {}, info = [];
  for (let i = 0; i < L.length; i += 5) for (const r of await A.js(`(async()=>{const T=KA.test,out=[];await T.ensureUM(${JSON.stringify(L.slice(i, i + 5))});for(const k of ${JSON.stringify(L.slice(i, i + 5))}){let w;try{w=T.gltfMonster(k)}catch(e){continue}if(!w)continue;let q=w;w.traverse(c=>{if(c.userData.mixer&&c.userData.clips)q=c});const u=q.userData;const um=T.MON_DEF[k]?.um;if(!um)continue;
    T.animateGltf(q,{mv:1,vel:3,atk:-1},.01,3);const cur=u.mixer;cur.stopAllAction();const M=[];w.traverse(c=>{if(c.isSkinnedMesh&&c.visible)M.push(c)});const v=w.position.clone(),V0=v.clone().constructor;
    for(const n of new Set([u.def?.walk||'Walk',u.an.walk,u.an.run])){const c=u.clips[n];if(!c)continue;const a=cur.clipAction(c);a.reset().play();const N=Math.max(24,Math.min(90,Math.round(c.duration*30))),dt=c.duration/N,pts=[];
      for(const m of M){const cnt=m.geometry.attributes.position.count,st=Math.max(1,cnt/700|0);for(let j=0;j<cnt;j+=st)pts.push([m,j,[]])}
      for(let t=0;t<=N;t++){cur.setTime(dt*t*.9999);w.updateMatrixWorld(true);for(const m of M)m.skeleton.update();for(const p of pts){p[0].getVertexPosition(p[1],v);v.applyMatrix4(p[0].matrixWorld);p[2].push(v.x,v.y,v.z)}}
      let lo=1e9,hi=-1e9;for(const p of pts)for(let t=0;t<=N;t++){lo=Math.min(lo,p[2][t*3+1]);hi=Math.max(hi,p[2][t*3+1])}const H=hi-lo,B=[],X=[];
      for(let t=0;t<N;t++){const g=pts.filter(p=>p[2][t*3+1]<lo+H*.045&&p[2][t*3+4]<lo+H*.045);if(g.length<3)continue;const z=g.map(p=>-(p[2][t*3+5]-p[2][t*3+2])/dt).sort((a,b)=>a-b),x=g.map(p=>(p[2][t*3+3]-p[2][t*3])/dt).sort((a,b)=>a-b);B.push(z[z.length*.65|0]);X.push(x[x.length>>1])}
      B.sort((a,b)=>a-b);X.sort((a,b)=>a-b);a.stop();out.push([um,n,k,+(B[B.length*.55|0]||0).toFixed(2),+(X[X.length>>1]||0).toFixed(2),+H.toFixed(2),+c.duration.toFixed(2),B.length+'/'+N,+(q.children[0].scale.y*q.scale.y).toFixed(4)])}}return out})()`)) { info.push(r); }
  const o = {}; for (const [um, n, , g, , H, d, , sc] of info) { const k = um + ' ' + n, v = g > .1 * H ? +(g / sc).toFixed(3) : 0; (o[k] ||= []).push(v); } // ayaksız/süzülen: 0
  for (const k in o) o[k] = o[k].sort((a, b) => a - b)[o[k].length >> 1]; Object.assign(o, ELLE); fs.writeFileSync(new URL('../../client/adim28.js', import.meta.url), '// tools/gt/adim28.mjs üretir: canavar klibinin yer hızı ÷ model ölçeği (0 = ayaksız ya da süzülen)\nexport const ADIM = ' + JSON.stringify(o).replace(/,/g, ',\n') + ';\n'); for (const r of info) console.log('A', r.join(' ')); };
