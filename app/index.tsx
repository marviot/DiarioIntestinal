import { Redirect } from 'expo-router';
import React from 'react';

// Rota raiz (/): redireciona para a aba de registro, que é a tela inicial.
export default function Index() {
  return <Redirect href="/registro" />;
}
