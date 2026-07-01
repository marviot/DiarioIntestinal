import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, View } from 'react-native';
import { Card, Text } from 'react-native-paper';

interface Opcao {
  rota: '/registro/alimentos' | '/registro/sensacoes' | '/registro/fezes';
  titulo: string;
  descricao: string;
  icone: keyof typeof MaterialCommunityIcons.glyphMap;
  cor: string;
}

const OPCOES: Opcao[] = [
  {
    rota: '/registro/alimentos',
    titulo: 'Alimento',
    descricao: 'Refeições e alimentos ingeridos',
    icone: 'food-apple',
    cor: '#388e3c',
  },
  {
    rota: '/registro/sensacoes',
    titulo: 'Sensação',
    descricao: 'Sintomas e desconfortos intestinais',
    icone: 'emoticon-sad-outline',
    cor: '#f57c00',
  },
  {
    rota: '/registro/fezes',
    titulo: 'Estado das Fezes',
    descricao: 'Escala de Bristol, cor e mais',
    icone: 'toilet',
    cor: '#5d4037',
  },
];

export default function MenuRegistro() {
  const router = useRouter();
  return (
    <ScrollView contentContainerStyle={{ padding: 16 }}>
      <Text variant="titleMedium" style={{ marginBottom: 12 }}>
        O que deseja registrar?
      </Text>
      {OPCOES.map((opcao) => (
        <Card
          key={opcao.rota}
          style={{ marginBottom: 12 }}
          onPress={() => router.push(opcao.rota)}
        >
          <Card.Content style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
            <View
              style={{
                width: 52,
                height: 52,
                borderRadius: 26,
                backgroundColor: opcao.cor,
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <MaterialCommunityIcons name={opcao.icone} color="#fff" size={28} />
            </View>
            <View style={{ flex: 1 }}>
              <Text variant="titleMedium">{opcao.titulo}</Text>
              <Text variant="bodySmall">{opcao.descricao}</Text>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={24} color="#999" />
          </Card.Content>
        </Card>
      ))}
    </ScrollView>
  );
}
