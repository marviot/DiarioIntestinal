import dayjs from 'dayjs';
import 'dayjs/locale/pt-br';

dayjs.locale('pt-br');

export const JANELA_DIAS = 15;

/** Data ISO de início da janela de 15 dias (00:00 do 15º dia atrás). */
export function inicioJanela(): string {
  return dayjs().subtract(JANELA_DIAS - 1, 'day').startOf('day').toISOString();
}

export function agoraIso(): string {
  return dayjs().toISOString();
}

export function formatarDataHora(iso: string): string {
  return dayjs(iso).format('DD/MM/YYYY HH:mm');
}

export function formatarHora(iso: string): string {
  return dayjs(iso).format('HH:mm');
}

export function formatarData(iso: string): string {
  return dayjs(iso).format('DD/MM/YYYY');
}

/** Rótulo do dia para cabeçalhos do histórico (ex: "Segunda, 30/06/2026"). */
export function rotuloDia(iso: string): string {
  const data = dayjs(iso);
  const semana = data.format('dddd');
  const capitalizado = semana.charAt(0).toUpperCase() + semana.slice(1);
  return `${capitalizado}, ${data.format('DD/MM/YYYY')}`;
}

/** Chave de agrupamento por dia (YYYY-MM-DD). */
export function chaveDia(iso: string): string {
  return dayjs(iso).format('YYYY-MM-DD');
}

export function periodoJanela(): string {
  const fim = dayjs();
  const inicio = fim.subtract(JANELA_DIAS - 1, 'day');
  return `${inicio.format('DD/MM/YYYY')} a ${fim.format('DD/MM/YYYY')}`;
}
