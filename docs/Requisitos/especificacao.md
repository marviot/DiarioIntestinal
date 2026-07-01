# [Novo] Diário Intestinal — Aplicativo Mobile

**Data:** 2026-06-30  
**Versão:** 1.0  
**Objetivo:** Registro diário de alimentação, sensações intestinais e condição das fezes para apoio a diagnóstico médico por 15 dias.

---

## 1. Visão Geral

Aplicativo mobile multiplataforma (iOS e Android) desenvolvido com **React Native (Expo)** para permitir que o usuário registre, durante 15 dias, informações necessárias ao diagnóstico de irritação intestinal.

### Tecnologias recomendadas

| Camada | Tecnologia |
|---|---|
| Framework | React Native com Expo SDK |
| Navegação | Expo Router (file-based routing) |
| Banco local | SQLite via `expo-sqlite` |
| Câmera/Fotos | `expo-camera` + `expo-image-picker` |
| Persistência de imagens | Sistema de arquivos local (`expo-file-system`) |
| UI Components | React Native Paper |
| Datas/Horas | `dayjs` |
| Estado | React Context + `useState` / `useReducer` |

> **Nota sobre fotos:** O uso de `expo-image-picker` é de baixa complexidade no Expo. **Fotos de alimentos e fezes devem ser implementadas** como campo opcional nos respectivos formulários.

---

## 2. Estrutura de Telas

```
/ (Tab Navigator)
├── /registro
│   ├── alimentos      → Registrar Alimento
│   ├── sensacoes      → Registrar Sensação
│   └── fezes          → Registrar Estado das Fezes
├── /historico         → Lista de registros dos últimos 15 dias
└── /relatorio         → Resumo exportável (texto simples)
```

---

## 3. Modelo de Dados (SQLite)

### Tabela `registro_alimento`

| Campo | Tipo | Descrição |
|---|---|---|
| id | INTEGER PK AUTOINCREMENT | Identificador |
| data_hora | TEXT (ISO 8601) | Data e hora da refeição |
| refeicao | TEXT | Tipo: Café da manhã / Almoço / Jantar / Lanche / Outro |
| foto_uri | TEXT NULL | Caminho local da foto (opcional) |

> Alimentos selecionados armazenados na tabela `registro_alimento_item` (ver abaixo).

### Tabela `registro_sensacao`

| Campo | Tipo | Descrição |
|---|---|---|
| id | INTEGER PK AUTOINCREMENT | Identificador |
| data_hora | TEXT (ISO 8601) | Data e hora da sensação |
| intensidade | INTEGER (1–5) | Escala de dor/desconforto |
| descricao | TEXT NULL | Observação livre |

> Tipos de sensação selecionados armazenados na tabela `registro_sensacao_tipo` (ver abaixo).

### Tabela `registro_fezes`

| Campo | Tipo | Descrição |
|---|---|---|
| id | INTEGER PK AUTOINCREMENT | Identificador |
| data_hora | TEXT (ISO 8601) | Data e hora |
| tipo_bristol | INTEGER (1–7) | Escala de Bristol (obrigatório) |
| cor | TEXT | Marrom / Amarelo / Verde / Preto / Vermelho / Outro |
| sangue | INTEGER (0 ou 1) | Presença de sangue (boolean) |
| muco | INTEGER (0 ou 1) | Presença de muco (boolean) |
| observacao | TEXT NULL | Observação livre |
| foto_uri | TEXT NULL | Caminho local da foto (opcional) |

### Tabela `catalogo_alimentos`

| Campo | Tipo | Descrição |
|---|---|---|
| id | INTEGER PK AUTOINCREMENT | Identificador |
| nome | TEXT UNIQUE | Nome do alimento |
| categoria | TEXT | Grãos e Farináceos / Proteínas / Laticínios / Frutas / Verduras e Legumes / Bebidas / Industrializados / Temperos / Outros |
| predefinido | INTEGER (0 ou 1) | 1 = item do catálogo base (não excluível pelo usuário) |
| ativo | INTEGER (0 ou 1) | Permite ocultar sem excluir; padrão = 1 |

