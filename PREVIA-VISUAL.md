# Demonstração isolada das telas

O servidor `npm run preview:visual` usa somente dados fictícios e escuta em localhost:8080. Os dados são persistidos em `%LOCALAPPDATA%\flowwer-demonstracao\dados.json`, inclusive após reiniciar o servidor; não há conexão com Supabase. Ele recusa requisições comuns. A aplicação só envia o cabeçalho de demonstração no modo de desenvolvimento com `?visual=1`, sem enviar o token do usuário. O cache de consulta é separado do modo real. A aplicação de produção não ativa esse modo.

Em dois terminais, execute `npm run preview:visual` e `npm run dev -- --host 127.0.0.1`. Abra `/transactions?visual=1` ou `/categories?visual=1`. No modo isolado é possível criar, listar, editar e excluir categorias e movimentações, filtrar, pesquisar, selecionar tags e cadastrar repetições com data final. A criação de recorrências gera até 241 ocorrências no arquivo local; a edição e exclusão atuam somente na ocorrência selecionada. Cores e ícones da categoria são armazenados localmente. Uma categoria vinculada não pode ser excluída ou alterada para um tipo incompatível.

Sem `?visual=1`, os serviços existentes continuam usando a API real. Os contratos da branch `homologacao` são incompatíveis com os do frontend: movimentações usam objetos camelCase, `ENTRADA`/`SAIDA`, `LocalDate` e paginação Spring, enquanto o frontend espera snake_case, `gasto`/`ganho`, timestamps e array. O filtro JWT nessa branch fornece principal Integer, enquanto o controller de movimentações declara Long. O controller de categoria ainda recebe `usuarioId` do cliente. A equipe precisa concluir autenticação/autorização e definir contratos compatíveis antes de ativar edição, exclusão, tags, recorrências, filtros completos e indicadores em produção. Os métodos GET/PUT/DELETE correspondentes estão preparados, mas não são ativados silenciosamente contra um contrato não confirmado.

Se a porta 8080 estiver ocupada, a demonstração não inicia e não substitui o processo existente. Não use os valores fictícios como dados reais. Para descartar os dados, feche o servidor e remova manualmente o arquivo indicado acima, caso deseje.

## Endpoints necessários para integração real

- `GET /categorias`, `GET /categorias/{id}`, `POST /categorias`, `PUT /categorias/{id}`, `DELETE /categorias/{id}`: nome, tipo, cor e ícone; todas as operações devem usar o usuário autenticado, sem aceitar `usuarioId` arbitrário.
- `GET /movimentacoes` com paginação e filtros por período, categoria, tag e descrição; `GET /movimentacoes/{id}`, `POST /movimentacoes`, `PUT /movimentacoes/{id}` e `DELETE /movimentacoes/{id}`. A equipe deve definir tipos de entrada/saída, datas, formato da página, unidades monetárias e campos de relacionamento.
- `GET /tags` e associação de tags nas movimentações; endpoints de recorrência que definam periodicidade, data final, atualização e exclusão de séries; `GET /dashboard` para totais confiáveis.
- Autenticação funcional e autorização por usuário em todas as operações. A branch `homologacao` ainda necessita alinhar o tipo do principal e remover a confiança no `usuarioId` enviado pelo cliente de categorias.

A demonstração gera ocorrências diretamente e limita cada criação a 241 registros. Não é um agendador em segundo plano. Alteração ou exclusão afeta apenas a ocorrência escolhida. O filtro no modo real continua limitado à página carregada até a API fornecer os filtros correspondentes.
