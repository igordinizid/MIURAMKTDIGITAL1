'use strict';

const arrow = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>';
const upRight = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 18 18 6M6 6h12v12"/></svg>';
const down = '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2v11m-4-4 4 4 4-4"/></svg>';

// Compact drawings for the three practices: trajectory, camera aperture and stage.
const illustrations = {
  growth: '<path d="M4 61h127M15 68V11" opacity=".25"/><path d="M16 55c20-26 33-6 49-20s25-23 50-24M16 60c21-15 37 0 59-16s33-16 46-15" opacity=".42"/><path d="M16 48c24-27 34 2 58-24 11-11 23-17 42-18"/><circle cx="74" cy="24" r="3.2"/><circle cx="116" cy="6" r="2.2"/>',
  studio: '<g transform="translate(67 36)"><circle r="32" opacity=".28"/><circle r="27"/>' + Array.from({length:6},(_,i)=>'<path d="M-4-27 14-4 8 10" transform="rotate('+i*60+')"/>').join('')+'</g><path d="M24 11H13v11m97 39h11V50" opacity=".45"/>',
  eventos: '<path d="M9 60 43 40l35 20-34 12z" opacity=".32"/><path d="M17 52 65 28l49 23-49 22z"/><path d="M17 46 65 22l49 23-49 22z" opacity=".5"/><path d="M29 39V23L64 6l36 16v17M29 23l36 16 35-17M65 39v15M36 26l5 17m50-17-5 16M62 11v12" />'
};
const fronts = [
  {id:'growth',name:'Growth',kind:'Performance & tecnologia',copy:'Campanhas, sites e automação para atrair as pessoas certas e transformar interesse em conversas comerciais.'},
  {id:'studio',name:'Studio',kind:'Conteúdo & audiovisual',copy:'Da ideia ao último corte: vídeos, identidade e conteúdo que dão uma voz reconhecível à sua marca.'},
  {id:'eventos',name:'Eventos',kind:'Experiências & consultoria',copy:'Planejamento, produção e cobertura para aproximar sua marca das pessoas, dentro e fora das telas.'}
];

function frontCard(item,i) {
  return `<a class="mh-front mh-front--${item.id}" href="/servicos?frente=${item.id}" aria-label="Conhecer MIURA ${item.name}">
    <div class="mh-front-meta"><span>DIVISÃO 0${i+1}</span><span class="mh-linkdisc">${upRight}</span></div>
    <svg class="mh-front-drawing" width="133" height="76" viewBox="0 0 133 76" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${illustrations[item.id]}</svg>
    <div class="mh-front-type">${item.kind}</div><h3>MIURA <em>${item.name}</em></h3><p>${item.copy}</p>
  </a>`;
}

module.exports = function home() {
  return `<div class="mh-home">
    <section class="mh-hero" aria-labelledby="mh-h1">
      <div class="mh-wrap mh-hero-body">
        <div class="mh-hero-text">
          <p class="mh-label mh-hero-label"><span class="mh-signal" aria-hidden="true"></span> MIURA MKT DIGITAL</p>
          <h1 id="mh-h1">Marketing com<br><em>direção.</em></h1>
          <p class="mh-deck">Conectamos estratégia, criação e tecnologia para transformar a atenção que sua marca recebe em oportunidades de negócio.</p>
          <div class="mh-actions"><a class="mh-action mh-action--red" href="/diagnostico">Analisar meu site grátis ${arrow}</a><a class="mh-action mh-action--line" href="/servicos">Explorar serviços ${upRight}</a></div>
        </div>
        <div class="mh-art" data-network="hero" aria-hidden="true">
          <span class="mh-art-heading"><i></i> CAMPO DE CONEXÕES</span>
          <svg class="mh-wire-fallback" width="510" height="390" viewBox="0 0 510 390" fill="none" aria-hidden="true"><g transform="translate(255 195) rotate(-22)">${Array.from({length:26},(_,i)=>`<ellipse cx="${(i-13)*2.15}" cy="0" rx="${165-Math.abs(i-13)*2}" ry="${77+i*1.4}" transform="rotate(${(i-10)*2})" stroke="${i%7===0?'#e87364':'#aa342f'}" stroke-opacity=".65" stroke-width=".9"/>`).join('')}</g></svg>
          <span class="mh-art-foot"><i></i> FIG. 01 <b>/</b> REDE MIURA</span>
        </div>
      </div>
      <div class="mh-wrap mh-hero-strip"><a href="#ecossistema"><span class="mh-strip-ring">${down}</span> Conheça a Miura</a><span class="mh-strip-text">ESTRATÉGIA <b>/</b> CRIAÇÃO <b>/</b> TECNOLOGIA</span></div>
    </section>

    <section class="mh-ecosystem mh-wrap" id="ecossistema" aria-labelledby="mh-fronts-title">
      <div class="mh-section-row"><div><p class="mh-label"><span class="mh-dash"></span> O ECOSSISTEMA MIURA</p><h2 id="mh-fronts-title">Três frentes.<br><em>Uma estratégia.</em></h2></div>
      <p>Escolha o ponto de partida da sua marca. Nossas equipes trabalham juntas, do primeiro anúncio à experiência presencial.</p></div>
      <div class="mh-fronts">${fronts.map(frontCard).join('')}</div>
    </section>

    <section class="mh-next mh-wrap" aria-labelledby="mh-next-title"><div class="mh-next-panel">
      <div><p class="mh-label"><span class="mh-signal" aria-hidden="true"></span> PRÓXIMO PASSO</p><h2 id="mh-next-title">Onde sua marca<br><em>quer chegar?</em></h2></div>
      <div><p>Conte o que você quer mudar no seu negócio. A equipe Miura ajuda a escolher o primeiro passo.</p><a class="mh-action mh-action--red" href="/contato">Falar com a Miura ${arrow}</a><a class="mh-next-method" href="/metodo">Conhecer nosso método ${upRight}</a></div>
    </div></section>
  </div>`;
};