### Tabela `catalogo_sensacoes`

| Campo | Tipo | Descrição |
|---|---|---|
| id | INTEGER PK AUTOINCREMENT | Identificador |
| nome | TEXT UNIQUE | Nome da sensação |
| predefinido | INTEGER (0 ou 1) | 1 = item do catálogo base (não excluível pelo usuário) |
| ativo | INTEGER (0 ou 1) | Permite ocultar sem excluir; padrão = 1 |

### Tabela `registro_alimento_item` *(junção)*

| Campo | Tipo | Descrição |
|---|---|---|
| registro_id | INTEGER FK | Referência a `registro_alimento.id` |
| alimento_id | INTEGER FK | Referência a `catalogo_alimentos.id` |

> Chave primária composta: (`registro_id`, `alimento_id`).

### Tabela `registro_sensacao_tipo` *(junção)*

| Campo | Tipo | Descrição |
|---|---|---|
| registro_id | INTEGER FK | Referência a `registro_sensacao.id` |
| sensacao_id | INTEGER FK | Referência a `catalogo_sensacoes.id` |

> Chave primária composta: (`registro_id`, `sensacao_id`).

---

## 4. Requisitos Funcionais

**RF001 — Registrar Alimento**  
O usuário deve poder registrar os alimentos ingeridos informando: data/hora (padrão = agora), tipo de refeição, alimentos selecionados por checkboxes a partir de lista pré-definida organizada por categoria (RN008) e foto opcional. O usuário pode adicionar um novo alimento à lista diretamente da tela de registro (RF007).

**RF002 — Registrar Sensação Intestinal**  
O usuário deve poder registrar sensações informando: data/hora (padrão = agora), uma ou mais sensações selecionadas por checkboxes a partir de lista pré-definida (RN009), intensidade geral de 1 a 5 e observação livre. O usuário pode adicionar uma nova sensação à lista diretamente da tela de registro (RF008).

**RF003 — Registrar Estado das Fezes**  
O usuário deve poder registrar o estado das fezes informando: data/hora (padrão = agora), tipo na Escala de Bristol (com ilustração visual), cor, presença de sangue, presença de muco, observação livre e foto opcional.

**RF004 — Histórico**  
O app deve exibir uma lista cronológica (decrescente) dos últimos 15 dias, agrupada por data, mostrando os três tipos de registros. Cada item deve ser editável e excluível.

**RF005 — Relatório Exportável**  
O usuário deve poder gerar um resumo em texto simples (`.txt`) dos últimos 15 dias para enviar ao médico via WhatsApp / e-mail usando o compartilhamento nativo do sistema operacional.

**RF006 — Fotos**  
Ao registrar alimento ou fezes, o usuário pode opcionalmente tirar uma foto com a câmera ou selecionar da galeria. A foto é armazenada localmente e exibida em miniatura no formulário e no histórico.

**RF007 — Adicionar Novo Alimento ao Catálogo**  
Na tela de registro de alimento, o usuário pode tocar em "+ Adicionar alimento..." para abrir um modal e cadastrar um novo item no catálogo, informando nome e categoria. O item é adicionado, selecionado automaticamente e fica disponível em todos os registros futuros.

**RF008 — Adicionar Nova Sensação ao Catálogo**  
Na tela de registro de sensação, o usuário pode tocar em "+ Adicionar sensação..." para abrir um modal e cadastrar um novo tipo de sensação. O item é adicionado, selecionado automaticamente e fica disponível em todos os registros futuros.

---

## 5. Regras de Negócio

**RN001** — A data/hora padrão de qualquer registro é o momento atual, mas o usuário pode alterar para registros retroativos do mesmo dia.

**RN002** — Todos os campos obrigatórios devem ser validados antes de salvar. Para o registro de alimento, ao menos um alimento deve estar selecionado. Para o registro de sensação, ao menos uma sensação deve estar selecionada e a intensidade deve ser informada.

