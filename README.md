# MIURA Marketing Digital — site e funil comercial

Site de produção: https://www.miuramktdigital.com.br. Nove páginas públicas em português, com diagnóstico, catálogo de serviços, simulador, cadastro integrado ao Trello e lojas MIURA MINIS. A identidade usa a marca original e uma malha de filamentos gerada no navegador, com controle de movimento e alternativa para quem prefere movimento reduzido.

## Publicação na Vercel

Use o projeto **miura-mkt-digital/miura-diagnostico-10-10**, raiz do repositório, preset Other, Node 22, instalação `npm ci`, build `npm run build` e saída `dist`. A pasta de saída é gerada, e as funções serverless ficam em `api/`. Não envie tokens ao repositório. Mantém os mesmos endpoints de diagnóstico e cadastro. Publicar a branch `main` aciona o deploy no projeto.

## Funil e métricas

As páginas principais são /, /quem-somos, /diagnostico, /servicos, /resultados, /metodo, /avaliacoes, /miura-minis e /contato. Links antigos com fragmentos na home são encaminhados para páginas novas. /cadastro-recebido recebe o visitante após aceitação da ficha; cada saída para marketplace tem sua própria rota. Veja o [guia de medição e painel](scripts/funnel/analytics.md).

## Desenvolvimento

```sh
npm ci
npm test
npm run check
```

O build gera páginas HTML independentes, sitemap e robots. Edite o shell em `scripts/funnel/shell.cjs`, as páginas em `scripts/funnel/pages.cjs`, a home em `scripts/funnel/home.cjs` e a medição e animação em `public/funnel/`. `scripts/funnel/landing.html` conserva os blocos usados pelo formulário, lojas, calculadora e diagnóstico. O catálogo de planos é mantido em `public/catalog-2027.html`. O HTML de página única da versão anterior não é copiado para produção.

## Análise gratuita real

A função lê o HTML público da URL, sem depender de uma chave do Google. Verifica título, descrição, H1, diretivas de indexação, idioma, imagens sem atributo alt, campos sem rótulos, dimensões de imagens, viewport, HTTPS e volume HTML. Mostra a evidência de cada problema, verificações aprovadas por área, gráficos e recomendações.

O tempo de primeira resposta é observado da função ao site, incluindo DNS e redirecionamentos. Não é o tempo de carregamento dos visitantes. Os percentuais são proporções de verificações HTML aprovadas, não notas Lighthouse. O scanner não executa JavaScript nem inspeciona todas as páginas do domínio; páginas montadas no navegador exigem avaliação complementar. Ele não mede posições no Google ou perdas de faturamento.

Para adicionar **LCP, FCP, TBT, CLS, Speed Index e as notas Lighthouse**, crie e habilite a chave de PageSpeed Insights e configure `PAGESPEED_API_KEY` em **Vercel → Settings → Environment Variables**. Depois faça Redeploy. Nunca coloque essa chave em `public/`. Se o Google falhar, a análise HTML continua disponível quando o site permitir a leitura. Não existem links externos de PageSpeed na interface do cliente. Sites protegidos, indisponíveis ou que bloqueiam a leitura ainda podem impedir a análise; nesses casos a interface não inventa resultados.

## Cartões de leads no Trello

Em produção, configure `TRELLO_API_KEY` e `TRELLO_TOKEN` no servidor da Vercel. O token deve permitir leitura e escrita no quadro da Miura. Após alterar as variáveis, republique o projeto.

Cada cadastro cria um cartão **Lead - Nome** na lista **ENTRADA DE LEADS**, logo abaixo do cartão **Leads Para Responder**. O link clicável do WhatsApp, telefone, e-mail, objetivo, faturamento, site e origem ficam na descrição. A integração usa os IDs da lista e da capa: se a capa for arquivada ou movida para outra lista, o envio ao Trello falha sem criar cartão em outro lugar.

## Envio da ficha pelo WhatsApp

Sem integração, o formulário abre uma mensagem pronta para **+55 61 99970-4242**. O visitante precisa tocar em **enviar** no próprio WhatsApp. Se a abertura não ocorrer, há um botão explícito para enviar a ficha. O site não afirma que uma mensagem foi entregue automaticamente.

Para enviar automaticamente ao preencher, escolha UMA integração:

### Opção A — webhook de automação

