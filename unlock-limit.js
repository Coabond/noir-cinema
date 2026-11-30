(()=>{
 const selector='input#password[type="password"]';
 function clamp(input){if(input.value.length<=16)return;const start=Math.min(input.selectionStart??16,16),end=Math.min(input.selectionEnd??16,16);const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value')?.set;const value=input.value.slice(0,16);if(setter)setter.call(input,value);else input.value=value;input.setSelectionRange(start,end);}
 function apply(){for(const input of document.querySelectorAll(selector)){if(input.maxLength!==16)input.maxLength=16;input.setAttribute('aria-description','Maximum 16 characters.');clamp(input);}}
 for(const event of ['input','change'])document.addEventListener(event,e=>{if(e.target instanceof HTMLInputElement&&e.target.matches(selector))clamp(e.target);},true);
 function start(){apply();new MutationObserver(apply).observe(document.getElementById('root')||document.body,{childList:true,subtree:true});}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
