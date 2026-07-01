import { Picker } from '@react-native-picker/picker';
import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, View } from 'react-native';
import { Banner, Button, SegmentedButtons, Snackbar, Text, TextInput } from 'react-native-paper';

import BristolScaleSelector from '../../../components/BristolScaleSelector';
import DateTimeField from '../../../components/DateTimeField';
import PhotoPicker from '../../../components/PhotoPicker';
import {
  atualizarRegistroFezes,
  criarRegistroFezes,
  obterRegistroFezes,
} from '../../../database/fezesRepository';
import { CORES_FEZES, CorFezes } from '../../../database/types';

export default function RegistrarFezes() {
  const router = useRouter();
  const navigation = useNavigation();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const editandoId = id ? Number(id) : null;

  const [dataHora, setDataHora] = useState(new Date());
  const [bristol, setBristol] = useState<number | null>(null);
  const [cor, setCor] = useState<CorFezes>('Marrom');
  const [sangue, setSangue] = useState(false);
  const [muco, setMuco] = useState(false);
  const [observacao, setObservacao] = useState('');
  const [fotoUri, setFotoUri] = useState<string | null>(null);
  const [erroMsg, setErroMsg] = useState('');

  useEffect(() => {
    navigation.setOptions({
      title: editandoId ? 'Editar Fezes' : 'Estado das Fezes',
    });
  }, [editandoId, navigation]);

  useEffect(() => {
    if (editandoId) {
      carregar(editandoId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function carregar(registroId: number) {
    const registro = await obterRegistroFezes(registroId);
    if (registro) {
      setDataHora(new Date(registro.data_hora));
      setBristol(registro.tipo_bristol);
      setCor(registro.cor);
      setSangue(registro.sangue === 1);
      setMuco(registro.muco === 1);
      setObservacao(registro.observacao ?? '');
      setFotoUri(registro.foto_uri);
    }
  }

  async function persistir() {
    const dados = {
      data_hora: dataHora.toISOString(),
      tipo_bristol: bristol as number,
      cor,
      sangue: sangue ? 1 : 0,
      muco: muco ? 1 : 0,
      observacao: observacao.trim() || null,
      foto_uri: fotoUri,
    };
    if (editandoId) {
      await atualizarRegistroFezes(editandoId, dados);
    } else {
      await criarRegistroFezes(dados);
    }
    Alert.alert('Pronto', 'Registro salvo com sucesso.');
    router.back();
  }

  function salvar() {
    if (bristol === null) {
      setErroMsg('Selecione o tipo na Escala de Bristol.');
      return;
    }
    // RN004 — alerta de presença de sangue antes de salvar.
    if (sangue) {
      Alert.alert(
        'Atenção: presença de sangue',
        'A presença de sangue pode indicar um problema de saúde. Consulte um médico.',
        [
          { text: 'Cancelar', style: 'cancel' },
          { text: 'Salvar mesmo assim', onPress: persistir },
        ]
      );
      return;
    }
    persistir();
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <DateTimeField valor={dataHora} onChange={setDataHora} />

      <BristolScaleSelector valor={bristol} onChange={setBristol} />

      <Text variant="labelLarge" style={{ marginTop: 8, marginBottom: 4 }}>
        Cor
      </Text>
      <View style={{ borderWidth: 1, borderColor: '#79747e', borderRadius: 4, marginBottom: 12 }}>
        <Picker selectedValue={cor} onValueChange={(v) => setCor(v as CorFezes)}>
          {CORES_FEZES.map((c) => (
            <Picker.Item key={c} label={c} value={c} />
          ))}
        </Picker>
      </View>

      <Text variant="labelLarge" style={{ marginBottom: 4 }}>
        Presença de sangue
      </Text>
      <SegmentedButtons
        value={sangue ? 'sim' : 'nao'}
        onValueChange={(v) => setSangue(v === 'sim')}
        buttons={[
          { value: 'nao', label: 'Não' },
          { value: 'sim', label: 'Sim' },
        ]}
        style={{ marginBottom: 12 }}
      />

      {sangue && (
        <Banner visible icon="alert" style={{ marginBottom: 12, backgroundColor: '#ffebee' }}>
          Atenção: presença de sangue — consulte um médico.
        </Banner>
      )}

      <Text variant="labelLarge" style={{ marginBottom: 4 }}>
        Presença de muco
      </Text>
      <SegmentedButtons
        value={muco ? 'sim' : 'nao'}
        onValueChange={(v) => setMuco(v === 'sim')}
        buttons={[
          { value: 'nao', label: 'Não' },
          { value: 'sim', label: 'Sim' },
        ]}
        style={{ marginBottom: 12 }}
      />

      <TextInput
        label="Observação (opcional)"
        value={observacao}
        onChangeText={setObservacao}
        mode="outlined"
        multiline
      />

      <View style={{ marginTop: 12 }}>
        <PhotoPicker fotoUri={fotoUri} onChange={setFotoUri} />
      </View>

      <Button mode="contained" onPress={salvar} style={{ marginTop: 16 }}>
        Salvar
      </Button>

      <Snackbar visible={!!erroMsg} onDismiss={() => setErroMsg('')} duration={3000}>
        {erroMsg}
      </Snackbar>
    </ScrollView>
  );
}
