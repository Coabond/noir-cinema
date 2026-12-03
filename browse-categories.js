(() => {

const original=window.fetch.bind(window),origins=new Set([location.origin,'https://noir-private-api.coabondmovies.workers.dev','https://noir-private-api-backup.noir-private-api.workers.dev']);

let category='all',ott='all',quality='all',region='all',nav,searchReady=null,pendingRefresh=false,availabilityProgress='',filterError='',ottTemplate=null,checkingOTT=false;

const categories=[['all','All content'],['movies','Movies'],['series','Web Series'],['songs','Songs'],['3d','3D'],['other','Other']];

const platforms=['Netflix','Prime Video','SonyLIV','ZEE5','JioHotstar','Apple TV+','Hulu','MX Player'];

const logoFiles={'Netflix':'netflix','Prime Video':'prime','SonyLIV':'sonyliv','ZEE5':'zee5','JioHotstar':'hotstar','Apple TV+':'apple','Hulu':'hulu','MX Player':'mx'};

const categoryPaths={'3d':'<path d="M2 9h8v8H2zM14 9h8v8h-8zM10 12h4M2 9L1 6m21 3 1-3"/><text x="12" y="23" text-anchor="middle" fill="currentColor" stroke="none" font-size="5">3D</text>','4k':'<rect x="2" y="4" width="20" height="15" rx="2"/><text x="12" y="15" fill="currentColor" stroke="none" text-anchor="middle" font-size="8" font-family="sans-serif">4K</text>', '1080p':'<rect x="2" y="4" width="20" height="15" rx="2"/><text x="12" y="14" fill="currentColor" stroke="none" text-anchor="middle" font-size="6" font-family="sans-serif">1080</text>', '720p':'<rect x="2" y="4" width="20" height="15" rx="2"/><text x="12" y="14" fill="currentColor" stroke="none" text-anchor="middle" font-size="7" font-family="sans-serif">720</text>',cam:'<rect x="2" y="6" width="14" height="13" rx="2"/><path d="M16 10l6-3v11l-6-3"/>',all:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',movies:'<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M3 7l17-4 1 4M7 4l3 3m4-5 3 4M3 12h18"/>',series:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M8 22h8M9 2l3 3 3-3m-5 7 5 3-5 3z"/>',songs:'<path d="M9 17V5l12-3v12M9 8l12-3"/><ellipse cx="6" cy="18" rx="3" ry="3"/><ellipse cx="18" cy="15" rx="3" ry="3"/>',other:'<path d="M12 3l3 6 6 3-6 3-3 6-3-6-6-3 6-3z"/>'};

function decorate(button,kind,value,text){const label=document.createElement('span');label.className='noir-tab-label';label.textContent=text;if(kind==='ott'&&logoFiles[value]){const image=document.createElement('img');image.className='noir-tab-logo';image.src=new URL('./logos/'+logoFiles[value]+'.svg',document.baseURI).href;image.alt='';image.setAttribute('aria-hidden','true');button.append(image);}else {const icon=document.createElement('span');icon.className='noir-tab-icon';icon.setAttribute('aria-hidden','true');icon.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+(categoryPaths[value]||categoryPaths.all)+'</svg>';button.append(icon);}button.append(label);}

function refresh(){const sort=document.querySelector('select[aria-label="Sort library"]');if(sort&&sort.value!=='newest'){sort.value='newest';sort.dispatchEvent(new Event('change',{bubbles:true}));}const library=document.querySelector('nav[aria-label="Main navigation"]');[...library?.querySelectorAll('button')||[]].find(b=>b.textContent.trim()==='Library')?.click();const reload=document.querySelector('.toolbar-refresh');if(reload&&!reload.disabled){pendingRefresh=false;reload.click();}else pendingRefresh=true;}

function choose(kind,value){filterError='';if(kind==='category')category=value;else if(kind==='quality')quality=value;else if(kind==='region')region=value;else ott=value;paint();refresh();}

function paint(){const main=document.querySelector('main'),anchor=main?.querySelector('.library-bar');if(!anchor){nav?.remove();return;}if(!nav){nav=document.createElement('section');nav.className='noir-browse-categories';nav.setAttribute('aria-label','Content and streaming platform filters');const heading=document.createElement('p');heading.className='noir-browse-note';heading.textContent='Browse your cinema · IMDb-matched types · playlist quality · OTT matches · original releases + verified India/global listings';nav.append(heading);for(const[kind,items,label]of [['category',categories,'Content type'],['ott',[['all','All platforms'],...platforms.map(v=>[v,v])],'Streaming platform'],['quality',[['all','All qualities'],['4k','4K / UHD'],['1080p','1080p'],['720p','720p'],['cam','CAM Rips']],'Video quality']]){const group=document.createElement('div');group.className='noir-category-tabs';group.setAttribute('role','group');group.setAttribute('aria-label',label);for(const[value,text]of items){const button=document.createElement('button');decorate(button,kind,value,text);button.dataset.kind=kind;button.dataset.value=value;button.onclick=()=>choose(kind,value);group.append(button);}nav.append(group);}const check=document.createElement('button');check.className='noir-ott-check button secondary';check.textContent='Check OTT listings';check.type='button';check.onclick=()=>checkOTT();nav.append(check);}

if(anchor.nextElementSibling!==nav)anchor.after(nav);for(const button of nav.querySelectorAll('button')){if(button.dataset.kind==='ott'&&button.dataset.value!=='all'){button.disabled=false;button.title='Original releases and verified provider listings';}const selected=button.dataset.value===(button.dataset.kind==='category'?category:button.dataset.kind==='quality'?quality:button.dataset.kind==='region'?region:ott);button.setAttribute('aria-pressed',String(selected));}nav.classList.toggle('filtered',category!=='all'||ott!=='all'||quality!=='all'||region!=='all');const note=nav.querySelector('.noir-browse-note');if(note)note.textContent=filterError?filterError:pendingRefresh?'Applying selected filters when the current refresh finishes…':'OTT matches · Original releases + Google listings · Availability varies by country and plan'+availabilityProgress;if(pendingRefresh&&!document.querySelector('.toolbar-refresh')?.disabled){pendingRefresh=false;refresh();}}

async function cacheKey(url,init,input){try{const headers=new Headers(init?.headers||(input instanceof Request?input.headers:{})),token=headers.get('Authorization');if(!token||!window.crypto?.subtle)return null;const bytes=new TextEncoder().encode(location.origin+'\n'+token);const digest=await crypto.subtle.digest('SHA-256',bytes);const hex=[...new Uint8Array(digest)].map(v=>v.toString(16).padStart(2,'0')).join('');const key=await crypto.subtle.importKey('raw',digest,'AES-GCM',false,['encrypt','decrypt']);const path=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(url.href));const id=[...new Uint8Array(path)].map(v=>v.toString(16).padStart(2,'0')).join('');return {key,name:'noir.category-pages.v6.'+hex.slice(0,16)+'.'+id};}catch{return null;}}

const b64=bytes=>btoa(String.fromCharCode(...bytes)),un64=value=>Uint8Array.from(atob(value),c=>c.charCodeAt(0));

async function savedPage(box,maxAge=Infinity){try{if(!box)return null;const data=JSON.parse(localStorage.getItem(box.name)||'null');if(!data||Date.now()-data.at>maxAge)return null;const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:un64(data.iv)},box.key,un64(data.data));return Response.json(JSON.parse(new TextDecoder().decode(bytes)),{headers:{'X-Noir-Category-Cache':'saved'}});}catch{return null;}}

