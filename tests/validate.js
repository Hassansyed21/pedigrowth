const W=require(__dirname + '/../web/who.json'), G=require(__dirname + '/../web/growth.js');
const fs=require('fs');
// 1) WHO 2007 reference: compare with WHO anthroplus expected z-scores
const lines=fs.readFileSync(__dirname + '/survey_who2007_z.csv','utf8').trim().split('\n');
const head=lines[0].split(',').map(s=>s.replace(/"/g,''));
let n=0,bad=0,maxd=0,cnt={hfa:0,wfa:0,bfa:0};
for(const ln of lines.slice(1)){
  const c=ln.split(',').map(s=>s.replace(/"/g,'')); const r=Object.fromEntries(head.map((h,i)=>[h,c[i]]));
  const ageDays=parseFloat(r['age.mo'])*30.4375;
  const o=G.assess(W,{sex:+r.sex,ageDays,weight:parseFloat(r.weight),lenhei:parseFloat(r.height),measured:'h',oedema:r.oedema==='y'});
  for(const [k,col,ck] of [['lhfa','zhfa','hfa'],['wfa','zwfa','wfa'],['bfa','zbfa','bfa']]){
    const exp=r[col]===''||r[col]==='NA'?null:parseFloat(r[col]); const got=o.results[k]?o.results[k].z:null;
    if(exp===null && got===null) continue;
    n++; cnt[ck]++;
    if(exp===null||got===null){ bad++; if(bad<6) console.log('mismatch NA',k,r.id,exp,got,r['age.mo']); continue;}
    const d=Math.abs(exp-got); maxd=Math.max(maxd,d); if(d>0.0101){bad++; if(bad<6) console.log('diff',k,r.id,exp,got);}
  }
}
console.log('WHO 2007 check:',n,'z-scores compared',cnt,'mismatches',bad,'max diff',maxd.toFixed(4));
// 2) 0-5 standards: inverse round trip at random points, plus known WHO medians
let worst=0;
for(let i=0;i<5000;i++){
  const sex=1+(i%2), d=Math.floor(Math.random()*1826), z=(Math.random()*5.6-2.8);
  for(const [k,t] of [['wfa','wfa'],['hcfa','hcfa']]){
    const [l,m,s]=W[t].rows[sex][d]; const y=G.valueAt(z,l,m,s);
    const o=G.assess(W,{sex,ageDays:d,weight:k==='wfa'?y:0,headc:k==='hcfa'?y:0});
    worst=Math.max(worst,Math.abs(o.results[k].z-z));
  }
}
console.log('0-5 round-trip worst |dz| (rounding to 0.01 expected):',worst.toFixed(4));
console.log('Boy birth weight 3.3464 kg z =',G.assess(W,{sex:1,ageDays:0,weight:3.3464}).results.wfa.z);
console.log('Girl 24 mo, height 85.7 cm standing z =',G.assess(W,{sex:2,ageDays:731,lenhei:85.7,measured:'h'}).results.lhfa.z);
const o=G.assess(W,{sex:1,ageDays:365,weight:7.7,lenhei:75.7,measured:'l'}); console.log('Boy 12 mo 7.7 kg 75.7 cm:',JSON.stringify(o.results));
console.log('pct(0)=',G.pct(0).toFixed(3),'pct(-2)=',G.pct(-2).toFixed(3),'pct(1.645)=',G.pct(1.645).toFixed(3));