**RN003** — A Escala de Bristol deve ser exibida com descrição textual e ícone representativo para cada tipo (1 a 7), garantindo uso correto mesmo sem conhecimento médico prévio.

**RN004** — O campo `sangue` deve exibir um alerta visual ("Atenção: presença de sangue — consulte um médico") quando marcado como "Sim".

**RN005** — O relatório exportado deve conter cabeçalho com período, nome do app e data de geração, seguido dos registros agrupados por dia.

**RN006** — Fotos são armazenadas apenas localmente no dispositivo (sem envio para servidores externos), no diretório de documentos do app.

**RN007** — O app não requer cadastro ou login; todos os dados são locais.

**RN008** — O catálogo de alimentos é pré-populado na instalação com a lista básica abaixo, organizada por categoria. Itens predefinidos (`predefinido = 1`) não podem ser excluídos pelo usuário.

| Categoria | Alimentos |
|---|---|
| Grãos e Farináceos | Arroz branco, Arroz integral, Macarrão, Pão branco, Pão integral, Aveia |
| Proteínas | Frango, Carne bovina, Peixe, Ovo, Feijão, Lentilha |
| Laticínios | Leite, Queijo, Iogurte |
| Frutas | Banana, Maçã, Mamão, Laranja |
| Verduras e Legumes | Alface / folhas, Tomate, Cenoura, Brócolis, Batata / mandioca |
| Bebidas | Café, Chá, Suco natural, Refrigerante, Álcool |
| Industrializados | Embutidos, Fritura, Fast-food, Doces / açúcar |
| Temperos | Alho, Cebola, Pimenta |

**RN009** — O catálogo de sensações é pré-populado na instalação com a lista básica abaixo. Itens predefinidos não podem ser excluídos pelo usuário. Itens adicionados pelo usuário (`predefinido = 0`) podem ser desativados.

| # | Sensação |
|---|---|
| 1 | Cólica |
| 2 | Distensão abdominal |
| 3 | Gases / flatulência |
| 4 | Azia / queimação |
| 5 | Náusea |
| 6 | Diarreia |
| 7 | Constipação / prisão de ventre |
| 8 | Dor abdominal difusa |
| 9 | Urgência para evacuar |
| 10 | Borborismos (barriga roncando) |
| 11 | Refluxo |
| 12 | Sensação de evacuação incompleta |

---

## 6. Tela: Registrar Alimento

```
┌──────────────────────────────────────┐
│  ← Registrar Alimento                │
├──────────────────────────────────────┤
│  Data/Hora: [30/06/2026 08:30]     ▼ │
│  Refeição:  [Café da manhã       ▼]  │
├──────────────────────────────────────┤
│  Alimentos ingeridos:                │
│  ─── Grãos e Farináceos ───         │
│  ☑ Pão integral  ☐ Pão branco       │
│  ☐ Arroz branco  ☐ Aveia            │
│  ─── Proteínas ────────────         │
│  ☐ Frango  ☐ Ovo  ☐ Feijão         │
│  ─── Laticínios ───────────         │
│  ☑ Leite   ☐ Queijo  ☐ Iogurte     │
│  ─── Frutas ───────────────         │
│  ☐ Banana  ☐ Maçã  ☐ Mamão         │
│  ─── Bebidas ──────────────         │
│  ☑ Café    ☐ Suco natural           │
│  ... (scroll)                        │
│                                      │
│  [+ Adicionar alimento...]           │
├──────────────────────────────────────┤
│  Foto (opcional):                    │
│  [📷 Câmera]  [🖼 Galeria]           │
│  [miniatura se selecionada]          │
│                                      │
│          [  SALVAR  ]               │
└──────────────────────────────────────┘

Modal "Novo Alimento" (ao tocar em "+ Adicionar alimento..."):
┌──────────────────────────────┐
│  Novo Alimento               │
├──────────────────────────────┤
│  Nome: [__________________]  │
│  Categoria: [Outros       ▼] │
│                              │
│  [Cancelar]    [Adicionar]   │
└──────────────────────────────┘
```

---

## 7. Tela: Registrar Sensação

