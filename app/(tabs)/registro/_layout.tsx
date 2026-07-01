import { Stack } from 'expo-router';
import React from 'react';

export default function RegistroLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: '#6200ee' },
        headerTintColor: '#fff',
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Registrar' }} />
      <Stack.Screen name="alimentos" options={{ title: 'Registrar Alimento' }} />
      <Stack.Screen name="sensacoes" options={{ title: 'Registrar Sensação' }} />
      <Stack.Screen name="fezes" options={{ title: 'Estado das Fezes' }} />
    </Stack>
  );
}
