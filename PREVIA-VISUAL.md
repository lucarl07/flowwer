# Pré-visualização das referências

A pré-visualização é opcional e isolada: o servidor `npm run preview:visual` escuta apenas em localhost:8080, mantém dados fictícios na memória e não acessa o banco real. Os dados são descartados ao encerrá-lo. Ele recusa requisições comuns; somente URLs de desenvolvimento com `?visual=1` ativam o cabeçalho de pré-visualização. Nesse modo o token salvo no navegador não é enviado. A aplicação de produção não ativa o modo visual.

Em dois terminais, execute `npm run preview:visual` e `npm run dev -- --host 127.0.0.1`. Abra `/transactions?visual=1`, `/transactions/create?visual=1`, `/categories?visual=1` ou `/categories/create?visual=1`. A pré-visualização inclui dados, etiquetas e indicadores ilustrativos das imagens; alterações simuladas permanecem apenas em memória. Não use os resultados como dados financeiros reais. Se a porta 8080 estiver ocupada, o servidor de pré-visualização não inicia nem substitui o processo existente.

Sem `?visual=1`, o frontend mantém os serviços reais existentes. Edição, exclusão, recorrência e tags dependem de endpoints ainda não integrados; seus controles permanecem indisponíveis. As comparações visuais não comprovam integração com o backend ou autorização.