async function savePage(box,response){try{if(!box||!response.ok)return;const data=await response.clone().json();if(!data.classification||data.classification.unavailable)return;for(const row of data.videos||[])row.description=String(row.youtube_description??row.description??'').slice(0,2500);const iv=crypto.getRandomValues(new Uint8Array(12)),encoded=new TextEncoder().encode(JSON.stringify(data));if(encoded.byteLength>180000)return;const encrypted=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},box.key,encoded));let binary='';for(let i=0;i<encrypted.length;i+=8192)binary+=String.fromCharCode(...encrypted.subarray(i,i+8192));localStorage.setItem(box.name,JSON.stringify({at:Date.now(),iv:b64(iv),data:btoa(binary)}));const names=Object.keys(localStorage).filter(k=>k.startsWith('noir.category-pages.v6.')).sort((a,b)=>JSON.parse(localStorage.getItem(a)||'{}').at-JSON.parse(localStorage.getItem(b)||'{}').at);while(names.length>40)localStorage.removeItem(names.shift());}catch{}}

window.addEventListener('noir-title-facts',event=>{if(event.detail?.type&&event.detail.checked>Date.now()-30000)clearCategoryPages();});

window.addEventListener('noir-classification-changed',()=>clearCategoryPages());

async function checkOTT(){if(!ottTemplate||checkingOTT)return;checkingOTT=true;const button=nav?.querySelector('.noir-ott-check');if(button){button.disabled=true;button.textContent='Checking OTT listings…';}try{const headers=new Headers(ottTemplate.headers);headers.set('Content-Type','application/json');headers.set('X-Noir-Request','1');const response=await original(ottTemplate.origin+'/api/library',{method:'POST',headers,credentials:'omit',body:JSON.stringify({action:'ottCheck'})});const data=await response.json();if(!response.ok)throw Error(data.error||'OTT check unavailable');window.dispatchEvent(new CustomEvent('noir-search-status',{detail:{configured:data.availability.configured,availability:data.availability}}));if(data.result?.reason)availabilityProgress+=' · '+(data.result.reason==='daily-budget'?'Daily free search allowance used; queued work will resume later':data.result.reason==='not-configured'?'Connect Google search to check listings':data.result.reason==='search-credit-or-key'?'Google search credits or API key need attention':data.result.reason==='search-rate-limit'?'Google search rate limit reached; saved matches kept':'Google search temporarily unavailable; saved matches kept');clearCategoryPages();if(region!=='all'||ott!=='all')refresh();}catch(error){availabilityProgress=' · '+String(error.message||'OTT check unavailable');}finally{checkingOTT=false;if(button){button.disabled=false;button.textContent='Check OTT listings';}paint();}}
window.addEventListener('noir-sync-complete',()=>{if(searchReady)checkOTT();});
function clearCategoryPages(){try{for(const key of Object.keys(localStorage))if(key.startsWith('noir.category-pages.'))localStorage.removeItem(key);}catch{}}

