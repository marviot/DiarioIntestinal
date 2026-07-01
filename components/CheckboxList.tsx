import React, { useMemo } from 'react';
import { View } from 'react-native';
import { Checkbox, Divider, Text } from 'react-native-paper';

export interface ItemSelecionavel {
  id: number;
  nome: string;
  categoria?: string;
}

interface Props {
  itens: ItemSelecionavel[];
  selecionados: Set<number>;
  onToggle: (id: number) => void;
}

/**
 * Lista de checkboxes. Quando os itens possuem `categoria`, são agrupados por
 * cabeçalho de seção (alimentos). Caso contrário, lista simples (sensações).
 * Renderização não virtualizada — adequada ao uso dentro de ScrollView para
 * catálogos pequenos.
 */
export default function CheckboxList({ itens, selecionados, onToggle }: Props) {
  const grupos = useMemo(() => {
    const mapa = new Map<string, ItemSelecionavel[]>();
    for (const item of itens) {
      const chave = item.categoria ?? '';
      const lista = mapa.get(chave) ?? [];
      lista.push(item);
      mapa.set(chave, lista);
    }
    return Array.from(mapa.entries());
  }, [itens]);

  return (
    <View>
      {grupos.map(([categoria, lista]) => (
        <View key={categoria || 'sem-categoria'}>
          {categoria !== '' && (
            <>
              <Text variant="titleSmall" style={{ marginTop: 12, marginBottom: 2 }}>
                {categoria}
              </Text>
              <Divider />
            </>
          )}
          {lista.map((item) => (
            <Checkbox.Item
              key={item.id}
              label={item.nome}
              status={selecionados.has(item.id) ? 'checked' : 'unchecked'}
              onPress={() => onToggle(item.id)}
              position="leading"
              style={{ paddingVertical: 0 }}
            />
          ))}
        </View>
      ))}
    </View>
  );
}
