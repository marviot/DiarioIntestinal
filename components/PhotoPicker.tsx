import * as ImagePicker from 'expo-image-picker';
import React from 'react';
import { Alert, Image, View } from 'react-native';
import { Button, IconButton, Text } from 'react-native-paper';

import { removerFotoLocal, salvarFotoLocal } from '../utils/fotos';

interface Props {
  fotoUri: string | null;
  onChange: (uri: string | null) => void;
}

/** Captura ou seleção de foto, salva localmente (RF006, RN006). */
export default function PhotoPicker({ fotoUri, onChange }: Props) {
  async function tirarFoto() {
    const permissao = await ImagePicker.requestCameraPermissionsAsync();
    if (!permissao.granted) {
      Alert.alert('Permissão necessária', 'Autorize o acesso à câmera para tirar fotos.');
      return;
    }
    const resultado = await ImagePicker.launchCameraAsync({ quality: 0.6 });
    await processar(resultado);
  }

  async function escolherGaleria() {
    const permissao = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissao.granted) {
      Alert.alert('Permissão necessária', 'Autorize o acesso à galeria para selecionar fotos.');
      return;
    }
    const resultado = await ImagePicker.launchImageLibraryAsync({ quality: 0.6 });
    await processar(resultado);
  }

  async function processar(resultado: ImagePicker.ImagePickerResult) {
    if (resultado.canceled || resultado.assets.length === 0) {
      return;
    }
    const local = await salvarFotoLocal(resultado.assets[0].uri);
    onChange(local);
  }

  async function remover() {
    await removerFotoLocal(fotoUri);
    onChange(null);
  }

  return (
    <View style={{ marginBottom: 8 }}>
      <Text variant="labelLarge" style={{ marginBottom: 4 }}>
        Foto (opcional)
      </Text>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Button mode="outlined" icon="camera" onPress={tirarFoto}>
          Câmera
        </Button>
        <Button mode="outlined" icon="image" onPress={escolherGaleria}>
          Galeria
        </Button>
      </View>
      {fotoUri && (
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8 }}>
          <Image
            source={{ uri: fotoUri }}
            style={{ width: 80, height: 80, borderRadius: 8 }}
          />
          <IconButton icon="delete" onPress={remover} />
        </View>
      )}
    </View>
  );
}
