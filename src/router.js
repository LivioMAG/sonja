export function route(){const path=location.hash.slice(1)||'/';if(path==='/')return{name:'home'};if(path==='/create')return{name:'create'};const m=path.match(/^\/room\/([A-Za-z0-9_-]{20,80})$/);if(m)return{name:'room',code:m[1]};return{name:'not-found'};}
export const navigate=path=>{location.hash=path;};
