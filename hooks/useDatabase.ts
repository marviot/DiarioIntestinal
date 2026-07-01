import { useEffect, useState } from 'react';

import { getDatabase } from '../database/db';

/**
 * Hook que garante a inicialização do banco (schema + seed) antes de
 * renderizar as telas que dependem dele.
 */
export function useDatabase(): { pronto: boolean; erro: string | null } {
  const [pronto, setPronto] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;
    getDatabase()
      .then(() => {
        if (ativo) {
          setPronto(true);
        }
      })
      .catch((e: unknown) => {
        if (ativo) {
          setErro(e instanceof Error ? e.message : 'Erro ao abrir o banco.');
        }
      });
    return () => {
      ativo = false;
    };
  }, []);

  return { pronto, erro };
}
