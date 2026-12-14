'use strict';
const stores = {
 'miura-minis/shopee':['Shopee','https://br.shp.ee/nWseCnv7'],
 'miura-minis/mercado-livre':['Mercado Livre','https://www.mercadolivre.com.br/pagina/ceq5w4gg#from=share_eshop'],
 'miura-minis/tiktok-shop':['TikTok Shop','https://vt.tiktok.com/ZSgKhQ4Fe/?page=TikTokShop']
};
const terminals={'cadastro-recebido':['Ficha recebida','Cadastro recebido | MIURA','Sua ficha chegou à equipe da Miura Marketing Digital.'],...Object.fromEntries(Object.entries(stores).map(([id,[name]])=>[id,[name,'MIURA MINIS na '+name,'Continue para a loja oficial MIURA MINIS.']]))};
function terminal(id){
 if(id==='cadastro-recebido')return '<section class="f-terminal"><small>MIURA &nbsp;/&nbsp; CONTATO</small><h1>Obrigado pelo interesse.</h1><p>Sua ficha foi encaminhada à equipe. Se quiser continuar a conversa agora, fale com a Miura pelo WhatsApp.</p><a class="f-cta" href="https://wa.me/5561999704242" rel="noopener noreferrer" target="_blank">Falar com a Miura ↗</a><a class="f-back" href="/">Voltar ao início</a></section>';
 const [name,href]=stores[id];return '<section class="f-terminal"><small>MIURA MINIS &nbsp;/&nbsp; LOJAS OFICIAIS</small><h1>Próxima parada: '+name+'.</h1><p>Abrindo a loja da MIURA MINIS. Se o marketplace não abrir automaticamente, use o botão abaixo.</p><a class="f-cta" data-market-destination href="'+href+'" rel="noreferrer">Abrir '+name+' ↗</a><a class="f-back" href="/miura-minis">Ver as outras lojas</a></section>';
}
module.exports={stores,terminals,terminal};
