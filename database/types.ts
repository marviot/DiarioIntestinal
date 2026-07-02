// Tipos de domínio do Diário Intestinal (modelo de dados SQLite).

export type Refeicao =
  | 'Café da manhã'
  | 'Almoço'
  | 'Jantar'
  | 'Lanche'
  | 'Outro';

export const REFEICOES: Refeicao[] = [
  'Café da manhã',
  'Almoço',
  'Jantar',
  'Lanche',
  'Outro',
];

export type CategoriaAlimento =
  | 'Grãos e Farináceos'
  | 'Proteínas'
  | 'Laticínios'
  | 'Frutas'
  | 'Verduras e Legumes'
  | 'Bebidas'
  | 'Industrializados'
  | 'Temperos'
  | 'Outros';

export const CATEGORIAS_ALIMENTO: CategoriaAlimento[] = [
  'Grãos e Farináceos',
  'Proteínas',
  'Laticínios',
  'Frutas',
  'Verduras e Legumes',
  'Bebidas',
  'Industrializados',
  'Temperos',
  'Outros',
];

export type CorFezes =
  | 'Marrom'
  | 'Amarelo'
  | 'Verde'
  | 'Preto'
  | 'Vermelho'
  | 'Outro';

export const CORES_FEZES: CorFezes[] = [
  'Marrom',
  'Amarelo',
  'Verde',
  'Preto',
  'Vermelho',
  'Outro',
];

export interface CatalogoAlimento {
  id: number;
  nome: string;
  categoria: CategoriaAlimento;
  predefinido: number; // 0 | 1
  ativo: number; // 0 | 1
}

export interface CatalogoSensacao {
  id: number;
  nome: string;
  descricao: string | null;
  predefinido: number; // 0 | 1
  ativo: number; // 0 | 1
}

export interface RegistroAlimento {
  id: number;
  data_hora: string; // ISO 8601
  refeicao: Refeicao;
  foto_uri: string | null;
}

export interface RegistroSensacao {
  id: number;
  data_hora: string; // ISO 8601
  intensidade: number; // 1..5
  descricao: string | null;
}

export interface RegistroFezes {
  id: number;
  data_hora: string; // ISO 8601
  tipo_bristol: number; // 1..7
  cor: CorFezes;
  sangue: number; // 0 | 1
  muco: number; // 0 | 1
  observacao: string | null;
  foto_uri: string | null;
}

// Tipos enriquecidos para exibição no histórico/relatório.
export interface RegistroAlimentoCompleto extends RegistroAlimento {
  alimentos: string[]; // nomes dos alimentos selecionados
}

export interface RegistroSensacaoCompleto extends RegistroSensacao {
  sensacoes: string[]; // nomes das sensações selecionadas
}

export type TipoRegistro = 'alimento' | 'sensacao' | 'fezes';

export interface ItemHistorico {
  tipo: TipoRegistro;
  id: number;
  data_hora: string;
  titulo: string;
  subtitulo: string;
  foto_uri: string | null;
  alerta: boolean; // destaque visual (ex: sangue presente)
}
