**Gerenciador de Trocas Periódicas**

Um app simples para acompanhar tarefas periodicas, como substituições programadas de peças e limpezas periodicas.

**O problema**

Filtro de água, filtro do ar-condicionado, filtro do aspirador, limpeza de caixa d'agua, manutenção preventiva de bomba de piscina: muita coisa em casa precisa ser trocada ou limpa de tempos em tempos, cada uma em um prazo diferente. É fácil esquecer, e anotar no calendário mistura essas tarefas com os outros compromissos.
A ideia é reunir tudo em uma tela só, mostrando o que precisa ser feito e quando.

**O que o app vai fazer**

* Cadastrar itens com a frequência de troca ou limpeza
* Ordenar as tarefas pela próxima data e destacar as atrasadas
* Marcar uma tarefa como feita e calcular a próxima data automaticamente
* Organizar e filtrar por categorias
Mais para a frente: notificações no Android, controle de estoque de refis, estatísticas e backup de dados (import e export).

**Tecnologias**

React e TypeScript, com Capacitor para gerar o app Android. Os dados ficarão no próprio aparelho.

**Como rodar**

É preciso ter o Node.js 22.12 ou mais recente.
```
npm install
npm run dev
```

**Status**

O app já possui as seguintes funcionalidades implementadas:
* Cadastro das tarefas, categorias e equipamentos
* Filtros por categoria
* Edições de tarefas, incluindo alteração de data de última execução com cálculo automático da próxima
* Botão "Feito Em"

A implementar:
* Cancelamento e adiamento de ocorrências
* Aba de historico (incluindo correções de registros historicos)
* Lembretes
* Possibilidade de escolher as cores das categorias
* Gerenciamento de equipamentos
* Melhorias Visuais

Funções extras desejadas para o futuro:
* Gerenciamento de Estoque
* Estatisticas
