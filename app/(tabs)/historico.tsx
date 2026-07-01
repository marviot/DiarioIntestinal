import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { Alert, Image, ScrollView, View } from 'react-native';
import { Card, Divider, IconButton, Text } from 'react-native-paper';

import {
  excluirRegistroAlimento,
  listarRegistrosAlimentoDesde,
} from '../../database/alimentoRepository';
import {
  excluirRegistroFezes,
  listarRegistrosFezesDesde,
} from '../../database/fezesRepository';
import {
  excluirRegistroSensacao,
  listarRegistrosSensacaoDesde,
} from '../../database/sensacaoRepository';
import { ItemHistorico, TipoRegistro } from '../../database/types';
import { descricaoBristol } from '../../utils/bristol';
import { chaveDia, formatarHora, inicioJanela, rotuloDia } from '../../utils/datas';

const ICONES: Record<TipoRegistro, keyof typeof MaterialCommunityIcons.glyphMap> = {
  alimento: 'food-apple',
  sensacao: 'emoticon-sad-outline',
  fezes: 'toilet',
};

const CORES: Record<TipoRegistro, string> = {
  alimento: '#388e3c',
  sensacao: '#f57c00',
  fezes: '#5d4037',
};

const ROTAS: Record<TipoRegistro, string> = {
  alimento: '/registro/alimentos',
  sensacao: '/registro/sensacoes',
  fezes: '/registro/fezes',
};

export default function Historico() {
  const router = useRouter();
  const [grupos, setGrupos] = useState<{ dia: string; itens: ItemHistorico[] }[]>([]);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [])
  );

  async function carregar() {
    const desde = inicioJanela();
    const [alimentos, sensacoes, fezes] = await Promise.all([
      listarRegistrosAlimentoDesde(desde),
      listarRegistrosSensacaoDesde(desde),
      listarRegistrosFezesDesde(desde),
    ]);

    const itens: ItemHistorico[] = [];

    for (const a of alimentos) {
      itens.push({
        tipo: 'alimento',
        id: a.id,
        data_hora: a.data_hora,
        titulo: `${formatarHora(a.data_hora)} — ${a.refeicao}`,
        subtitulo: a.alimentos.join(', ') || '—',
        foto_uri: a.foto_uri,
        alerta: false,
      });
    }
    for (const s of sensacoes) {
      itens.push({
        tipo: 'sensacao',
        id: s.id,
        data_hora: s.data_hora,
        titulo: `${formatarHora(s.data_hora)} — Intensidade ${s.intensidade}/5`,
        subtitulo: s.sensacoes.join(', ') || '—',
        foto_uri: null,
        alerta: false,
      });
    }
    for (const f of fezes) {
      itens.push({
        tipo: 'fezes',
        id: f.id,
        data_hora: f.data_hora,
        titulo: `${formatarHora(f.data_hora)} — ${descricaoBristol(f.tipo_bristol)}`,
        subtitulo: `Cor: ${f.cor}${f.sangue ? ' • Sangue' : ''}${f.muco ? ' • Muco' : ''}`,
        foto_uri: f.foto_uri,
        alerta: f.sangue === 1,
      });
    }

    const mapa = new Map<string, ItemHistorico[]>();
    for (const item of itens) {
      const chave = chaveDia(item.data_hora);
      const lista = mapa.get(chave) ?? [];
      lista.push(item);
      mapa.set(chave, lista);
    }
    const ordenado = Array.from(mapa.entries())
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([dia, lista]) => ({
        dia,
        itens: lista.sort((a, b) => b.data_hora.localeCompare(a.data_hora)),
      }));
    setGrupos(ordenado);
  }

  function editar(item: ItemHistorico) {
    router.push({ pathname: ROTAS[item.tipo] as never, params: { id: String(item.id) } });
  }

  function confirmarExclusao(item: ItemHistorico) {
    Alert.alert('Excluir registro', 'Deseja realmente excluir este registro?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          if (item.tipo === 'alimento') {
            await excluirRegistroAlimento(item.id);
          } else if (item.tipo === 'sensacao') {
            await excluirRegistroSensacao(item.id);
          } else {
            await excluirRegistroFezes(item.id);
          }
          carregar();
        },
      },
    ]);
  }

  if (grupos.length === 0) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }}>
        <MaterialCommunityIcons name="calendar-blank-outline" size={48} color="#bbb" />
        <Text variant="bodyLarge" style={{ marginTop: 12, textAlign: 'center' }}>
          Nenhum registro nos últimos 15 dias.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 12 }}>
      {grupos.map((grupo) => (
        <View key={grupo.dia} style={{ marginBottom: 12 }}>
          <Text variant="titleMedium" style={{ marginVertical: 8 }}>
            {rotuloDia(grupo.itens[0].data_hora)}
          </Text>
          {grupo.itens.map((item) => (
            <Card
              key={`${item.tipo}-${item.id}`}
              style={{ marginBottom: 8 }}
              onPress={() => editar(item)}
            >
              <Card.Content style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <MaterialCommunityIcons
                  name={ICONES[item.tipo]}
                  size={26}
                  color={item.alerta ? '#d32f2f' : CORES[item.tipo]}
                />
                <View style={{ flex: 1 }}>
                  <Text variant="titleSmall">{item.titulo}</Text>
                  <Text variant="bodySmall">{item.subtitulo}</Text>
                </View>
                {item.foto_uri && (
                  <Image
                    source={{ uri: item.foto_uri }}
                    style={{ width: 44, height: 44, borderRadius: 6 }}
                  />
                )}
                <IconButton icon="pencil" size={18} onPress={() => editar(item)} />
                <IconButton
                  icon="delete"
                  size={18}
                  onPress={() => confirmarExclusao(item)}
                />
              </Card.Content>
            </Card>
          ))}
          <Divider />
        </View>
      ))}
    </ScrollView>
  );
}
