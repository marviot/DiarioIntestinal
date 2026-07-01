import { getDatabase } from './db';
import { CatalogoAlimento, CatalogoSensacao, CategoriaAlimento } from './types';

// ---------- Alimentos ----------

export async function listarAlimentos(): Promise<CatalogoAlimento[]> {
  const db = await getDatabase();
  return db.getAllAsync<CatalogoAlimento>(
    'SELECT * FROM catalogo_alimentos WHERE ativo = 1 ORDER BY categoria, nome'
  );
}

export async function adicionarAlimento(
  nome: string,
  categoria: CategoriaAlimento
): Promise<number> {
  const db = await getDatabase();
  const result = await db.runAsync(
    'INSERT INTO catalogo_alimentos (nome, categoria, predefinido, ativo) VALUES (?, ?, 0, 1)',
    [nome.trim(), categoria]
  );
  return result.lastInsertRowId;
}

// ---------- Sensações ----------

export async function listarSensacoes(): Promise<CatalogoSensacao[]> {
  const db = await getDatabase();
  return db.getAllAsync<CatalogoSensacao>(
    'SELECT * FROM catalogo_sensacoes WHERE ativo = 1 ORDER BY nome'
  );
}

export async function adicionarSensacao(nome: string): Promise<number> {
  const db = await getDatabase();
  const result = await db.runAsync(
    'INSERT INTO catalogo_sensacoes (nome, predefinido, ativo) VALUES (?, 0, 1)',
    [nome.trim()]
  );
  return result.lastInsertRowId;
}
