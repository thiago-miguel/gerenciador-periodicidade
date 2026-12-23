**Gerenciador de Trocas Periódicas**

Um app simples para acompanhar trocas e limpezas que se repetem em casa.

**O problema**

Filtro de água, filtro do ar-condicionado, filtro do aspirador: muita coisa em casa precisa ser trocada ou limpa de tempos em tempos, cada uma em um prazo diferente. É fácil esquecer, e anotar no calendário mistura essas tarefas com os outros compromissos.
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

Em desenvolvimento. Por enquanto há apenas a estrutura inicial do projeto.
