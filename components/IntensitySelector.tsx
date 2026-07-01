import React from 'react';
import { View } from 'react-native';
import { Text } from 'react-native-paper';

interface Props {
  valor: number; // 1..5
  onChange: (valor: number) => void;
}

/** Seleção de intensidade de 1 a 5 (RF002). */
export default function IntensitySelector({ valor, onChange }: Props) {
  return (
    <View style={{ marginBottom: 8 }}>
      <Text variant="labelLarge" style={{ marginBottom: 4 }}>
        Intensidade geral (1–5)
      </Text>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {[1, 2, 3, 4, 5].map((n) => {
          const ativo = valor === n;
          return (
            <Text
              key={n}
              onPress={() => onChange(n)}
              style={{
                width: 48,
                height: 48,
                lineHeight: 48,
                textAlign: 'center',
                borderRadius: 24,
                overflow: 'hidden',
                fontSize: 18,
                fontWeight: 'bold',
                color: ativo ? '#fff' : '#444',
                backgroundColor: ativo ? '#6200ee' : '#e0e0e0',
              }}
            >
              {n}
            </Text>
          );
        })}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
        <Text variant="bodySmall">Fraco</Text>
        <Text variant="bodySmall">Muito forte</Text>
      </View>
    </View>
  );
}
