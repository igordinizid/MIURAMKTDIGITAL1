'use strict';
const style = name => '<link rel="stylesheet" href="/showcase/'+name+'.css">';
const script = name => '<script defer src="/showcase/'+name+'.js"></script>';
function assets(id) {
  const inner = !['inicio', 'miura-minis'].includes(id);
  return style('signal') + style('theme') + script('signal')
    + (['inicio','quem-somos'].includes(id) ? style('emblem') + script('emblem') : '')
    + (inner ? style('plates') + style('interiors') : '')
    + (id === 'miura-minis' ? style('minis')+style('car')+style('atelier')+script('car')+script('atelier') : '');
}
const tiktokDialog = `<dialog class="ap-dialog" id="tiktok-opcoes" aria-labelledby="tk-title"><button class="ap-close" type="button" aria-label="Fechar">×</button><p class="ap-overline">MIURA MINIS</p><h2 id="tk-title">Comprar no TikTok Shop.</h2><p>O link da nossa loja abre pelo aplicativo TikTok. Se estiver no computador ou se o app não abrir, escolha outra loja oficial.</p><div class="ap-buttons"><a class="ap-red" href="/miura-minis/tiktok-shop" target="_blank" rel="noopener noreferrer">Abrir no app TikTok</a><a class="ap-sub" href="/miura-minis/shopee" target="_blank" rel="noopener noreferrer">Comprar na Shopee</a><a class="ap-sub" href="/miura-minis/mercado-livre" target="_blank" rel="noopener noreferrer">Comprar no Mercado Livre</a></div></dialog>`;
module.exports={assets,tiktokDialog};
