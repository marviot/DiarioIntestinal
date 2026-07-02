import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, ScrollView } from 'react-native';
import { Button, Snackbar, Text, TextInput } from 'react-native-paper';

import AddItemModal from '../../../components/AddItemModal';
import CheckboxList, { ItemSelecionavel } from '../../../components/CheckboxList';
import DateTimeField from '../../../components/DateTimeField';
import IntensitySelector from '../../../components/IntensitySelector';
import {
  adicionarSensacao,
  listarSensacoes,
} from '../../../database/catalogoRepository';
import {
  atualizarRegistroSensacao,
  criarRegistroSensacao,
  obterRegistroSensacao,
  obterSensacaoIds,
} from '../../../database/sensacaoRepository';

export default function RegistrarSensacao() {
  const router = useRouter();
  const navigation = useNavigation();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const editandoId = id ? Number(id) : null;

  const [dataHora, setDataHora] = useState(new Date());
  const [intensidade, setIntensidade] = useState(3);
  const [descricao, setDescricao] = useState('');
  const [catalogo, setCatalogo] = useState<ItemSelecionavel[]>([]);
  const [selecionados, setSelecionados] = useState<Set<number>>(new Set());
  const [modalVisivel, setModalVisivel] = useState(false);
  const [erroMsg, setErroMsg] = useState('');

  useEffect(() => {
    navigation.setOptions({
      title: editandoId ? 'Editar Sensação' : 'Registrar Sensação',
    });
  }, [editandoId, navigation]);

  useEffect(() => {
    carregar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function carregar() {
    const lista = await listarSensacoes();
    setCatalogo(
      lista.map((s) => ({
        id: s.id,
        nome: s.nome,
        descricao: s.descricao ?? undefined,
      }))
    );
    if (editandoId) {
      const registro = await obterRegistroSensacao(editandoId);
      const ids = await obterSensacaoIds(editandoId);
      if (registro) {
        setDataHora(new Date(registro.data_hora));
        setIntensidade(registro.intensidade);
        setDescricao(registro.descricao ?? '');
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

  async function adicionarNovo(nome: string) {
    const novoId = await adicionarSensacao(nome);
    setModalVisivel(false);
    const lista = await listarSensacoes();
    setCatalogo(
      lista.map((s) => ({
        id: s.id,
        nome: s.nome,
        descricao: s.descricao ?? undefined,
      }))
    );
    setSelecionados((prev) => new Set(prev).add(novoId));
  }

  async function salvar() {
    if (selecionados.size === 0) {
      setErroMsg('Selecione ao menos uma sensação.');
      return;
    }
    const dados = {
      data_hora: dataHora.toISOString(),
      intensidade,
      descricao: descricao.trim() || null,
      sensacaoIds: Array.from(selecionados),
    };
    if (editandoId) {
      await atualizarRegistroSensacao(editandoId, dados);
    } else {
      await criarRegistroSensacao(dados);
    }
    Alert.alert('Pronto', 'Registro salvo com sucesso.');
    router.back();
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <DateTimeField valor={dataHora} onChange={setDataHora} />

      <Text variant="labelLarge" style={{ marginTop: 8 }}>
        Sensações (selecione todas que se aplicam)
      </Text>
      <Text variant="bodySmall" style={{ color: '#666', marginBottom: 4 }}>
        Toque no ícone ⓘ para ver como a pessoa costuma descrever cada sensação.
      </Text>
      <CheckboxList itens={catalogo} selecionados={selecionados} onToggle={toggle} />

      <Button
        icon="plus"
        mode="text"
        onPress={() => setModalVisivel(true)}
        style={{ alignSelf: 'flex-start', marginVertical: 8 }}
      >
        Adicionar sensação...
      </Button>

      <IntensitySelector valor={intensidade} onChange={setIntensidade} />

      <TextInput
        label="Observação (opcional)"
        value={descricao}
        onChangeText={setDescricao}
        mode="outlined"
        multiline
        style={{ marginTop: 8 }}
      />

      <Button mode="contained" onPress={salvar} style={{ marginTop: 16 }}>
        Salvar
      </Button>

      <AddItemModal
        visivel={modalVisivel}
        titulo="Nova Sensação"
        comCategoria={false}
        onCancelar={() => setModalVisivel(false)}
        onConfirmar={adicionarNovo}
      />

      <Snackbar visible={!!erroMsg} onDismiss={() => setErroMsg('')} duration={3000}>
        {erroMsg}
      </Snackbar>
    </ScrollView>
  );
}
