'use strict';
const fs = require('node:fs');
const path = require('node:path');
const catalog = fs.readFileSync(path.join(__dirname,'../../public/catalog-2027.html'),'utf8');

const arrow = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h14m-6-6 6 6-6 6"/></svg>';
const line = (label) => '<span class="j-over"><i aria-hidden="true"></i>'+label+'</span>';
const link = (url,text,kind='button') => '<a class="'+kind+'" href="'+url+'">'+text+' '+arrow+'</a>';
const hero = (id,label,title,subtitle) => '<header class="j-intro" id="'+id+'">'+line(label)+'<h1>'+title+'</h1><p>'+subtitle+'</p></header>';
const wrap = (content,css='') => '<div class="j-wrap '+css+'">'+content+'</div>';
const foot = (label,heading,body,url,cta) => '<aside class="j-next">'+
 '<div>'+line(label)+'<h2>'+heading+'</h2><p>'+body+'</p></div>'+link(url,cta,'j-next-link')+'</aside>';
const steps = [
 ['01','Diagnóstico','Perfil, site, anúncios e concorrentes: identificamos o que já funciona e o que precisa mudar. O diagnóstico inicial é feito em até 7 dias.'],
 ['02','Estratégia','Metas, público, oferta e calendário de conteúdo dão direção aos próximos passos.'],
 ['03','Conteúdo','O MIURA Studio transforma a estratégia em posts, stories e vídeos para os canais escolhidos.'],
 ['04','Tráfego e automação','Anúncios atraem o público. CRM e WhatsApp com IA ajudam a qualificar e acompanhar os contatos.'],
 ['05','Venda e análise','O relatório mensal orienta os ajustes: a equipe testa, compara e amplia o que funciona.']
];
const fronts = [
 ['01','growth','MIURA Growth','Tráfego pago, páginas de conversão e automação para acompanhar o caminho entre o anúncio e a venda.'],
 ['02','studio','MIURA Studio','Roteiro, captação e edição para transformar ideias em vídeos que a sua marca pode usar em diferentes canais.'],
 ['03','eventos','MIURA Eventos &amp; Consultoria','Planejamento e produção de eventos, experiências de marca e consultoria para orientar a sua equipe.']
];
const track = '<div class="j-scan" aria-hidden="true"><div class="j-scan-cap"><span>MIURA / LAB</span><i></i><span>01</span></div><div class="j-scan-plot"><svg viewBox="0 0 360 112" preserveAspectRatio="none"><path class="baseline" d="M0 72h360"/><path class="pulse" d="M0 80h37l10-8 12 8h27l13-30 14 38 12-68 12 54h22l12-13 13 13h29l12-10 14 17 13-34 12 25h23l15-10 16 8h27l15-8h20"/></svg></div><div class="j-scan-legend"><span>VELOCIDADE</span><span>SEO</span><span>ACESSIBILIDADE</span></div></div>';

