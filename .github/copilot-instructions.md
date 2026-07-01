# Copilot Instructions — Diário Intestinal

## Especificação do Projeto

A especificação completa do projeto está em [`docs/Requisitos/especificacao.md`](docs/Requisitos/especificacao.md).  
Histórias de usuário em [`docs/Requisitos/historias-usuario.md`](docs/Requisitos/historias-usuario.md).  
Cenários BDD em [`docs/Funcionalidades/diario_intestinal.feature`](Funcionalidades/diario_intestinal.feature).

---

## Stack Tecnológica

| Camada | Tecnologia |
|---|---|
| Linguagem | TypeScript |
| Framework mobile | React Native com **Expo SDK ~51** |
| Navegação | **Expo Router** ~3 (file-based routing) |
| Banco local | **expo-sqlite** ~14 (SQLite, sem backend) |
| Câmera / Galeria | `expo-camera` ~15 + `expo-image-picker` ~15 |
| Sistema de arquivos | `expo-file-system` ~17 |
| Compartilhamento | `expo-sharing` ~12 |
| Componentes UI | **React Native Paper** ^5 |
| Datas / Horas | **dayjs** ^1.11 |
| Ícones | `@expo/vector-icons` ^14 |
| Gerenciamento de estado | React Context + `useState` / `useReducer` |

> **Sem backend.** Toda a lógica é local. Não implementar autenticação, API REST, GraphQL ou sincronização remota.

---

## Padrões de Arquitetura

### Estrutura de pastas

```
app/                         ← Expo Router (file-based routing)
  _layout.tsx                ← Tab Navigator raiz
  (tabs)/
    registro/
      index.tsx              ← Menu de registro
      alimentos.tsx          ← RF001
      sensacoes.tsx          ← RF002
      fezes.tsx              ← RF003
    historico.tsx            ← RF004
    relatorio.tsx            ← RF005

components/                  ← Componentes reutilizáveis
  BristolScaleSelector.tsx
  IntensitySelector.tsx
  PhotoPicker.tsx
  DateTimePicker.tsx
  CheckboxList.tsx           ← SectionList agrupada por categoria
  AddItemModal.tsx           ← Modal para novo alimento / sensação

database/                    ← Camada de dados (Repository Pattern)
  db.ts                      ← Inicialização + seed do catálogo
  catalogoRepository.ts      ← CRUD catalogo_alimentos / catalogo_sensacoes
  alimentoRepository.ts      ← CRUD registro_alimento + registro_alimento_item
  sensacaoRepository.ts      ← CRUD registro_sensacao + registro_sensacao_tipo
  fezesRepository.ts         ← CRUD registro_fezes

hooks/
  useDatabase.ts             ← Hook para acesso ao banco

utils/
  relatorio.ts               ← Geração do texto do relatório exportável
```

### Repository Pattern

Toda interação com o SQLite deve passar pelos repositórios em `database/`.  
As telas **não** executam SQL diretamente.

### Checkboxes com catálogo

- Alimentos e sensações são gerenciados via `catalogo_alimentos` e `catalogo_sensacoes`.
- A seleção nas telas usa `Set<number>` de IDs no estado local.
- `CheckboxList` usa `SectionList` para alimentos (agrupados por categoria) e `FlatList` para sensações.
- Novos itens são cadastrados via `AddItemModal` → `catalogoRepository` → selecionados automaticamente.
- Itens com `predefinido = 1` não podem ser excluídos.

### Seed do catálogo

`db.ts` popula `catalogo_alimentos` e `catalogo_sensacoes` na primeira inicialização usando `INSERT OR IGNORE`.  
Ver listas completas em **RN008** e **RN009** da especificação.

---

## Convenções de Código

- **TypeScript estrito** — sem `any` implícito.
- Nomes de arquivos: `camelCase.tsx` para componentes e telas; `camelCase.ts` para utilitários.
- Componentes funcionais com `React.FC` ou inferência de tipo.
- Queries SQLite com parâmetros posicionais (`?`) — nunca interpolar strings.
- Permissões de câmera e galeria gerenciadas pelos módulos Expo (não solicitar manualmente).
- Fotos salvas em `FileSystem.documentDirectory` com nome gerado por timestamp.
- Alert de sangue (RN004): usar `Alert.alert()` nativo ao detectar `sangue = true` antes de salvar.
