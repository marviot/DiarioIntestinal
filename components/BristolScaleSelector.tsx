import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { View } from 'react-native';
import { Card, Text } from 'react-native-paper';

import { ESCALA_BRISTOL } from '../utils/bristol';

interface Props {
  valor: number | null; // 1..7
  onChange: (tipo: number) => void;
}

/** Seletor visual da Escala de Bristol com descrição e ícone (RN003). */
export default function BristolScaleSelector({ valor, onChange }: Props) {
  return (
    <View style={{ marginBottom: 8 }}>
      <Text variant="labelLarge" style={{ marginBottom: 4 }}>
        Escala de Bristol
      </Text>
      {ESCALA_BRISTOL.map((item) => {
        const ativo = valor === item.tipo;
        return (
          <Card
            key={item.tipo}
            mode={ativo ? 'contained' : 'outlined'}
            style={{ marginBottom: 6, backgroundColor: ativo ? '#ede7f6' : undefined }}
            onPress={() => onChange(item.tipo)}
          >
            <Card.Content
              style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}
            >
              <MaterialCommunityIcons
                name={item.icone as keyof typeof MaterialCommunityIcons.glyphMap}
                size={28}
                color={ativo ? '#6200ee' : '#777'}
              />
              <View style={{ flex: 1 }}>
                <Text variant="titleSmall">{item.titulo}</Text>
                <Text variant="bodySmall">{item.descricao}</Text>
              </View>
              {ativo && (
                <MaterialCommunityIcons name="check-circle" size={22} color="#6200ee" />
              )}
            </Card.Content>
          </Card>
        );
      })}
    </View>
  );
}
