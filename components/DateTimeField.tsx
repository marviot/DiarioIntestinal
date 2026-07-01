import DateTimePicker from '@react-native-community/datetimepicker';
import React, { useState } from 'react';
import { Platform, View } from 'react-native';
import { Button, Text } from 'react-native-paper';

import { formatarDataHora } from '../utils/datas';

interface Props {
  valor: Date;
  onChange: (data: Date) => void;
}

/** Campo de seleção de data e hora (RN001). */
export default function DateTimeField({ valor, onChange }: Props) {
  const [mostrarData, setMostrarData] = useState(false);
  const [mostrarHora, setMostrarHora] = useState(false);

  function aoMudarData(_event: unknown, data?: Date) {
    setMostrarData(false);
    if (data) {
      const novo = new Date(valor);
      novo.setFullYear(data.getFullYear(), data.getMonth(), data.getDate());
      onChange(novo);
    }
  }

  function aoMudarHora(_event: unknown, data?: Date) {
    setMostrarHora(false);
    if (data) {
      const novo = new Date(valor);
      novo.setHours(data.getHours(), data.getMinutes(), 0, 0);
      onChange(novo);
    }
  }

  return (
    <View style={{ marginBottom: 8 }}>
      <Text variant="labelLarge" style={{ marginBottom: 4 }}>
        Data/Hora
      </Text>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Button
          mode="outlined"
          icon="calendar"
          onPress={() => setMostrarData(true)}
          style={{ flex: 1 }}
        >
          {formatarDataHora(valor.toISOString())}
        </Button>
        <Button mode="outlined" icon="clock-outline" onPress={() => setMostrarHora(true)}>
          Hora
        </Button>
      </View>

      {mostrarData && (
        <DateTimePicker
          value={valor}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          maximumDate={new Date()}
          onChange={aoMudarData}
        />
      )}
      {mostrarHora && (
        <DateTimePicker
          value={valor}
          mode="time"
          is24Hour
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={aoMudarHora}
        />
      )}
    </View>
  );
}
