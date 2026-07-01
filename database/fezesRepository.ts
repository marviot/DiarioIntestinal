import { getDatabase } from './db';
import { CorFezes, RegistroFezes } from './types';

export interface NovoRegistroFezes {
  data_hora: string;
  tipo_bristol: number;
  cor: CorFezes;
  sangue: number; // 0 | 1
  muco: number; // 0 | 1
  observacao: string | null;
  foto_uri: string | null;
}

export async function criarRegistroFezes(
  dados: NovoRegistroFezes
): Promise<number> {
  const db = await getDatabase();
  const result = await db.runAsync(
    `INSERT INTO registro_fezes
       (data_hora, tipo_bristol, cor, sangue, muco, observacao, foto_uri)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      dados.data_hora,
      dados.tipo_bristol,
      dados.cor,
      dados.sangue,
      dados.muco,
      dados.observacao,
      dados.foto_uri,
    ]
  );
  return result.lastInsertRowId;
}

export async function atualizarRegistroFezes(
  id: number,
  dados: NovoRegistroFezes
): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    `UPDATE registro_fezes
        SET data_hora = ?, tipo_bristol = ?, cor = ?, sangue = ?, muco = ?,
            observacao = ?, foto_uri = ?
      WHERE id = ?`,
    [
      dados.data_hora,
      dados.tipo_bristol,
      dados.cor,
      dados.sangue,
      dados.muco,
      dados.observacao,
      dados.foto_uri,
      id,
    ]
  );
}

export async function excluirRegistroFezes(id: number): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM registro_fezes WHERE id = ?', [id]);
}

export async function obterRegistroFezes(
  id: number
): Promise<RegistroFezes | null> {
  const db = await getDatabase();
  const registro = await db.getFirstAsync<RegistroFezes>(
    'SELECT * FROM registro_fezes WHERE id = ?',
    [id]
  );
  return registro ?? null;
}

export async function listarRegistrosFezesDesde(
  dataIso: string
): Promise<RegistroFezes[]> {
  const db = await getDatabase();
  return db.getAllAsync<RegistroFezes>(
    'SELECT * FROM registro_fezes WHERE data_hora >= ? ORDER BY data_hora DESC',
    [dataIso]
  );
}