```
┌──────────────────────────────────────┐
│  ← Registrar Sensação                │
├──────────────────────────────────────┤
│  Data/Hora: [30/06/2026 14:10]     ▼ │
├──────────────────────────────────────┤
│  Sensações (selecione todas que      │
│  se aplicam):                        │
│  ☑ Cólica                            │
│  ☐ Distensão abdominal               │
│  ☐ Gases / flatulência               │
│  ☐ Azia / queimação                  │
│  ☐ Náusea                            │
│  ☐ Diarreia                          │
│  ☐ Constipação / prisão de ventre    │
│  ☐ Dor abdominal difusa              │
│  ☐ Urgência para evacuar             │
│  ☐ Borborismos (barriga roncando)    │
│  ☐ Refluxo                           │
│  ☐ Sensação de evacuação incompleta  │
│  ... (scroll)                        │
│                                      │
│  [+ Adicionar sensação...]           │
├──────────────────────────────────────┤
│  Intensidade geral (1–5):            │
│  ○1  ○2  ○3  ●4  ○5                  │
│  Fraco            Muito forte        │
│  Observação:                         │
│  [__________________________________]│
│                                      │
│          [  SALVAR  ]               │
└──────────────────────────────────────┘

Modal "Nova Sensação" (ao tocar em "+ Adicionar sensação..."):
┌──────────────────────────────┐
│  Nova Sensação               │
├──────────────────────────────┤
│  Nome: [__________________]  │
│                              │
│  [Cancelar]    [Adicionar]   │
└──────────────────────────────┘
```

---

## 8. Tela: Registrar Estado das Fezes

```
┌────────────────────────────────┐
│  ← Estado das Fezes            │
├────────────────────────────────┤
│  Data/Hora: [30/06/2026 09:05]▼│
│  Escala de Bristol:            │
│  ┌───────────────────────┐     │
│  │ Tipo 1 — Caroços duros│     │
│  │ Tipo 2 — Salsicha dura│     │
│  │ ● Tipo 3 — Salsicha c/│     │
│  │   rachaduras (normal) │     │
│  │ Tipo 4 — Salsicha lisa│     │
│  │ ...                   │     │
│  └───────────────────────┘     │
│  Cor:    [Marrom           ▼]  │
│  Sangue: ○ Sim  ● Não          │
│  Muco:   ○ Sim  ● Não          │
│  Observação: [______________]  │
│  Foto (opcional):              │
│  [📷 Câmera] [🖼 Galeria]      │
│                                │
│       [  SALVAR  ]             │
└────────────────────────────────┘
```

---

## 9. Tela: Histórico

```
┌────────────────────────────┐
│  Histórico                 │
├────────────────────────────┤
│  ▼ Segunda, 30/06/2026     │
│  🍽 08:30 Café da manhã    │
│     Pão integral, café...  │
│  💊 09:05 Fezes — Tipo 3   │
│  😣 14:10 Cólica — Int. 4  │
│  ▼ Domingo, 29/06/2026     │
│  ...                       │
└────────────────────────────┘
```

---

## 10. Tela: Relatório

```
┌─────────────────────────────┐
│  Relatório 15 dias           │
├─────────────────────────────┤
│  Período: 16/06 a 30/06/2026 │
│                               │
│  [  GERAR E COMPARTILHAR  ]  │
└─────────────────────────────┘
```

---

## 11. Estrutura de Arquivos do Projeto