Configure `LEADS_WEBHOOK_URL` com o endpoint HTTPS de uma automação sua (por exemplo, n8n/Make conectado a um provedor de WhatsApp). Se o endpoint usa token, configure `LEADS_WEBHOOK_TOKEN`.

O backend envia JSON com `event`, `id`, `createdAt`, `recipient` (5561999704242), `lead` e `message`. A automação deve enviar `message` ao número `recipient` e retornar sucesso somente quando tiver aceitado a solicitação. Nome, telefone, objetivo, faturamento e site estão em `lead`. O webhook sozinho não envia WhatsApp: o fluxo precisa estar conectado ao provedor e ativado. Configure deduplicação e proteção contra abuso na automação e no projeto Vercel.

### Opção B — WhatsApp Business Cloud API da Meta

Configure no servidor:

- `WHATSAPP_ACCESS_TOKEN`: token de acesso do negócio.
- `WHATSAPP_PHONE_NUMBER_ID`: ID do número que enviará a notificação.
- `WHATSAPP_GRAPH_VERSION`: versão ativa da Graph API usada pela sua conta, por exemplo no formato vNN.0.
- `WHATSAPP_TEMPLATE_NAME`: nome do template aprovado para notificação de leads.
- `WHATSAPP_TEMPLATE_LANGUAGE`: padrão pt_BR.

O template deve ter EXATAMENTE cinco parâmetros no corpo, nesta ordem: nome, WhatsApp do cliente, objetivo, faixa de faturamento e site. Exemplo de corpo a submeter à aprovação da Meta:

> Novo interesse nos serviços da MIURA. Cliente: {{1}}. WhatsApp: {{2}}. Objetivo: {{3}}. Faturamento médio: {{4}}. Site: {{5}}.

A conta/provedor deve estar autorizado a notificar o destinatário informado; aprovação de template, permissões, consentimento de destinatário e eventuais custos são administrados no serviço. O número destinatário continua sendo 5561999704242. Use um remetente habilitado que possa entregar a esse destinatário.

Após configurar, faça Redeploy e um teste controlado. O retorno `accepted` significa aceitação pelo provedor, não confirmação de entrega; a confirmação depende dos eventos de entrega do provedor. Se houver falha, o formulário oferece envio manual. Nunca cole tokens em conversa nem inclua tokens no frontend. Se ambos estiverem configurados, o webhook tem preferência.

## Leitura e relatórios parciais

A auditoria interpreta HTML comprimido com gzip, deflate e Brotli, mantendo a validação de IPs públicos, HTTPS e o limite de 2 MiB para dados transferidos e descomprimidos. Uma resposta de erro não é analisada como se fosse o site. Quando a página recusa a conexão, o relatório mostra a resposta HTTP e o tempo observado, quando disponíveis, com todas as notas de SEO, acessibilidade e carregamento indisponíveis. Bloqueios externos podem exigir revisão pela hospedagem do site analisado; o código não contorna proteções.

## Serviços e planos 2027

O catálogo está em `public/catalog-2027.html`, com estilos em `public/catalog-2027.css` e interação em `public/catalog-2027.js`. O build monta o catálogo na página /servicos. Os conteúdos e valores foram transcritos da apresentação de serviços e planos 2027 fornecida pela Miura. `data-source-page` identifica a página de origem das ofertas.

- Growth: performance, automação, leads, marketplaces e sites (página 6); redes sociais Essencial, Performance e Domínio (7).
- Studio: vídeos avulsos e seus nove valores (9), motion e identidade de programas (10), planos Start, Pro e Max (11).
- Eventos: oito áreas de atuação (12–13), formatos, capacidades, taxas e custos externos (14); quatro opções de consultoria (15).
- MIURA 360: composição, R$ 7.990/mês, contrato de seis meses, economia de R$ 1.280/mês e setup incluso (17). Condições gerais (19).
- Método de cinco etapas (5) e conversa gratuita de 30 minutos, diagnóstico inicial em até sete dias e proposta sob medida (18). O diagnóstico completo com plano, de R$ 3.900, é um projeto de consultoria com escopo próprio.

Os links de orçamento abrem o WhatsApp oficial com a frente ou o plano escolhido na mensagem; o visitante confirma o envio no WhatsApp. O formulário também aceita objetivos relacionados a vídeo, eventos e consultoria. A navegação por frentes funciona por clique e teclado; os planos podem ser comparados com deslize no celular. Movimentos respeitam a preferência de redução de animações e o controle de pausa do site.
