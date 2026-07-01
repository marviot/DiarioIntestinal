# language: pt

Funcionalidade: Registrar Alimento
  Como um usuário do Diário Intestinal
  Eu quero registrar os alimentos ingeridos em cada refeição
  Para correlacionar alimentação com reações intestinais (RF001)

Contexto:
  Dado que o banco de dados local está inicializado
  E que a tela "Registrar Alimento" está aberta

Cenário: Registro de alimento com sucesso
  Dado que o campo Data/Hora exibe o momento atual
  E que o campo Refeição está preenchido com "Café da manhã"
  E que os seguintes alimentos estão marcados no checklist
    | Alimento     |
    | Pão integral |
    | Leite        |
    | Café         |
  Quando o usuário toca em "Salvar"
  Então o registro deve ser salvo no banco local com os alimentos selecionados
  E o app deve exibir mensagem de confirmação
  E o registro deve aparecer no Histórico agrupado pela data atual

Cenário: Registro de alimento com foto
  Dado que o campo Refeição está preenchido com "Almoço"
  E que os seguintes alimentos estão marcados no checklist
    | Alimento     |
    | Arroz branco |
    | Feijão       |
    | Frango       |
  E que o usuário tirou uma foto com a câmera
  Quando o usuário toca em "Salvar"
  Então o registro deve ser salvo com o caminho local da foto
  E a miniatura da foto deve aparecer no Histórico

Cenário: Tentativa de salvar sem selecionar alimento # RN002
  Dado que o campo Refeição está preenchido com "Jantar"
  E que nenhum alimento está marcado no checklist
  Quando o usuário toca em "Salvar"
  Então o app deve exibir erro "Selecione ao menos um alimento"
  E o registro não deve ser salvo

Cenário: Ajuste manual da data/hora
  Dado que o usuário altera a Data/Hora para "29/06/2026 20:00"
  E que o campo Refeição está preenchido com "Jantar"
  E que os seguintes alimentos estão marcados no checklist
    | Alimento  |
    | Macarrão  |
  Quando o usuário toca em "Salvar"
  Então o registro deve ser salvo com a data/hora "29/06/2026 20:00" (RN001)
  E deve aparecer no Histórico agrupado em "29/06/2026"

Cenário: Adicionar novo alimento ao catálogo e registrar # RF007
  Dado que o campo Refeição está preenchido com "Lanche"
  E que o usuário toca em "+ Adicionar alimento..."
  E que o modal "Novo Alimento" está exibido
  E que o campo Nome está preenchido com "Tapioca"
  E que a Categoria selecionada é "Grãos e Farináceos"
  Quando o usuário toca em "Adicionar"
  Então o item "Tapioca" deve ser adicionado ao catálogo e marcado automaticamente
  E ao tocar em "Salvar" o registro deve ser salvo com o alimento "Tapioca"

---

Funcionalidade: Registrar Sensação Intestinal
  Como um usuário do Diário Intestinal
  Eu quero registrar sensações intestinais com tipo e intensidade
  Para identificar padrões de desconforto (RF002)

Contexto:
  Dado que o banco de dados local está inicializado
  E que a tela "Registrar Sensação" está aberta

Cenário: Registro de sensação com sucesso
  Dado que o campo Data/Hora exibe o momento atual
  E que as seguintes sensações estão marcadas no checklist
    | Sensacao            |
    | Cólica              |
    | Gases / flatulência |
  E que a Intensidade está selecionada como "4"
  Quando o usuário toca em "Salvar"
  Então o registro deve ser salvo no banco local com as sensações selecionadas
  E o app deve exibir mensagem de confirmação

Cenário: Adicionar nova sensação ao catálogo e registrar # RF008
  Dado que o usuário toca em "+ Adicionar sensação..."
  E que o modal "Nova Sensação" está exibido
  E que o campo Nome está preenchido com "Ardência"
  E que a Intensidade está selecionada como "2"
  Quando o usuário toca em "Adicionar"
  Então o item "Ardência" deve ser adicionado ao catálogo e marcado automaticamente
  E ao tocar em "Salvar" o registro deve ser salvo com a sensação "Ardência"

Cenário: Tentativa de salvar sem selecionar sensação # RN002
  Dado que nenhuma sensação está marcada no checklist
  E que a Intensidade está selecionada como "3"
  Quando o usuário toca em "Salvar"
  Então o app deve exibir erro "Selecione ao menos uma sensação"
  E o registro não deve ser salvo

