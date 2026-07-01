# Histórias de Usuário — Diário Intestinal

**Projeto:** Diário Intestinal  
**Data:** 2026-06-30  
**Versão:** 1.0

---

## HU001 — Registrar Alimento

**Como** usuário do Diário Intestinal,  
**Eu quero** registrar os alimentos que ingeri em cada refeição com data, hora e foto opcional,  
**Para que** meu médico possa correlacionar a alimentação com as reações intestinais. *(RF001)*

### Critérios de Aceite

- [ ] A tela exibe campos: Data/Hora (padrão = agora), Tipo de Refeição (lista) e checkboxes de alimentos agrupados por categoria (RN008)
- [ ] O usuário pode ajustar manualmente a data e hora (RN001)
- [ ] Ao menos um alimento deve ser selecionado para habilitar o botão "Salvar" (RN002)
- [ ] O usuário pode tocar em "+ Adicionar alimento..." para abrir modal com campos Nome e Categoria e cadastrar um novo item no catálogo (RF007)
- [ ] O novo alimento é adicionado ao catálogo, selecionado automaticamente e fica disponível em registros futuros
- [ ] O usuário pode tirar foto com a câmera ou selecionar da galeria (RF006)
- [ ] A miniatura da foto é exibida após seleção
- [ ] O botão "Salvar" valida campos obrigatórios antes de persistir (RN002)
- [ ] Após salvar, o app exibe confirmação e retorna ao menu de registros
- [ ] O registro salvo aparece no Histórico agrupado pela data correta com os nomes dos alimentos selecionados

### Dados de Entrada

| Campo | Obrigatório | Exemplo |
|---|---|---|
| Data/Hora | Sim | 30/06/2026 08:30 |
| Refeição | Sim | Café da manhã |
| Alimentos selecionados | Sim (≥ 1) | Pão integral, Leite, Café |
| Foto | Não | foto_cafe.jpg |

---

## HU002 — Registrar Sensação Intestinal

**Como** usuário do Diário Intestinal,  
**Eu quero** registrar sensações intestinais com tipo, intensidade e observação,  
**Para que** o médico identifique padrões de desconforto ao longo dos 15 dias. *(RF002)*

### Critérios de Aceite

- [ ] A tela exibe campos: Data/Hora (padrão = agora), lista de checkboxes com os tipos de sensação do catálogo (RN009) e Intensidade geral (1–5 com rótulo visual)
- [ ] O usuário pode selecionar uma ou mais sensações simultaneamente
- [ ] Ao menos uma sensação deve ser selecionada para habilitar o botão "Salvar" (RN002)
- [ ] O usuário pode tocar em "+ Adicionar sensação..." para abrir modal com campo Nome e cadastrar um novo tipo no catálogo (RF008)
- [ ] O novo tipo é adicionado ao catálogo, selecionado automaticamente e fica disponível em registros futuros
- [ ] A intensidade é selecionável por botões com rótulos "Fraco" e "Muito forte"
- [ ] Observação livre é opcional
- [ ] Campos obrigatórios validados antes de salvar (RN002)
- [ ] Após salvar, o app confirma e retorna ao menu

### Dados de Entrada

| Campo | Obrigatório | Exemplo |
|---|---|---|
| Data/Hora | Sim | 30/06/2026 14:10 |
| Sensações selecionadas | Sim (≥ 1) | Cólica, Gases / flatulência |
| Intensidade | Sim | 4 |
| Observação | Não | Após o almoço |

---

## HU003 — Registrar Estado das Fezes

**Como** usuário do Diário Intestinal,  
**Eu quero** registrar o estado das fezes usando a Escala de Bristol com campos complementares e foto opcional,  
**Para que** o médico tenha informação clínica precisa para diagnóstico. *(RF003, RN003, RN004)*

### Critérios de Aceite

- [ ] A tela exibe a Escala de Bristol com os 7 tipos, cada um com descrição e ícone ilustrativo (RN003)
- [ ] Campos adicionais: Cor (lista), Presença de sangue (Sim/Não), Presença de muco (Sim/Não), Observação livre e Foto opcional
- [ ] Ao selecionar "Sangue: Sim", um alerta é exibido recomendando consulta médica (RN004)
- [ ] Foto pode ser tirada ou selecionada da galeria (RF006)
- [ ] Campos obrigatórios validados antes de salvar (RN002)
- [ ] Após salvar, o app confirma e retorna ao menu

### Dados de Entrada

| Campo | Obrigatório | Exemplo |
|---|---|---|
| Data/Hora | Sim | 30/06/2026 09:05 |
| Tipo Bristol | Sim | 3 (Salsicha com rachaduras) |
| Cor | Sim | Marrom |
| Sangue | Sim | Não |
| Muco | Sim | Não |
| Observação | Não | Normal |
| Foto | Não | foto_fezes.jpg |

---

## HU004 — Visualizar Histórico

**Como** usuário do Diário Intestinal,  
**Eu quero** visualizar todos os registros dos últimos 15 dias agrupados por data,  
**Para que** eu possa acompanhar meu progresso e corrigir registros errados. *(RF004)*

### Critérios de Aceite

- [ ] Histórico exibido em ordem decrescente por data
- [ ] Cada dia é um grupo colapsável com resumo dos registros
- [ ] Ícone diferente para cada tipo de registro (alimento, sensação, fezes)
- [ ] Ao tocar em um registro, o usuário pode editá-lo ou excluí-lo
- [ ] Fotos são exibidas como miniatura inline
- [ ] Registros do tipo fezes com sangue = Sim são destacados visualmente (ex: ícone vermelho)

---

## HU005 — Gerar e Compartilhar Relatório

**Como** usuário do Diário Intestinal,  
**Eu quero** gerar um relatório em texto dos últimos 15 dias e compartilhá-lo com meu médico,  
**Para que** o diagnóstico seja baseado em dados organizados e completos. *(RF005, RN005)*

### Critérios de Aceite

- [ ] Tela exibe o período coberto pelo relatório (últimos 15 dias com registros)
- [ ] Botão "Gerar e Compartilhar" gera arquivo `.txt` e abre o compartilhamento nativo do SO
- [ ] O arquivo contém cabeçalho com nome do app, período e data de geração (RN005)
- [ ] Os registros são organizados por dia e tipo
- [ ] As fotos **não** são incluídas no arquivo texto (apenas mencionadas como "[foto registrada]")
- [ ] O compartilhamento funciona para WhatsApp, e-mail, Google Drive etc.

### Exemplo de Saída (relatório.txt)

```
DIÁRIO INTESTINAL
Gerado em: 30/06/2026
Período: 16/06/2026 a 30/06/2026
==================================

--- 30/06/2026 ---

[ALIMENTO] 08:30 — Café da manhã
  Pão integral, manteiga, café com leite
  [foto registrada]

[FEZES] 09:05 — Bristol Tipo 3 | Cor: Marrom | Sangue: Não | Muco: Não

[SENSAÇÃO] 14:10 — Cólica | Intensidade: 4/5
  Observação: Após o almoço

--- 29/06/2026 ---
...
```
