import * as SQLite from 'expo-sqlite';

import { CategoriaAlimento } from './types';

const DB_NAME = 'diario_intestinal.db';

let dbInstance: SQLite.SQLiteDatabase | null = null;

/**
 * Retorna a instância única (singleton) do banco, inicializando o schema
 * e o seed do catálogo na primeira chamada.
 */
export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (dbInstance) {
    return dbInstance;
  }
  const db = await SQLite.openDatabaseAsync(DB_NAME);
  await db.execAsync('PRAGMA foreign_keys = ON;');
  await criarTabelas(db);
  await migrarSchema(db);
  await seedCatalogo(db);
  dbInstance = db;
  return db;
}

async function criarTabelas(db: SQLite.SQLiteDatabase): Promise<void> {
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS catalogo_alimentos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT UNIQUE NOT NULL,
      categoria TEXT NOT NULL,
      predefinido INTEGER NOT NULL DEFAULT 0,
      ativo INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS catalogo_sensacoes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT UNIQUE NOT NULL,
      descricao TEXT,
      predefinido INTEGER NOT NULL DEFAULT 0,
      ativo INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS registro_alimento (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      data_hora TEXT NOT NULL,
      refeicao TEXT NOT NULL,
      foto_uri TEXT
    );

    CREATE TABLE IF NOT EXISTS registro_alimento_item (
      registro_id INTEGER NOT NULL,
      alimento_id INTEGER NOT NULL,
      PRIMARY KEY (registro_id, alimento_id),
      FOREIGN KEY (registro_id) REFERENCES registro_alimento (id) ON DELETE CASCADE,
      FOREIGN KEY (alimento_id) REFERENCES catalogo_alimentos (id)
    );

    CREATE TABLE IF NOT EXISTS registro_sensacao (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      data_hora TEXT NOT NULL,
      intensidade INTEGER NOT NULL,
      descricao TEXT
    );

    CREATE TABLE IF NOT EXISTS registro_sensacao_tipo (
      registro_id INTEGER NOT NULL,
      sensacao_id INTEGER NOT NULL,
      PRIMARY KEY (registro_id, sensacao_id),
      FOREIGN KEY (registro_id) REFERENCES registro_sensacao (id) ON DELETE CASCADE,
      FOREIGN KEY (sensacao_id) REFERENCES catalogo_sensacoes (id)
    );

    CREATE TABLE IF NOT EXISTS registro_fezes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      data_hora TEXT NOT NULL,
      tipo_bristol INTEGER NOT NULL,
      cor TEXT NOT NULL,
      sangue INTEGER NOT NULL DEFAULT 0,
      muco INTEGER NOT NULL DEFAULT 0,
      observacao TEXT,
      foto_uri TEXT
    );
  `);
}

// RN008 — catálogo de alimentos pré-populado.
const SEED_ALIMENTOS: { nome: string; categoria: CategoriaAlimento }[] = [
  { nome: 'Arroz branco', categoria: 'Grãos e Farináceos' },
  { nome: 'Arroz integral', categoria: 'Grãos e Farináceos' },
  { nome: 'Macarrão', categoria: 'Grãos e Farináceos' },
  { nome: 'Pão branco', categoria: 'Grãos e Farináceos' },
  { nome: 'Pão integral', categoria: 'Grãos e Farináceos' },
  { nome: 'Aveia', categoria: 'Grãos e Farináceos' },
  { nome: 'Frango', categoria: 'Proteínas' },
  { nome: 'Carne bovina', categoria: 'Proteínas' },
  { nome: 'Peixe', categoria: 'Proteínas' },
  { nome: 'Ovo', categoria: 'Proteínas' },
  { nome: 'Feijão', categoria: 'Proteínas' },
  { nome: 'Lentilha', categoria: 'Proteínas' },
  { nome: 'Leite', categoria: 'Laticínios' },
  { nome: 'Queijo', categoria: 'Laticínios' },
  { nome: 'Iogurte', categoria: 'Laticínios' },
  { nome: 'Banana', categoria: 'Frutas' },
  { nome: 'Maçã', categoria: 'Frutas' },
  { nome: 'Mamão', categoria: 'Frutas' },
  { nome: 'Laranja', categoria: 'Frutas' },
  { nome: 'Alface / folhas', categoria: 'Verduras e Legumes' },
  { nome: 'Tomate', categoria: 'Verduras e Legumes' },
  { nome: 'Cenoura', categoria: 'Verduras e Legumes' },
  { nome: 'Brócolis', categoria: 'Verduras e Legumes' },
  { nome: 'Batata / mandioca', categoria: 'Verduras e Legumes' },
  { nome: 'Café', categoria: 'Bebidas' },
  { nome: 'Chá', categoria: 'Bebidas' },
  { nome: 'Suco natural', categoria: 'Bebidas' },
  { nome: 'Refrigerante', categoria: 'Bebidas' },
  { nome: 'Álcool', categoria: 'Bebidas' },
  { nome: 'Embutidos', categoria: 'Industrializados' },
  { nome: 'Fritura', categoria: 'Industrializados' },
  { nome: 'Fast-food', categoria: 'Industrializados' },
  { nome: 'Doces / açúcar', categoria: 'Industrializados' },
  { nome: 'Alho', categoria: 'Temperos' },
  { nome: 'Cebola', categoria: 'Temperos' },
  { nome: 'Pimenta', categoria: 'Temperos' },
];

// RN009 — catálogo de sensações pré-populado, com a descrição de
// "como a pessoa costuma descrever" cada sensação.
const SEED_SENSACOES: { nome: string; descricao: string }[] = [
  {
    nome: 'Barulhos na barriga',
    descricao:
      'Parece que a barriga está "roncando", "borbulhando" ou "conversando". Dá para ouvir ou sentir os movimentos do intestino.',
  },
  {
    nome: 'Borbulhamento',
    descricao:
      'Sensação de bolhas andando dentro da barriga, como água fervendo ou refrigerante borbulhando.',
  },
  {
    nome: 'Movimentação intestinal',
    descricao:
      'Dá a impressão de que algo está andando ou se mexendo dentro da barriga. Não é dor, apenas o intestino trabalhando.',
  },
  {
    nome: 'Gases presos',
    descricao:
      'Sensação de que há ar acumulado que não consegue sair. Pode causar pressão ou desconforto.',
  },
  {
    nome: 'Estufamento',
    descricao:
      'A barriga parece cheia, dura ou "inchada", mesmo sem ter comido muito. A roupa pode ficar mais apertada.',
  },
  {
    nome: 'Empachamento',
    descricao:
      'Sensação de que a comida ficou "parada" no estômago ou de estar muito cheio após comer pouco.',
  },
  {
    nome: 'Pressão na barriga',
    descricao:
      'Parece que algo está empurrando por dentro, como se houvesse peso no abdômen.',
  },
  {
    nome: 'Pontadas',
    descricao: 'Pequenas fisgadas rápidas em um ponto específico da barriga.',
  },
  {
    nome: 'Cólica',
    descricao:
      'Dor que vai e volta em ondas, como um aperto forte que depois alivia.',
  },
  {
    nome: 'Ardência',
    descricao: 'Sensação de queimação ou calor em alguma parte da barriga.',
  },
  {
    nome: 'Sensação de revirar',
    descricao:
      'Parece que o intestino está "virando", "embrulhando" ou muito agitado.',
  },
  {
    nome: 'Vontade urgente de evacuar',
    descricao:
      'Dá a impressão de que é preciso correr para o banheiro, mesmo que saia pouca quantidade de fezes.',
  },
  {
    nome: 'Evacuação incompleta',
    descricao:
      'Depois de evacuar, fica a sensação de que ainda restou fezes no intestino e seria necessário voltar ao banheiro.',
  },
  {
    nome: 'Peso na parte baixa da barriga',
    descricao:
      'Sensação de pressão ou peso abaixo do umbigo, próximo à região da bexiga ou do reto.',
  },
  {
    nome: 'Contrações',
    descricao:
      'Parece que o intestino aperta e relaxa sozinho, como pequenos espasmos ou "puxões".',
  },
  {
    nome: 'Tremores internos',
    descricao:
      'Sensação de vibração ou tremor dentro da barriga, sem que seja visível por fora.',
  },
  {
    nome: 'Barriga "falando"',
    descricao:
      'Expressão popular para quando o intestino faz muitos sons de roncos, estalos e borbulhos durante o dia.',
  },
  {
    nome: 'Desconforto abdominal',
    descricao:
      'Incômodo leve e contínuo que não chega a ser dor, mas faz a pessoa perceber constantemente que há algo diferente na barriga.',
  },
];

/**
 * Migrações de schema idempotentes para instalações já existentes, executadas
 * antes do seed. Preservam todo o histórico já gravado no dispositivo.
 */
async function migrarSchema(db: SQLite.SQLiteDatabase): Promise<void> {
  const colunas = await db.getAllAsync<{ name: string }>(
    'PRAGMA table_info(catalogo_sensacoes)'
  );
  const temDescricao = colunas.some((c) => c.name === 'descricao');
  if (!temDescricao) {
    await db.execAsync('ALTER TABLE catalogo_sensacoes ADD COLUMN descricao TEXT;');
  }
}

async function seedCatalogo(db: SQLite.SQLiteDatabase): Promise<void> {
  const alimentos = await db.getFirstAsync<{ total: number }>(
    'SELECT COUNT(*) AS total FROM catalogo_alimentos'
  );
  if ((alimentos?.total ?? 0) === 0) {
    for (const item of SEED_ALIMENTOS) {
      await db.runAsync(
        'INSERT OR IGNORE INTO catalogo_alimentos (nome, categoria, predefinido, ativo) VALUES (?, ?, 1, 1)',
        [item.nome, item.categoria]
      );
    }
  }

  // Sincroniza o catálogo de sensações (RN009) de forma idempotente: insere os
  // itens novos, atualiza a descrição dos existentes e reativa os predefinidos.
  for (const item of SEED_SENSACOES) {
    await db.runAsync(
      'INSERT OR IGNORE INTO catalogo_sensacoes (nome, descricao, predefinido, ativo) VALUES (?, ?, 1, 1)',
      [item.nome, item.descricao]
    );
    await db.runAsync(
      'UPDATE catalogo_sensacoes SET descricao = ?, predefinido = 1, ativo = 1 WHERE nome = ?',
      [item.descricao, item.nome]
    );
  }

  // Desativa itens predefinidos antigos que saíram da lista da RN009. Eles
  // permanecem na tabela para não quebrar o histórico já registrado (o JOIN por
  // id continua resolvendo o nome), apenas deixam de aparecer na seleção.
  const nomesAtuais = SEED_SENSACOES.map((s) => s.nome);
  const placeholders = nomesAtuais.map(() => '?').join(', ');
  await db.runAsync(
    `UPDATE catalogo_sensacoes SET ativo = 0 WHERE predefinido = 1 AND nome NOT IN (${placeholders})`,
    nomesAtuais
  );
}