Cenário: Tentativa de salvar sem selecionar intensidade # RN002
  Dado que as seguintes sensações estão marcadas no checklist
    | Sensacao            |
    | Gases / flatulência |
  E que a Intensidade não foi selecionada
  Quando o usuário toca em "Salvar"
  Então o app deve exibir erro "Informe a intensidade da sensação"
  E o registro não deve ser salvo

---

Funcionalidade: Registrar Estado das Fezes
  Como um usuário do Diário Intestinal
  Eu quero registrar o estado das fezes usando a Escala de Bristol
  Para fornecer informação clínica precisa ao médico (RF003, RN003, RN004)

Contexto:
  Dado que o banco de dados local está inicializado
  E que a tela "Registrar Estado das Fezes" está aberta

Cenário: Registro de fezes com sucesso
  Dado que o campo Data/Hora exibe o momento atual
  E que o Tipo Bristol selecionado é "3"
  E que a Cor selecionada é "Marrom"
  E que Sangue está selecionado como "Não"
  E que Muco está selecionado como "Não"
  Quando o usuário toca em "Salvar"
  Então o registro deve ser salvo no banco local
  E o app deve exibir mensagem de confirmação

Cenário: Alerta ao registrar presença de sangue # RN004
  Dado que o Tipo Bristol selecionado é "1"
  E que a Cor selecionada é "Vermelho"
  E que Sangue está selecionado como "Sim"
  Quando o usuário seleciona "Sangue: Sim"
  Então o app deve exibir alerta "Atenção: presença de sangue detectada — consulte um médico"
  Quando o usuário confirma o alerta e toca em "Salvar"
  Então o registro deve ser salvo com sangue = true

Cenário: Tentativa de salvar sem selecionar tipo Bristol
  Dado que nenhum tipo da Escala de Bristol foi selecionado
  E que a Cor selecionada é "Marrom"
  Quando o usuário toca em "Salvar"
  Então o app deve exibir erro "Selecione o tipo na Escala de Bristol"
  E o registro não deve ser salvo

Cenário: Registro de fezes com foto
  Dado que o Tipo Bristol selecionado é "4"
  E que a Cor selecionada é "Marrom"
  E que Sangue está selecionado como "Não"
  E que Muco está selecionado como "Sim"
  E que o usuário selecionou uma foto da galeria
  Quando o usuário toca em "Salvar"
  Então o registro deve ser salvo com o caminho local da foto
  E a miniatura deve aparecer no Histórico

---

Funcionalidade: Visualizar Histórico
  Como um usuário do Diário Intestinal
  Eu quero visualizar todos os registros agrupados por data
  Para acompanhar e corrigir meu diário (RF004)

Contexto:
  Dado que o banco de dados local contém registros dos últimos 15 dias

Cenário: Exibição do histórico com registros
  Quando o usuário acessa a aba "Histórico"
  Então os registros devem ser exibidos em ordem decrescente por data
  E agrupados por dia com cabeçalho de data
  E cada registro deve exibir ícone do tipo, hora e resumo

Cenário: Edição de registro existente
  Dado que existe um registro de alimento em "30/06/2026 08:30"
  Quando o usuário toca no registro e seleciona "Editar"
  Então a tela de registro deve abrir com os dados preenchidos
  E após salvar o registro deve ser atualizado no histórico

Cenário: Exclusão de registro
  Dado que existe um registro de sensação em "30/06/2026 14:10"
  Quando o usuário toca no registro e seleciona "Excluir"
  E confirma a exclusão no diálogo de confirmação
  Então o registro deve ser removido do banco local
  E não deve mais aparecer no histórico

Cenário: Histórico vazio
  Dado que o banco de dados não contém registros
  Quando o usuário acessa a aba "Histórico"
  Então o app deve exibir mensagem "Nenhum registro encontrado. Comece registrando seus alimentos!"

---

Funcionalidade: Gerar Relatório
  Como um usuário do Diário Intestinal
  Eu quero gerar um relatório dos últimos 15 dias e compartilhá-lo
  Para enviar ao meu médico (RF005, RN005)

Contexto:
  Dado que o banco de dados contém registros nos últimos 15 dias

Cenário: Geração e compartilhamento do relatório
  Quando o usuário acessa a aba "Relatório" e toca em "Gerar e Compartilhar"
  Então o app deve gerar um arquivo texto com cabeçalho, período e registros agrupados por dia
  E abrir o compartilhamento nativo do sistema operacional

Cenário: Relatório sem registros
  Dado que o banco de dados não contém registros
  Quando o usuário toca em "Gerar e Compartilhar"
  Então o app deve exibir mensagem "Não há registros para gerar relatório"