function pages(slug,$) {
 const get = selector => {const el=$(selector).first();if(!el.length) throw Error('Conteúdo original ausente: '+selector); return el.clone();};
 const html = selector => $.html(get(selector));
 switch(slug){
  case 'diagnostico': return wrap(
    '<div class="j-lab-head"><div>'+hero('diagnostico','Diagnóstico gratuito','O que está travando <em>o seu site?</em>','Analise uma página pública e veja quais pontos merecem atenção antes de investir em mais tráfego.')+
    '<div class="j-audit">'+html('#audit-form')+html('#audit-status')+'</div></div>'+track+'</div>'+html('#site-report')+
    foot('Conversa com a Miura','Transforme os achados em prioridades.','Leve o relatório para uma conversa e decida com a equipe por onde começar.','/contato','Conversar sobre meu site'),'j-diag');
  case 'servicos': {
    const c=$(catalog).clone(); const h=c.find('.m27-section-heading').first();
    h.html(line('Serviços · Catálogo 2027')+'<h1 id="m27-heading">O que sua marca <em>precisa agora?</em></h1><p>Escolha uma frente para comparar entregas, formatos e investimentos. Se a necessidade passar por mais de uma área, conheça também o MIURA 360.</p>');
    return wrap($.html(c)+foot('Orientação','Ainda não sabe por onde começar?','Conte o seu objetivo. A equipe ajuda a escolher a frente e o formato mais adequados.','/contato','Conversar com a Miura'),'j-services');
  }
  case 'resultados': return wrap(hero('resultados','Planejamento de resultados','Quanto seu investimento <em>pode gerar?</em>','Use seu faturamento e sua verba de anúncios para explorar um cenário de receita. Depois, veja como comparar a estimativa com os números reais da operação.')+
    '<div class="j-roi-grid">'+html('.calculator')+'<aside class="j-roi-read">'+line('Como interpretar')+'<h2>Da simulação à decisão.</h2><dl><div><dt>Receita atribuída</dt><dd>O valor do investimento multiplicado pelo retorno sobre anúncios (ROAS) do cenário.</dd></div><div><dt>Participação no faturamento</dt><dd>Compare a receita simulada com o faturamento mensal informado.</dd></div><div><dt>Lucro líquido</dt><dd>Custos, taxas e margem também entram nessa conta. O simulador não mede o lucro.</dd></div></dl>'+link('/metodo','Conhecer o método','j-inline')+'</aside></div>'+
    foot('Próximo passo','Leve seus números para a conversa.','A Miura pode ajudar a avaliar campanhas, medir conversões e organizar as prioridades do negócio.','/contato','Avaliar meu cenário'),'j-results');
  case 'metodo':return wrap(hero('metodo','Método Miura','Do primeiro clique <em>à próxima venda.</em>','São cinco etapas conectadas. Você pode entrar pelo ponto de que sua operação precisa e avançar conforme os dados de cada fase.')+
    '<ol class="j-steps">'+steps.map(([n,title,desc])=>'<li><span>'+n+'</span><h2>'+title+'</h2><p>'+desc+'</p></li>').join('')+'</ol>'+
    foot('Primeira etapa','Comece pelo seu site.','Faça uma primeira leitura técnica gratuita e leve os achados para o diagnóstico da operação.','/diagnostico','Analisar meu site'),'j-method');
  case 'avaliacoes': {
    const review=get('#avaliacoes');
    return wrap(hero('avaliacoes','Avaliações no Google','O que os clientes <em>falam da Miura.</em>','Conheça a experiência de quem trabalha com a Miura Marketing Digital. Os relatos e as avaliações ficam no nosso perfil oficial do Google.')+
     '<section class="j-google"><div class="j-gicon"><img width="44" height="44" src="/assets/google-g.png" alt="Google"></div><div>'+line('Perfil da empresa')+'<h2>Miura Marketing Digital</h2><p>Leia os comentários mais recentes ou conte como foi a sua experiência com a nossa equipe.</p></div><div class="j-google-actions">'+review.find('.miura-review-actions').html()+'</div></section>'+
     foot('Por dentro da agência','Conheça as pessoas e o trabalho por trás da marca.','Veja como as três frentes da agência conectam estratégia, produção e atendimento.','/quem-somos','Conhecer a Miura'),'j-reviews');
  }
  case 'quem-somos': return wrap(hero('quem-somos','A agência','Somos a <em>Miura Marketing Digital.</em>','Unimos estratégia, produção de conteúdo e tecnologia para ajudar empresas a encontrar clientes, organizar o atendimento e acompanhar o que acontece depois da campanha.')+
    '<section aria-labelledby="j-about-fronts"><div class="j-subhead">'+line('Como trabalhamos')+'<h2 id="j-about-fronts">Três especialidades. <em>Uma só equipe.</em></h2></div><div class="j-front-grid">'+fronts.map(([n,key,name,desc])=>'<article><span class="j-tag">FRENTE / '+n+'</span><h3>'+name+'</h3><p>'+desc+'</p>'+link('/servicos#'+key,'Explorar serviços','j-inline')+'</article>').join('')+'</div></section>'+
    '<section class="j-agency-note"><div>'+line('Para quem é a Miura')+'<h2>Uma equipe para crescer, produzir e realizar.</h2></div><p>No Growth, reunimos tráfego em Meta e Google, CRM com IA, sites, redes sociais e operação de marketplaces. No Studio, produzimos de vídeos curtos a institucionais, comerciais e vinhetas. Em Eventos e Consultoria, cuidamos de palestras, treinamentos, corridas, shows e encontros corporativos para organizações públicas e privadas.</p></section>'+
    foot('Da estratégia à execução','Veja como um projeto ganha forma.','Do diagnóstico ao relatório mensal, conheça as cinco etapas do método Miura.','/metodo','Explorar o método'),'j-about');
  case 'miura-minis':return wrap(hero('miura-minis','Miura Minis · Lojas oficiais','Miniaturas para <em>colecionar.</em>','Encontre a MIURA MINIS no seu marketplace favorito. Consulte modelos disponíveis, preços, frete e formas de pagamento diretamente na plataforma que escolher.')+
     '<section class="j-minis-shelf" aria-label="Onde comprar na MIURA MINIS">'+html('.minis-stores')+'</section><p class="j-market-note"><span aria-hidden="true">↗</span> Cada botão abre uma loja oficial em uma nova aba. A compra e o acompanhamento do pedido acontecem no marketplace escolhido.</p>','j-minis');
  case 'contato': {
   const f=get('#lead-form');
   f.find('.trap').before('<div id="j-audit-context" hidden><span>Site do diagnóstico: <strong></strong></span><button type="button" aria-label="Remover site do cadastro">Remover</button></div>');
   const d=get('#privacy-dialog');
   d.find('p').filter((i,e)=>$(e).text().includes('cookies de publicidade')).text('A Miura usa o nome, o e-mail, o WhatsApp, o objetivo, a faixa de faturamento e, quando informado, o endereço do site para avaliar e responder à sua solicitação. O cadastro pode ser encaminhado ao Trello da equipe. Se o envio automático não for confirmado, você poderá revisar e enviar sua ficha pelo WhatsApp.');
   return wrap('<div class="j-contact-grid"><div>'+hero('contato','Contato · Fale com um especialista','Qual é o seu <em>próximo objetivo?</em>','Conte um pouco sobre o seu negócio. A equipe vai usar essas informações para preparar uma conversa gratuita de 30 minutos.')+
    '<ol class="j-contact-path"><li><span>01</span><div><strong>Envie sua ficha</strong><p>Informe seus dados e o principal objetivo da sua empresa.</p></div></li><li><span>02</span><div><strong>Converse com a equipe</strong><p>Entendemos seu público, sua operação e seus desafios.</p></div></li><li><span>03</span><div><strong>Receba uma direção</strong><p>Após a conversa, diagnóstico inicial em até 7 dias e proposta com plano e cronograma.</p></div></li></ol>'+
    link('https://wa.me/5561999704242','Prefiro falar pelo WhatsApp','j-inline')+'</div><div class="j-form-column">'+$.html(f)+'</div></div>'+$.html(d),'j-contact');
  }
  default: throw new RangeError('Rota desconhecida: '+slug);
 }
}
module.exports=pages;
module.exports.pages=pages;
