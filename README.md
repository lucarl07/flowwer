<img width="1366" height="436" alt="image" src="https://github.com/user-attachments/assets/73826f6c-61de-40ae-b4f9-a1551ea48fed" />

# **1. Introdução**

A proposta é desenvolver um site de organização financeira pessoal que permita aos usuários controlar suas receitas, despesas, contas e metas financeiras em um único lugar. O sistema deve apresentar as informações de maneira clara e intuitiva, ajudando o usuário a entender sua situação financeira e a planejar melhor o uso do dinheiro.

## 2.Objetivo do Sistema

Criar uma plataforma web para que os usuários possam registrar movimentações financeiras, acompanhar seus gastos, organizar seus orçamentos mensais e estabelecer metas de economia.

# **3. Público-alvo**

- Pessoas que desejam organizar suas finanças pessoais.
- Estudantes que precisam administrar uma renda limitada.
- Pessoas que desejam economizar para alcançar objetivos específicos.

# **4. Requisitos Funcionais (RF)**

| ID | Requisito | Descrição |
| --- | --- | --- |
| RF01 | Cadastro de usuários | Permitir que novos usuários criem uma conta informando nome, e-mail e senha |
| RF02 | Registro de receitas e despesas | Permitir cadastrar entradas e saídas de dinheiro, informando valor, data, categoria e descrição |
| RF03 | Categorias de gastos | Permitir classificar despesas em categorias como alimentação, transporte, moradia, lazer, educação e saúde |
| RF04 | Dashboard | Apresentar despesas, distribuição de gastos por categoria |
| RF05 | Metas financeiras | Permitir criar objetivos financeiros, definindo valor desejado, prazo e acompanhamento do progresso |
| RF06 | Edição e exclusão de registros | Permitir consultar, editar e excluir receitas, despesas, categorias e metas cadastradas |

# **5. Requisitos Não Funcionais (RNF)**

| Código | Classificação | Requisito |
| --- | --- | --- |
| RNF01 | Segurança | Apenas usuários autenticados podem acessar as matérias e tarefas; |
| RNF02 | Desempenho | A criação/edição de matérias e tarefas devem demorar no máximo 1 segundo; |
| RNF03 | Disponibilidade | O sistema deve estar disponível a maior parte do tempo; |
| RNF04 | Escalabilidade | O sistema deve suportar o aumento no número de matérias e tarefas, além do número de usuários; |
| RNF05 | Manutenibilidade | O sistema deve permirtir alterações sem mudanças em todas as partes; |
| RNF06 | Usabilidade | O usuário deve conseguir, facilmente, criar, editar e excluir matérias e tarefas em poucos passos. |

# 5. Instruções para execução

# **6. Tecnologias**

**Frameworks:**

- Web: React Router
- Back-End: Spring Boot

**Controladores de versão**: Git e Github

**APIs:** (apenas a nossa)

**Ferramentas de design**: Canva

**Ferramentas de estilização**: Tailwind CSS

# **7. Participação e Contribuintes:**
| Integrante / Setor | Lígia Andreza - @ligiandrz | Bernardo James - @salsapunk | João Pedro da Silva - @jpedrooss | Luiz Carlos - @lucarl07 | Maria Eduarda - @madubr |
|---|---|---|---|---|---|
| **Web** | • UI/UX design;<br>• Páginas:<br>◦ Home (Landing Page)<br>◦ Login<br>◦ Cadastro <br>◦ Documentação geral<br>| Páginas:<br>• Início (Dashboard)<br>• Metas | Chamadas de API | • Config. do router<br>• Testes automatizados<br>• Suporte geral | Páginas:<br>• Categorias<br>• Movimentações |
| **Mobile** | • Relatório final<br>• (+ mesmo da web) | • Diagrama UML<br>• (+ mesmo da web) | • (mesmo da web) | • (mesmo da web)<br>• (- testes) | • (mesmo da web) |
| **Back-end** | • Metas  • AporteMetas | • Swagger (Docs.) • Usuários • Recorrências|• Categorias • Tags| Movimentações| Banco de dados |
