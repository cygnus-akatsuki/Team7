const $=s=>document.querySelector(s);
const pic=y=>`<span class="lg">${y.im?`<img src="${y.im}" alt="">`:`<span class="ini">${y.n.slice(0,2)}</span>`}</span>`;
// sharp logos: Wikipedia first, then the official site icon; the small local picture stays if both fail
const seen={};
async function findLogo(x){
 if(x.wt)try{const j=await (await fetch('https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&prop=pageimages&piprop=thumbnail&pilicense=any&pithumbsize=500&titles='+encodeURIComponent(x.wt))).json();const p=Object.values(j.query.pages)[0];if(p.thumbnail)return p.thumbnail.source}catch(e){}
 if(!x.dom)return '';
 const u='https://www.google.com/s2/favicons?sz=256&domain='+x.dom;
 return new Promise(r=>{const i=new Image;i.onload=()=>r(i.naturalWidth>=64?u:'');i.onerror=()=>r('');i.src=u});
}
function paint(el,x){
 if(!x.wt&&!x.dom)return;
 (seen[x.wt||x.dom]??=findLogo(x)).then(u=>{if(u)el.innerHTML=`<img class="hd" src="${u}" alt="${x.n} logo">`});
}
$('#research').innerHTML=D.map(t=>`<a class="card" href="#${t.k}"><img src="${t.img}" alt=""><div><b>${t.n}</b>${t.s}</div></a>`).join('');
// free campus / city / logo pictures from Wikipedia, with a credit link
function wiki(title,el,replace){
 fetch('https://en.wikipedia.org/api/rest_v1/page/summary/'+encodeURIComponent(title)).then(r=>r.json()).then(j=>{
  if(!j.thumbnail||!el.isConnected)return;
  const h=`<img src="${j.thumbnail.source}" alt="${title}"><small><a href="${j.content_urls.desktop.page}" target="_blank">Image: Wikipedia</a></small>`;
  replace?el.innerHTML=h:el.insertAdjacentHTML('beforeend',h);
 }).catch(()=>{});
}
function gallery(t,x){return x.ph?`<div class="pics">${x.ph.map(p=>`<img src="${p}" alt="${x.n} event photo">`).join('')}</div>`:`<div class="ban"><b>${x.n}</b>${t.b}</div>`}
function overview(t,x){
 const [b,c]=x.sum||[0,0];
 return `<div class="grid"><div class="box"><h3>About ${x.n}</h3><p>${x.about||x.d}</p></div>
 ${x.tabs.Competition||x.tabs.Requirements||x.tabs.Details?`<div class="box"><h3>At a glance</h3>${x.tabs.Competition||x.tabs.Requirements||x.tabs.Details}</div>`:''}
 ${x.rec?`<div class="box"><h3>Recent Events</h3><b>${x.rec}</b><p><button class="btn" data-tab="Coding Events">View Details →</button></p></div>`:''}
 ${b+c?`<div class="box"><h3>Event Summary</h3><div class="row"><div class="donut" style="--p:${b/(b+c)*100}%">${b+c}</div><div><p><i>●</i> Business Events (${b})</p><p>🔵 Coding Events (${c})</p></div></div></div>`:''}
 <div class="box"><h3>Gallery</h3>${gallery(t,x)}</div></div>`;
}
function render(t,i){
 const x=t.items[i]||t.items[0], tabs=['Overview',...Object.keys(x.tabs),'Gallery'];
 $('#topic').innerHTML=`<section class="th" style="--a:url(banner${D.indexOf(t)+1}.jpg);--b:url(${t.hero})"><span class="badge">${t.n}</span><h1>${t.n.replace(/(\S+)$/,"<i>$1</i>")}</h1><p>${t.d}</p></section>
 <div class="wrap"><aside class="box"><h3>${t.items.filter(y=>!y.x).length} ${t.unit}</h3><div class="list">${t.items.map((y,j)=>`<a class="${y===x?'on':''}" href="#${t.k}/${j}">${pic(y)}${y.n}</a>`).join('')}</div></aside>
 <div><div class="prof"><div class="logo"><div id="lg">${pic(x)}</div><b>${x.n}</b></div><div class="info"><span class="badge">★ Featured</span><h2>${x.t}</h2><p>📍 ${x.l}</p><p>${x.d}</p></div>
 ${x.sum?`<div class="stats"><div><b data-n="${x.sum[0]}">0</b>Business<br>Events</div><div><b data-n="${x.sum[1]}">0</b>Coding<br>Events</div></div>`:''}</div>
 <nav class="tabs">${tabs.map(k=>`<button>${k}</button>`).join('')}</nav><div id="tc"></div></div></div>`;
 const tc=$('#tc'), btns=[...document.querySelectorAll('.tabs button')];
 function show(k){
  btns.forEach(b=>b.classList.toggle('on',b.textContent===k));
  tc.innerHTML=k==='Overview'?overview(t,x):k==='Gallery'?gallery(t,x):`<div class="box">${x.tabs[k]}</div>`;
  tc.style.animation='none';tc.offsetWidth;tc.style.animation='';
  const ban=tc.querySelector('.ban');if(ban&&x.w)wiki(x.w,ban);
  const d=tc.querySelector('[data-tab]');if(d)d.onclick=()=>show(d.dataset.tab);
 }
 btns.forEach(b=>b.onclick=()=>show(b.textContent));show('Overview');
 if(!x.wt&&!x.dom&&!x.im&&x.w)wiki(x.w,$('#lg'),true);
 document.querySelectorAll('.list .lg').forEach((e,n)=>paint(e,t.items[n]));paint($('#lg .lg')||$('#lg'),x);
 document.querySelectorAll('[data-n]').forEach(e=>{let n=0;const id=setInterval(()=>{e.textContent=Math.min(n++,e.dataset.n);if(n>e.dataset.n)clearInterval(id)},150)});
 const on=$('.list .on'),list=$('.list');list.scrollTop=on.offsetTop-list.offsetTop-60;
}
function route(){
 const [k,i]=location.hash.slice(1).split('/'),t=D.find(t=>t.k===k);
 $('#home').hidden=!!t;$('#topic').hidden=!t;
 if(t)render(t,+i||0);
 k==='research'?$('#research').scrollIntoView():scrollTo(0,0);
}
const index=D.flatMap(t=>t.items.map((x,i)=>({href:`#${t.k}/${i}`,name:x.n+' · '+t.n,key:(x.n+' '+x.t+' '+t.n).toLowerCase(),all:Object.values(x.tabs).join(' ').replace(/<[^>]+>/g,' ').toLowerCase()})));
$('#q').oninput=()=>{
 const q=$('#q').value.trim().toLowerCase();$('#res').hidden=!q;
 const hit=[...index.filter(e=>e.key.includes(q)),...index.filter(e=>!e.key.includes(q)&&e.all.includes(q))].slice(0,10);
 $('#res').innerHTML=hit.map(e=>`<a href="${e.href}">${e.name}</a>`).join('')||'<a>No result found</a>';
};
$('#q').onkeydown=e=>{const a=$('#res a[href]');if(e.key==='Enter'&&a){location.hash=a.hash;$('#res').hidden=true}};
document.addEventListener('click',e=>{
 if(!e.target.closest('.search')||e.target.closest('#res a'))$('#res').hidden=true;
 if(e.target.matches('.pics img,.ph')){$('#zoom img').src=e.target.src;$('#zoom').hidden=false}
 else if(e.target.closest('#zoom'))$('#zoom').hidden=true;
});
$('#learn').onclick=()=>{$('#more').hidden=!$('#more').hidden;$('#learn').textContent=$('#more').hidden?'Learn More →':'Show Less'};
addEventListener('hashchange',route);route();