window.fetch=async(input,init)=>{let url;try{url=new URL(input instanceof Request?input.url:String(input),location.href);}catch{return original(input,init);}const method=init?.method||(input instanceof Request?input.method:'GET');if(origins.has(url.origin)&&url.pathname==='/api/library'){const headers=new Headers(init?.headers||(input instanceof Request?input.headers:{}));if(headers.has('Authorization'))ottTemplate={origin:url.origin,headers:new Headers({Authorization:headers.get('Authorization')})};}

 if(url.pathname==='/auth/logout'&&origins.has(url.origin)){category='all';ott='all';quality='all';region='all';ottTemplate=null;}

 if(method==='POST'&&origins.has(url.origin)&&url.pathname==='/api/library'){let body;try{body=typeof init?.body==='string'?JSON.parse(init.body):input instanceof Request?await input.clone().json():null;}catch{}

 if(body?.action==='sync'){const response=await original(input,{...init,body:JSON.stringify({...body,incremental:true})});if(response.ok)response.clone().json().then(data=>{if(data.complete){clearCategoryPages();window.dispatchEvent(new Event('noir-sync-complete'));}}).catch(()=>{});return response;}}

 if(method!=='GET'||!origins.has(url.origin)||url.pathname!=='/api/library'||category==='all'&&ott==='all'&&quality==='all'&&region==='all'||url.searchParams.has('view'))return original(input,init);

 url.searchParams.set('category',category);url.searchParams.set('ott',ott);url.searchParams.set('quality',quality);url.searchParams.set('ottRegion',region);

 const box=await cacheKey(url,init,input),saved=await savedPage(box,ott==='all'&&region==='all'?Infinity:120000);if(saved)return saved;

 let response;try{response=await original(input instanceof Request?new Request(url.href,input):url.href,init);}catch{response=null;}
 if(!response?.ok){let message='The service is unavailable';try{if(response)message=(await response.clone().json()).error||message;}catch{}filterError='This filter could not refresh: '+String(message).slice(0,240);paint();const stale=await savedPage(box);if(stale)return stale;return Response.json({videos:[],count:0,total:0,connected:true,complete:true,classification:{unavailable:true}},{headers:{'Cache-Control':'no-store'}});}
 filterError='';await savePage(box,response);return response;

};



window.addEventListener('noir-search-status',event=>{searchReady=event.detail?.configured===true;const states=event.detail?.availability?.states;if(states){const checked=(states.matched||0)+(states.unmatched||0),pending=(states.pending||0)+(states.retry||0)+(states.waiting||0)+(states.running||0);availabilityProgress=' · '+checked+' checked / '+pending+' queued';}paint();});

function start(){paint();let timer;new MutationObserver(()=>{clearTimeout(timer);timer=setTimeout(paint,80);}).observe(document.getElementById('root')||document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled']});document.addEventListener('click',event=>{const button=event.target.closest?.('button');if(button&&!nav?.contains(button)&&button.textContent.trim()==='Home'){const wasFiltered=category!=='all'||ott!=='all'||quality!=='all'||region!=='all';category='all';ott='all';quality='all';region='all';paint();if(wasFiltered)setTimeout(()=>document.querySelector('.toolbar-refresh')?.click(),0);}},true);}

if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();

})();



// Session-encrypted category pages remain available until a successful sync.