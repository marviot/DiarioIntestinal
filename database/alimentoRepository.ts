import { getDatabase } from './db';
import { RegistroAlimento, RegistroAlimentoCompleto, Refeicao } from './types';

export interface NovoRegistroAlimento {
  data_hora: string;
  refeicao: Refeicao;
  foto_uri: string | null;
  alimentoIds: number[];
}

export async function criarRegistroAlimento(
  dados: NovoRegistroAlimento
): Promise<number> {
  const db = await getDatabase();
  let registroId = 0;
  await db.withTransactionAsync(async () => {
    const result = await db.runAsync(
      'INSERT INTO registro_alimento (data_hora, refeicao, foto_uri) VALUES (?, ?, ?)',
      [dados.data_hora, dados.refeicao, dados.foto_uri]
    );
    registroId = result.lastInsertRowId;
    for (const alimentoId of dados.alimentoIds) {
      await db.runAsync(
        'INSERT OR IGNORE INTO registro_alimento_item (registro_id, alimento_id) VALUES (?, ?)',
        [registroId, alimentoId]
      );
    }
  });
  return registroId;
}

export async function atualizarRegistroAlimento(
  id: number,
  dados: NovoRegistroAlimento
): Promise<void> {
  const db = await getDatabase();
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      'UPDATE registro_alimento SET data_hora = ?, refeicao = ?, foto_uri = ? WHERE id = ?',
      [dados.data_hora, dados.refeicao, dados.foto_uri, id]
    );
    await db.runAsync(
      'DELETE FROM registro_alimento_item WHERE registro_id = ?',
      [id]
    );
    for (const alimentoId of dados.alimentoIds) {
      await db.runAsync(
        'INSERT OR IGNORE INTO registro_alimento_item (registro_id, alimento_id) VALUES (?, ?)',
        [id, alimentoId]
      );
    }
  });
}

export async function excluirRegistroAlimento(id: number): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM registro_alimento WHERE id = ?', [id]);
}

export async function obterRegistroAlimento(
  id: number
): Promise<RegistroAlimentoCompleto | null> {
  const db = await getDatabase();
  const registro = await db.getFirstAsync<RegistroAlimento>(
    'SELECT * FROM registro_alimento WHERE id = ?',
    [id]
  );
  if (!registro) {
    return null;
  }
  const itens = await db.getAllAsync<{ id: number; nome: string }>(
    `SELECT ca.id, ca.nome
       FROM registro_alimento_item rai
       JOIN catalogo_alimentos ca ON ca.id = rai.alimento_id
      WHERE rai.registro_id = ?
      ORDER BY ca.nome`,
    [id]
  );
  return { ...registro, alimentos: itens.map((i) => i.nome) };
}

export async function obterAlimentoIds(registroId: number): Promise<number[]> {
  const db = await getDatabase();
  const linhas = await db.getAllAsync<{ alimento_id: number }>(
    'SELECT alimento_id FROM registro_alimento_item WHERE registro_id = ?',
    [registroId]
  );
  return linhas.map((l) => l.alimento_id);
}

export async function listarRegistrosAlimentoDesde(
  dataIso: string
): Promise<RegistroAlimentoCompleto[]> {
  const db = await getDatabase();
  const registros = await db.getAllAsync<RegistroAlimento>(
    'SELECT * FROM registro_alimento WHERE data_hora >= ? ORDER BY data_hora DESC',
    [dataIso]
  );
  const completos: RegistroAlimentoCompleto[] = [];
  for (const registro of registros) {
    const itens = await db.getAllAsync<{ nome: string }>(
      `SELECT ca.nome
         FROM registro_alimento_item rai
         JOIN catalogo_alimentos ca ON ca.id = rai.alimento_id
        WHERE rai.registro_id = ?
        ORDER BY ca.nome`,
      [registro.id]
    );
    completos.push({ ...registro, alimentos: itens.map((i) => i.nome) });
  }
  return completos;
}
