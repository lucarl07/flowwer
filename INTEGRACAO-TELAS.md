# Integração das telas financeiras

As telas usam os serviços existentes em `app/api`, com React Query para carregamento, criação e invalidação dos dados. As respostas e erros vêm da API; não há armazenamento fictício como alternativa.

A implementação do backend em `main` ainda não disponibiliza os endpoints dessas telas. Antes de ativar a integração em produção, é necessário conciliar os contratos: os serviços atuais de frontend esperam arrays, nomes em snake_case, tipos `gasto`/`ganho` e valores em centavos, enquanto a implementação em desenvolvimento de movimentações (`dev/luiz`) utiliza página Spring, nomes camelCase e tipos `ENTRADA`/`SAIDA`. Essa branch é apenas uma referência e não integra este trabalho. O contrato definitivo e a autenticação precisam ser definidos pela equipe.

Listagem e criação chamam os serviços existentes e exibem erros quando a API não está disponível. Edição, exclusão, recorrência e tags estão desabilitadas até existir um contrato funcional e autorizado. Os filtros de mês e categoria aplicam-se apenas à página de movimentações carregada: filtros completos dependem de suporte no servidor. Totais de categoria e de saldo não são exibidos sem dados reais. Cores e ícones de categoria dependem de campos no contrato real.

A API atual usa `localStorage` para o token; a interface só inicia consultas no navegador. O login e a proteção das rotas continuam pendentes no projeto e não foram alterados.

## Verificações preexistentes

Na base `43e48e2` do frontend, a verificação de tipos aponta erros nas rotas `app/routes/goals/create.tsx` e `app/routes/goals/edit.tsx`, que renderizam `SaveGoalsPage` sem as propriedades obrigatórias. Os testes existentes de login renderizam o componente sem o contexto de React Router e falham ao montar `Link`. O script `lint` invoca `eslint`, mas o pacote não consta nas dependências instaladas. Essas áreas não foram alteradas por este trabalho.

Na auditoria, um navegador automatizado mediu as quatro telas em larguras de 320 a 1366 pixels, incluindo textos e valores extensos. Após os ajustes de largura, não houve transbordamento horizontal nos casos testados. A inspeção em dispositivos físicos continua recomendada.

## Demonstração funcional isolada

A demonstração persistente agora permite testar edição, exclusão, tags, filtros e recorrências com data final; as operações usam somente dados locais de teste. Consulte [PREVIA-VISUAL.md](PREVIA-VISUAL.md). As limitações e incompatibilidades descritas acima continuam válidas para a integração real.
