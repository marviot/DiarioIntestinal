import * as FileSystem from 'expo-file-system';

const PASTA_FOTOS = `${FileSystem.documentDirectory}fotos/`;

async function garantirPasta(): Promise<void> {
  const info = await FileSystem.getInfoAsync(PASTA_FOTOS);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(PASTA_FOTOS, { intermediates: true });
  }
}

/**
 * Copia a foto selecionada/capturada para o diretório de documentos do app
 * (RN006) e retorna o novo caminho local persistente.
 */
export async function salvarFotoLocal(uriOrigem: string): Promise<string> {
  await garantirPasta();
  const extensao = uriOrigem.split('.').pop()?.split('?')[0] || 'jpg';
  const destino = `${PASTA_FOTOS}${Date.now()}.${extensao}`;
  await FileSystem.copyAsync({ from: uriOrigem, to: destino });
  return destino;
}

/** Remove uma foto local, se existir. */
export async function removerFotoLocal(uri: string | null): Promise<void> {
  if (!uri || !uri.startsWith(PASTA_FOTOS)) {
    return;
  }
  const info = await FileSystem.getInfoAsync(uri);
  if (info.exists) {
    await FileSystem.deleteAsync(uri, { idempotent: true });
  }
}
