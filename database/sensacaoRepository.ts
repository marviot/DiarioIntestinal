import { getDatabase } from './db';
import { RegistroSensacao, RegistroSensacaoCompleto } from './types';

export interface NovoRegistroSensacao {
  data_hora: string;
  intensidade: number;
  descricao: string | null;
  sensacaoIds: number[];
}

export async function criarRegistroSensacao(
  dados: NovoRegistroSensacao
): Promise<number> {
  const db = await getDatabase();
  let registroId = 0;
  await db.withTransactionAsync(async () => {
    const result = await db.runAsync(
      'INSERT INTO registro_sensacao (data_hora, intensidade, descricao) VALUES (?, ?, ?)',
      [dados.data_hora, dados.intensidade, dados.descricao]
    );
    registroId = result.lastInsertRowId;
    for (const sensacaoId of dados.sensacaoIds) {
      await db.runAsync(
        'INSERT OR IGNORE INTO registro_sensacao_tipo (registro_id, sensacao_id) VALUES (?, ?)',
        [registroId, sensacaoId]
      );
    }
  });
  return registroId;
}

export async function atualizarRegistroSensacao(
  id: number,
  dados: NovoRegistroSensacao
): Promise<void> {
  const db = await getDatabase();
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      'UPDATE registro_sensacao SET data_hora = ?, intensidade = ?, descricao = ? WHERE id = ?',
      [dados.data_hora, dados.intensidade, dados.descricao, id]
    );
    await db.runAsync(
      'DELETE FROM registro_sensacao_tipo WHERE registro_id = ?',
      [id]
    );
    for (const sensacaoId of dados.sensacaoIds) {
      await db.runAsync(
        'INSERT OR IGNORE INTO registro_sensacao_tipo (registro_id, sensacao_id) VALUES (?, ?)',
        [id, sensacaoId]
      );
    }
  });
}

export async function excluirRegistroSensacao(id: number): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM registro_sensacao WHERE id = ?', [id]);
}

export async function obterSensacaoIds(registroId: number): Promise<number[]> {
  const db = await getDatabase();
  const linhas = await db.getAllAsync<{ sensacao_id: number }>(
    'SELECT sensacao_id FROM registro_sensacao_tipo WHERE registro_id = ?',
    [registroId]
  );
  return linhas.map((l) => l.sensacao_id);
}

export async function obterRegistroSensacao(
  id: number
): Promise<RegistroSensacaoCompleto | null> {
  const db = await getDatabase();
  const registro = await db.getFirstAsync<RegistroSensacao>(
    'SELECT * FROM registro_sensacao WHERE id = ?',
    [id]
  );
  if (!registro) {
    return null;
  }
  const itens = await db.getAllAsync<{ nome: string }>(
    `SELECT cs.nome
       FROM registro_sensacao_tipo rst
       JOIN catalogo_sensacoes cs ON cs.id = rst.sensacao_id
      WHERE rst.registro_id = ?
      ORDER BY cs.nome`,
    [id]
  );
  return { ...registro, sensacoes: itens.map((i) => i.nome) };
}

export async function listarRegistrosSensacaoDesde(
  dataIso: string
): Promise<RegistroSensacaoCompleto[]> {
  const db = await getDatabase();
  const registros = await db.getAllAsync<RegistroSensacao>(
    'SELECT * FROM registro_sensacao WHERE data_hora >= ? ORDER BY data_hora DESC',
    [dataIso]
  );
  const completos: RegistroSensacaoCompleto[] = [];
  for (const registro of registros) {
    const itens = await db.getAllAsync<{ nome: string }>(
      `SELECT cs.nome
         FROM registro_sensacao_tipo rst
         JOIN catalogo_sensacoes cs ON cs.id = rst.sensacao_id
        WHERE rst.registro_id = ?
        ORDER BY cs.nome`,
      [registro.id]
    );
    completos.push({ ...registro, sensacoes: itens.map((i) => i.nome) });
  }
  return completos;
}
