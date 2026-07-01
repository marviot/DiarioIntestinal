import { Picker } from '@react-native-picker/picker';
import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, View } from 'react-native';
import { Button, Snackbar, Text } from 'react-native-paper';

import AddItemModal from '../../../components/AddItemModal';
import CheckboxList, { ItemSelecionavel } from '../../../components/CheckboxList';
import DateTimeField from '../../../components/DateTimeField';
import PhotoPicker from '../../../components/PhotoPicker';
import {
  criarRegistroAlimento,
  atualizarRegistroAlimento,
  obterAlimentoIds,
  obterRegistroAlimento,
} from '../../../database/alimentoRepository';
import {
  adicionarAlimento,
  listarAlimentos,
} from '../../../database/catalogoRepository';
import { CategoriaAlimento, REFEICOES, Refeicao } from '../../../database/types';

export default function RegistrarAlimento() {
  const router = useRouter();
  const navigation = useNavigation();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const editandoId = id ? Number(id) : null;

  const [dataHora, setDataHora] = useState(new Date());
  const [refeicao, setRefeicao] = useState<Refeicao>('Café da manhã');
  const [fotoUri, setFotoUri] = useState<string | null>(null);
  const [catalogo, setCatalogo] = useState<ItemSelecionavel[]>([]);
  const [selecionados, setSelecionados] = useState<Set<number>>(new Set());
  const [modalVisivel, setModalVisivel] = useState(false);
  const [erroMsg, setErroMsg] = useState('');

  useEffect(() => {
    navigation.setOptions({
      title: editandoId ? 'Editar Alimento' : 'Registrar Alimento',
    });
  }, [editandoId, navigation]);

  useEffect(() => {
    carregar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function carregar() {
    const lista = await listarAlimentos();
    setCatalogo(
      lista.map((a) => ({ id: a.id, nome: a.nome, categoria: a.categoria }))
    );
    if (editandoId) {
      const registro = await obterRegistroAlimento(editandoId);
      const ids = await obterAlimentoIds(editandoId);
      if (registro) {
        setDataHora(new Date(registro.data_hora));
        setRefeicao(registro.refeicao);
        setFotoUri(registro.foto_uri);
        setSelecionados(new Set(ids));
      }
    }
  }

  function toggle(idItem: number) {
    setSelecionados((prev) => {
      const novo = new Set(prev);
      if (novo.has(idItem)) {
        novo.delete(idItem);
      } else {
        novo.add(idItem);
      }
      return novo;
    });
  }

  async function adicionarNovo(nome: string, categoria: CategoriaAlimento) {
    const novoId = await adicionarAlimento(nome, categoria);
    setModalVisivel(false);
    const lista = await listarAlimentos();
    setCatalogo(
      lista.map((a) => ({ id: a.id, nome: a.nome, categoria: a.categoria }))
    );
    setSelecionados((prev) => new Set(prev).add(novoId));
  }

  async function salvar() {
    if (selecionados.size === 0) {
      setErroMsg('Selecione ao menos um alimento.');
      return;
    }
    const dados = {
      data_hora: dataHora.toISOString(),
      refeicao,
      foto_uri: fotoUri,
      alimentoIds: Array.from(selecionados),
    };
    if (editandoId) {
      await atualizarRegistroAlimento(editandoId, dados);
    } else {
      await criarRegistroAlimento(dados);
    }
    Alert.alert('Pronto', 'Registro salvo com sucesso.');
    router.back();
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <DateTimeField valor={dataHora} onChange={setDataHora} />

      <Text variant="labelLarge" style={{ marginBottom: 4 }}>
        Refeição
      </Text>
      <View style={{ borderWidth: 1, borderColor: '#79747e', borderRadius: 4, marginBottom: 8 }}>
        <Picker selectedValue={refeicao} onValueChange={(v) => setRefeicao(v as Refeicao)}>
          {REFEICOES.map((r) => (
            <Picker.Item key={r} label={r} value={r} />
          ))}
        </Picker>
      </View>

      <Text variant="labelLarge" style={{ marginTop: 8 }}>
        Alimentos ingeridos
      </Text>
      <CheckboxList itens={catalogo} selecionados={selecionados} onToggle={toggle} />

      <Button
        icon="plus"
        mode="text"
        onPress={() => setModalVisivel(true)}
        style={{ alignSelf: 'flex-start', marginVertical: 8 }}
      >
        Adicionar alimento...
      </Button>

      <PhotoPicker fotoUri={fotoUri} onChange={setFotoUri} />

      <Button mode="contained" onPress={salvar} style={{ marginTop: 16 }}>
        Salvar
      </Button>

      <AddItemModal
        visivel={modalVisivel}
        titulo="Novo Alimento"
        comCategoria
        onCancelar={() => setModalVisivel(false)}
        onConfirmar={adicionarNovo}
      />

      <Snackbar visible={!!erroMsg} onDismiss={() => setErroMsg('')} duration={3000}>
        {erroMsg}
      </Snackbar>
    </ScrollView>
  );
}
