import { Picker } from '@react-native-picker/picker';
import React, { useState } from 'react';
import { View } from 'react-native';
import { Button, Modal, Portal, Text, TextInput } from 'react-native-paper';

import { CATEGORIAS_ALIMENTO, CategoriaAlimento } from '../database/types';

interface Props {
  visivel: boolean;
  titulo: string;
  /** Quando true, exibe o seletor de categoria (uso para alimentos). */
  comCategoria: boolean;
  onCancelar: () => void;
  onConfirmar: (nome: string, categoria: CategoriaAlimento) => void;
}

/** Modal para adicionar novo alimento ou sensação ao catálogo (RF007, RF008). */
export default function AddItemModal({
  visivel,
  titulo,
  comCategoria,
  onCancelar,
  onConfirmar,
}: Props) {
  const [nome, setNome] = useState('');
  const [categoria, setCategoria] = useState<CategoriaAlimento>('Outros');

  function confirmar() {
    const limpo = nome.trim();
    if (!limpo) {
      return;
    }
    onConfirmar(limpo, categoria);
    setNome('');
    setCategoria('Outros');
  }

  function cancelar() {
    setNome('');
    setCategoria('Outros');
    onCancelar();
  }

  return (
    <Portal>
      <Modal
        visible={visivel}
        onDismiss={cancelar}
        contentContainerStyle={{
          backgroundColor: 'white',
          margin: 20,
          padding: 20,
          borderRadius: 12,
        }}
      >
        <Text variant="titleMedium" style={{ marginBottom: 12 }}>
          {titulo}
        </Text>
        <TextInput
          label="Nome"
          value={nome}
          onChangeText={setNome}
          mode="outlined"
          autoFocus
        />
        {comCategoria && (
          <View
            style={{
              borderWidth: 1,
              borderColor: '#79747e',
              borderRadius: 4,
              marginTop: 12,
            }}
          >
            <Picker
              selectedValue={categoria}
              onValueChange={(v) => setCategoria(v as CategoriaAlimento)}
            >
              {CATEGORIAS_ALIMENTO.map((c) => (
                <Picker.Item key={c} label={c} value={c} />
              ))}
            </Picker>
          </View>
        )}
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'flex-end',
            gap: 8,
            marginTop: 16,
          }}
        >
          <Button onPress={cancelar}>Cancelar</Button>
          <Button mode="contained" onPress={confirmar} disabled={!nome.trim()}>
            Adicionar
          </Button>
        </View>
      </Modal>
    </Portal>
  );
}
