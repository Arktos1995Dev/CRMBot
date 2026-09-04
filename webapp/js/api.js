export const api=(path,options={})=>fetch('/api/'+path,{...options,credentials:'include',headers:{...options.headers||{}}});
