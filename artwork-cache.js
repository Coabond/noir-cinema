if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register(new URL('./artwork-cache-sw.js?v=20261129',document.baseURI),{scope:'./'}).catch(()=>{});