```
diario-intestinal/
├── app/
│   ├── _layout.tsx              ← Tab Navigator root
│   ├── (tabs)/
│   │   ├── _layout.tsx          ← Tabs: Registrar | Histórico | Relatório
│   │   ├── registro/
│   │   │   ├── _layout.tsx      ← Stack Navigator interno
│   │   │   ├── index.tsx        ← Menu das 3 opções de registro
│   │   │   ├── alimentos.tsx    ← Tela RF001
│   │   │   ├── sensacoes.tsx    ← Tela RF002
│   │   │   └── fezes.tsx        ← Tela RF003
│   │   ├── historico.tsx        ← Tela RF004
│   │   └── relatorio.tsx        ← Tela RF005
├── components/
│   ├── BristolScaleSelector.tsx ← Componente Escala de Bristol
│   ├── IntensitySelector.tsx    ← Componente seleção 1–5
│   ├── PhotoPicker.tsx          ← Componente câmera/galeria
│   ├── DateTimePicker.tsx       ← Componente data/hora
│   ├── CheckboxList.tsx         ← Lista de checkboxes agrupada por categoria (SectionList)
│   └── AddItemModal.tsx         ← Modal para adicionar novo alimento ou sensação ao catálogo
├── database/
│   ├── db.ts                    ← Inicialização SQLite, criação de tabelas e seed do catálogo
│   ├── catalogoRepository.ts    ← CRUD catalogo_alimentos e catalogo_sensacoes
│   ├── alimentoRepository.ts    ← CRUD registro_alimento + registro_alimento_item
│   ├── sensacaoRepository.ts    ← CRUD registro_sensacao + registro_sensacao_tipo
│   └── fezesRepository.ts       ← CRUD registro_fezes
├── hooks/
│   └── useDatabase.ts           ← Hook para acesso ao banco
├── utils/
│   └── relatorio.ts             ← Geração do texto do relatório
├── assets/
│   └── bristol/                 ← Imagens ilustrativas tipos 1–7
├── app.json
└── package.json
```

---

## 12. Dependências (package.json — principais)

```json
{
  "dependencies": {
    "expo": "~51.x",
    "expo-router": "~3.x",
    "expo-sqlite": "~14.x",
    "expo-camera": "~15.x",
    "expo-image-picker": "~15.x",
    "expo-file-system": "~17.x",
    "expo-sharing": "~12.x",
    "react-native-paper": "^5.x",
    "dayjs": "^1.11.x",
    "@expo/vector-icons": "^14.x"
  }
}
```

---

## 13. Instruções para Inicialização

```bash
npx create-expo-app diario-intestinal --template blank-typescript
cd diario-intestinal
npx expo install expo-router expo-sqlite expo-camera expo-image-picker expo-file-system expo-sharing react-native-paper dayjs @expo/vector-icons
```

---

## 14. Observações para o Desenvolvedor

1. **Escala de Bristol:** Incluir imagens ilustrativas (assets/bristol/tipo1.png … tipo7.png) com descrições. Imagens podem ser simples ícones vetoriais SVG ou imagens PNG livres de direitos.
2. **Alerta de sangue (RN004):** Usar `Alert.alert()` nativo ou modal do React Native Paper ao salvar registro de fezes com `sangue = true`.
3. **Fotos:** Solicitar permissão de câmera e galeria na primeira utilização (`expo-camera` e `expo-image-picker` já gerenciam isso). Salvar cópia no `FileSystem.documentDirectory`.
4. **Relatório:** Usar `expo-sharing` com `shareAsync()` passando um arquivo `.txt` gerado por `FileSystem.writeAsStringAsync()`.
5. **Sem backend:** Toda a lógica é local. Não implementar autenticação, API ou sincronização.
6. **Compatibilidade:** Testar em Android (prioridade) e iOS. Usar `Platform.OS` apenas se necessário para ajustes de UI.
7. **Seed do catálogo:** Na inicialização do banco (`db.ts`), verificar se `catalogo_alimentos` e `catalogo_sensacoes` estão vazios e inserir os itens predefinidos (RN008, RN009) com `INSERT OR IGNORE`. Usar `predefinido = 1` para identificar itens do catálogo base.
8. **CheckboxList:** Usar `SectionList` do React Native para renderizar alimentos agrupados por categoria com cabeçalhos de seção. Para sensações (lista única), usar `FlatList`. Gerenciar itens selecionados com `Set<number>` de IDs no estado local da tela.
9. **AddItemModal:** Modal do React Native Paper com campo de texto (nome) e, para alimentos, Picker de categoria. Ao confirmar, inserir via `catalogoRepository` e atualizar o estado local adicionando o novo ID ao conjunto de selecionados.
