'use strict';
const routes = {
 inicio: ['Início','MIURA Marketing Digital | Growth, Studio e Eventos','Conheça a Miura: estratégia digital, audiovisual e eventos em uma operação integrada. Explore as três frentes ou comece com um diagnóstico do seu site.'],
 'quem-somos': ['Quem somos','Quem somos | MIURA Marketing Digital','Conheça a agência Miura Marketing Digital e as três frentes que conectam estratégia de crescimento, produção audiovisual e eventos.'],
 diagnostico: ['Diagnóstico','Diagnóstico gratuito de site | MIURA','Analise uma página do seu site. Veja evidências de desempenho e SEO técnico, entenda as prioridades e saiba como a Miura pode ajudar.'],
 servicos: ['Serviços','Serviços e planos 2027 | MIURA','Compare os serviços de Growth, Studio, Eventos e Consultoria da Miura. Explore as entregas e encontre a frente certa para o seu negócio.'],
 resultados: ['Resultados','Resultados e simulador de crescimento | MIURA','Simule o retorno sobre investimento em anúncios e explore cenários de crescimento para sua empresa.'],
 metodo: ['Método','Nosso método de trabalho | MIURA','Do diagnóstico à otimização: conheça as cinco etapas do método de trabalho da Miura Marketing Digital.'],
 avaliacoes: ['Avaliações','Avaliações de clientes no Google | MIURA','Veja o que os clientes falam da Miura Marketing Digital e compartilhe sua experiência no Google.'],
 'miura-minis': ['MIURA MINIS','MIURA MINIS | Lojas oficiais de miniaturas','Escolha onde comprar miniaturas da Miura Minis. Acesse nossas lojas na Shopee, no Mercado Livre e no TikTok Shop.'],
 contato: ['Cadastrar interesse','Cadastre seu interesse | MIURA','Conte seu objetivo à Miura. Preencha o cadastro para conversar sobre marketing, vendas, audiovisual ou eventos com a nossa equipe.']
};
const url = id => id==='inicio'?'/':'/'+id;
module.exports = {routes,url};
