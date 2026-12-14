/* Os favoritos e anúncios anteriores usavam seções na home. */
(() => {
 const key = location.hash.slice(1).toLowerCase();
 const routes = {diagnostico:'/diagnostico',servicos:'/servicos',resultados:'/resultados',metodo:'/metodo',avaliacoes:'/avaliacoes','quem-somos':'/quem-somos','miura-minis':'/miura-minis',vendas:'/miura-minis',contato:'/contato','cadastrar-interesse':'/contato','miura-360':'/servicos#miura-360'};
 for(const f of ['growth','studio','eventos'])for(const pre of ['m27-tab-','m27-panel-'])routes[pre+f]='/servicos?frente='+f;
 for(const [h,dest] of Object.entries({'lead-form':'/contato','site-report':'/diagnostico','audit-form':'/diagnostico','miura-review-title':'/avaliacoes','minis-title':'/miura-minis','m27-heading':'/servicos'}))routes[h]=dest;
 if(Object.hasOwn(routes,key)){
  const next=new URL(routes[key],location.origin);new URLSearchParams(location.search).forEach((v,k)=>{if(!next.searchParams.has(k))next.searchParams.append(k,v)});location.replace(next.href);
 }
})();
