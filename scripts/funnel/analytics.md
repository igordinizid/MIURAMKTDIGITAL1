# Como acompanhar o funil da Miura

No [Web Analytics do projeto](https://vercel.com/miura-mkt-digital/miura-diagnostico-10-10/analytics), selecione **Production**, o domínio oficial, o período e **Pages**. O projeto está com Web Analytics ativado; as visitas começam depois que esta versão entra em produção. A área de eventos personalizados do plano atual exige upgrade; ele não é necessário para comparar visitas às páginas.

| Página em Pages | Interpretação |
| --- | --- |
| `/`, `/quem-somos` | Entrada e apresentação da agência |
| `/servicos`, `/resultados`, `/metodo`, `/avaliacoes` | Interesse em cada conteúdo |
| `/diagnostico`, `/contato` | Visitas à ferramenta e à ficha; não são conclusões |
| `/cadastro-recebido` | Confirmações depois que a API aceita o cadastro; link direto e recarga não contam |
| `/miura-minis` | Interesse na vitrine |
| `/miura-minis/shopee`, `/miura-minis/mercado-livre`, `/miura-minis/tiktok-shop` | Acessos à saída para cada loja; não são compras |

Exceto na confirmação do cadastro, uma visualização pode vir de recarga ou link direto. Um visitante pode abrir mais de uma loja, acessar as etapas fora de ordem ou bloquear a medição. Esses totais ajudam a comparar o interesse no mesmo período, mas não identificam a trajetória individual nem substituem a quantidade de fichas recebidas no Trello. Confira compras nos respectivos marketplaces.

## Eventos opcionais e consentimento

Para detalhar cliques no GA4, configure na Vercel o ID público do fluxo da Web (`GA_MEASUREMENT_ID` ou `NEXT_PUBLIC_GA_MEASUREMENT_ID`, formato `G-…`) em **Settings → Environment Variables → Production** e refaça o deploy. Não coloque senhas nem tokens nesses campos. Sem ID válido não há tag do Google. Com o ID, aparece um controle no rodapé para permitir ou desativar as métricas opcionais: a tag só é carregada depois de o visitante permitir. A opção fica salva no navegador; desativar impede novos envios nesse site, sem apagar o histórico já contabilizado no Google.

No GA4, confira **Relatórios → Tempo real**. Para relatórios por origem/destino de clique, cadastre `pagina`, `destino` e `area` como dimensões personalizadas de evento. Se quiser acompanhar fichas aceitas como resultado principal, marque `generate_lead` como evento principal. A implantação envia somente rótulos predefinidos, sem nome, telefone, e-mail, valores do formulário, URL diagnosticada, consultas, hash ou texto do WhatsApp. A tag do Google roda em um documento vazio e recebe os nomes públicos das páginas. Não é necessário ativar a medição otimizada de cliques ou formulários no GA4.

| Evento | Quando é registrado |
| --- | --- |
| `navegacao` | Clique em link para outra página conhecida; `pagina`, `destino` e `area` distinguem a origem, destino e posição do link. |
| `clique_loja` | Escolha da Shopee, Mercado Livre ou TikTok Shop na vitrine. O redirecionamento seguinte não conta outro clique. |
| `cta_whatsapp`, `cta_email` | Clique no contato oficial. Não comprova envio da mensagem. |
| `avaliacao_google` | Clique para ler ou escrever avaliação, diferenciados em `destino`. |
| `diagnostico_iniciado`, `diagnostico_concluido` | A ferramenta inicia a análise ou obtém resultado bem-sucedido. |
| `generate_lead` | A API confirma o cadastro; não é disparado por falha, tentativa ou simples visita à confirmação. |

Se o plano da Vercel passar a incluir **Custom Events**, adicione `MIURA_VERCEL_EVENTS=on` ao ambiente Production e refaça o deploy para enviar esses mesmos eventos nativos, sem depender do GA4. Não habilite essa variável no plano sem suporte.

## Validação e limites

Para conferir **a contagem real**, abra o domínio publicado em um navegador comum, visite duas páginas e confira **Pages** na Vercel; para GA4, autorize primeiro no rodapé. Localhost, preview e páginas não reconhecidas ficam fora da medição. Com Global Privacy Control ou Do Not Track habilitados, nenhum dos dois sistemas é iniciado. Algumas extensões, bloqueadores ou navegadores também impedem a coleta. O SDK nativo pode ignorar robôs e navegadores automatizados. Não envie fichas reais só para testar as métricas. As alterações não criam dados retroativos.

Caso migre para outro projeto, ative em **Project → Analytics / Web Analytics → Enable**, faça outro deploy e confira o período. Referências: [instalação do Web Analytics](https://vercel.com/docs/analytics/quickstart), [eventos e disponibilidade por plano](https://vercel.com/docs/analytics/custom-events), [visualizações de página do GA4](https://developers.google.com/analytics/devguides/collection/ga4/views?client_type=gtag) e [Relatório em tempo real](https://support.google.com/analytics/answer/9216061?hl=pt-BR).
