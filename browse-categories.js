(() => {
const original=window.fetch.bind(window),origins=new Set([location.origin,'https://noir-private-api.coabondmovies.workers.dev','https://noir-private-api-backup.noir-private-api.workers.dev']);
let category='all',ott='all',nav;
const categories=[['all','All content'],['movies','Movies'],['series','Web Series'],['songs','Songs'],['other','Other']];
const platforms=['Netflix','Prime Video','SonyLIV','ZEE5','JioHotstar','Apple TV+','Hulu','MX Player'];
function refresh(){const library=document.querySelector('nav[aria-label="Main navigation"]');[...library?.querySelectorAll('button')||[]].find(b=>b.textContent.trim()==='Library')?.click();document.querySelector('.toolbar-refresh')?.click();}
function choose(kind,value){if(kind==='category')category=value;else ott=value;paint();refresh();}
function paint(){const main=document.querySelector('main'),anchor=main?.querySelector('.library-bar');if(!anchor){nav?.remove();return;}if(!nav){nav=document.createElement('section');nav.className='noir-browse-categories';nav.setAttribute('aria-label','Content and streaming platform filters');const heading=document.createElement('p');heading.className='noir-browse-note';heading.textContent='Browse your cinema · matched catalogue details first; upload notes fill missing information';nav.append(heading);for(const[kind,items,label]of [['category',categories,'Content type'],['ott',[['all','All platforms'],...platforms.map(v=>[v,v])],'Streaming platform']]){const group=document.createElement('div');group.className='noir-category-tabs';group.setAttribute('role','group');group.setAttribute('aria-label',label);for(const[value,text]of items){const button=document.createElement('button');button.textContent=text;button.dataset.kind=kind;button.dataset.value=value;button.onclick=()=>choose(kind,value);group.append(button);}nav.append(group);}}
if(anchor.nextElementSibling!==nav)anchor.after(nav);for(const button of nav.querySelectorAll('button')){const selected=button.dataset.value===(button.dataset.kind==='category'?category:ott);button.setAttribute('aria-pressed',String(selected));}nav.classList.toggle('filtered',category!=='all'||ott!=='all');}
window.fetch=async(input,init)=>{let url;try{url=new URL(input instanceof Request?input.url:String(input),location.href);}catch{return original(input,init);}const method=init?.method||(input instanceof Request?input.method:'GET');
 if(url.pathname==='/auth/logout'&&origins.has(url.origin)){category='all';ott='all';}
 if(method!=='GET'||!origins.has(url.origin)||url.pathname!=='/api/library'||category==='all'&&ott==='all'||url.searchParams.has('view'))return original(input,init);
 url.searchParams.set('category',category);url.searchParams.set('ott',ott);
 return original(input instanceof Request?new Request(url.href,input):url.href,init);
};
function start(){paint();let timer;new MutationObserver(()=>{clearTimeout(timer);timer=setTimeout(paint,80);}).observe(document.getElementById('root')||document.body,{childList:true,subtree:true});document.addEventListener('click',event=>{const button=event.target.closest?.('button');if(button&&!nav?.contains(button)&&button.textContent.trim()==='Home'){const wasFiltered=category!=='all'||ott!=='all';category='all';ott='all';paint();if(wasFiltered)setTimeout(()=>document.querySelector('.toolbar-refresh')?.click(),0);}},true);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
