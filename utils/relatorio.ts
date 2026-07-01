import * as FileSystem from 'expo-file-system';

import { listarRegistrosAlimentoDesde } from '../database/alimentoRepository';
import { listarRegistrosFezesDesde } from '../database/fezesRepository';
import { listarRegistrosSensacaoDesde } from '../database/sensacaoRepository';
import { descricaoBristol } from './bristol';
import {
  chaveDia,
  formatarData,
  formatarHora,
  inicioJanela,
  periodoJanela,
} from './datas';

interface LinhaRelatorio {
  data_hora: string;
  texto: string;
}

/** Gera o conteúdo textual do relatório dos últimos 15 dias (RF005, RN005). */
export async function gerarTextoRelatorio(): Promise<string> {
  const desde = inicioJanela();
  const [alimentos, sensacoes, fezes] = await Promise.all([
    listarRegistrosAlimentoDesde(desde),
    listarRegistrosSensacaoDesde(desde),
    listarRegistrosFezesDesde(desde),
  ]);

  const linhas: LinhaRelatorio[] = [];

  for (const a of alimentos) {
    const foto = a.foto_uri ? '\n  [foto registrada]' : '';
    linhas.push({
      data_hora: a.data_hora,
      texto: `[ALIMENTO] ${formatarHora(a.data_hora)} — ${a.refeicao}\n  ${a.alimentos.join(', ') || '—'}${foto}`,
    });
  }

  for (const s of sensacoes) {
    const obs = s.descricao ? `\n  Observação: ${s.descricao}` : '';
    linhas.push({
      data_hora: s.data_hora,
      texto: `[SENSAÇÃO] ${formatarHora(s.data_hora)} — ${s.sensacoes.join(', ') || '—'} | Intensidade: ${s.intensidade}/5${obs}`,
    });
  }

  for (const f of fezes) {
    const foto = f.foto_uri ? '\n  [foto registrada]' : '';
    const obs = f.observacao ? `\n  Observação: ${f.observacao}` : '';
    linhas.push({
      data_hora: f.data_hora,
      texto: `[FEZES] ${formatarHora(f.data_hora)} — ${descricaoBristol(f.tipo_bristol)} | Cor: ${f.cor} | Sangue: ${f.sangue ? 'Sim' : 'Não'} | Muco: ${f.muco ? 'Sim' : 'Não'}${obs}${foto}`,
    });
  }

  // Agrupar por dia (decrescente) e ordenar registros por hora dentro do dia.
  const porDia = new Map<string, LinhaRelatorio[]>();
  for (const linha of linhas) {
    const chave = chaveDia(linha.data_hora);
    const lista = porDia.get(chave) ?? [];
    lista.push(linha);
    porDia.set(chave, lista);
  }

  const diasOrdenados = Array.from(porDia.keys()).sort((a, b) =>
    b.localeCompare(a)
  );

  const cabecalho =
    'DIÁRIO INTESTINAL\n' +
    `Gerado em: ${formatarData(new Date().toISOString())}\n` +
    `Período: ${periodoJanela()}\n` +
    '==================================\n';

  if (diasOrdenados.length === 0) {
    return `${cabecalho}\nNenhum registro encontrado nos últimos 15 dias.\n`;
  }

  const corpo = diasOrdenados
    .map((dia) => {
      const registros = (porDia.get(dia) ?? []).sort((a, b) =>
        a.data_hora.localeCompare(b.data_hora)
      );
      const rotulo = formatarData(registros[0].data_hora);
      return `\n--- ${rotulo} ---\n\n${registros.map((r) => r.texto).join('\n\n')}\n`;
    })
    .join('');

  return cabecalho + corpo;
}

/** Escreve o relatório em um arquivo .txt e retorna o caminho. */
export async function escreverArquivoRelatorio(conteudo: string): Promise<string> {
  const caminho = `${FileSystem.cacheDirectory}relatorio_diario_intestinal.txt`;
  await FileSystem.writeAsStringAsync(caminho, conteudo, {
    encoding: FileSystem.EncodingType.UTF8,
  });
  return caminho;
}
