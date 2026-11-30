(()=>{
 function apply(){for(const input of document.querySelectorAll('input#password[type="password"]')){if(input.maxLength!==16)input.maxLength=16;input.setAttribute('aria-description','Maximum 16 characters.');}}
 function start(){apply();new MutationObserver(apply).observe(document.getElementById('root')||document.body,{childList:true,subtree:true});}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
