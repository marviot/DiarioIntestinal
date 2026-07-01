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

// RN009 — catálogo de sensações pré-populado.
const SEED_SENSACOES: string[] = [
  'Cólica',
  'Distensão abdominal',
  'Gases / flatulência',
  'Azia / queimação',
  'Náusea',
  'Diarreia',
  'Constipação / prisão de ventre',
  'Dor abdominal difusa',
  'Urgência para evacuar',
  'Borborismos (barriga roncando)',
  'Refluxo',
  'Sensação de evacuação incompleta',
];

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

  const sensacoes = await db.getFirstAsync<{ total: number }>(
    'SELECT COUNT(*) AS total FROM catalogo_sensacoes'
  );
  if ((sensacoes?.total ?? 0) === 0) {
    for (const nome of SEED_SENSACOES) {
      await db.runAsync(
        'INSERT OR IGNORE INTO catalogo_sensacoes (nome, predefinido, ativo) VALUES (?, 1, 1)',
        [nome]
      );
    }
  }
}
