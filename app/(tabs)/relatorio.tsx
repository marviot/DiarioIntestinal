import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Sharing from 'expo-sharing';
import React, { useState } from 'react';
import { Alert, View } from 'react-native';
import { Button, Card, Text } from 'react-native-paper';

import { periodoJanela } from '../../utils/datas';
import { escreverArquivoRelatorio, gerarTextoRelatorio } from '../../utils/relatorio';

export default function Relatorio() {
  const [gerando, setGerando] = useState(false);

  async function gerarECompartilhar() {
    try {
      setGerando(true);
      const texto = await gerarTextoRelatorio();
      const caminho = await escreverArquivoRelatorio(texto);
      const disponivel = await Sharing.isAvailableAsync();
      if (!disponivel) {
        Alert.alert('Indisponível', 'O compartilhamento não está disponível neste dispositivo.');
        return;
      }
      await Sharing.shareAsync(caminho, {
        mimeType: 'text/plain',
        dialogTitle: 'Compartilhar relatório do Diário Intestinal',
      });
    } catch (e) {
      Alert.alert('Erro', e instanceof Error ? e.message : 'Falha ao gerar o relatório.');
    } finally {
      setGerando(false);
    }
  }

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <Card>
        <Card.Content>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 8 }}>
            <MaterialCommunityIcons name="file-document-outline" size={28} color="#6200ee" />
            <Text variant="titleMedium">Relatório dos últimos 15 dias</Text>
          </View>
          <Text variant="bodyMedium">Período: {periodoJanela()}</Text>
          <Text variant="bodySmall" style={{ marginTop: 8 }}>
            Gera um arquivo de texto (.txt) com todos os registros agrupados por dia, pronto para
            enviar ao seu médico por WhatsApp, e-mail ou outro aplicativo.
          </Text>
          <Text variant="bodySmall" style={{ marginTop: 4, fontStyle: 'italic' }}>
            As fotos não são incluídas no arquivo (apenas indicadas como “[foto registrada]”).
          </Text>
        </Card.Content>
      </Card>

      <Button
        mode="contained"
        icon="share-variant"
        onPress={gerarECompartilhar}
        loading={gerando}
        disabled={gerando}
        style={{ marginTop: 24 }}
      >
        Gerar e compartilhar
      </Button>
    </View>
  );
}
