// Escala de Bristol (RN003) — descrições e ícones para uso leigo.

export interface TipoBristol {
  tipo: number; // 1..7
  titulo: string;
  descricao: string;
  icone: string; // nome de ícone @expo/vector-icons (MaterialCommunityIcons)
}

export const ESCALA_BRISTOL: TipoBristol[] = [
  {
    tipo: 1,
    titulo: 'Tipo 1 — Caroços duros',
    descricao: 'Pedaços duros e separados, como nozes (difícil de evacuar).',
    icone: 'circle-multiple-outline',
  },
  {
    tipo: 2,
    titulo: 'Tipo 2 — Salsicha encaroçada',
    descricao: 'Em forma de salsicha, porém com grumos.',
    icone: 'food-hot-dog',
  },
  {
    tipo: 3,
    titulo: 'Tipo 3 — Salsicha com rachaduras',
    descricao: 'Como uma salsicha com rachaduras na superfície (normal).',
    icone: 'food-hot-dog',
  },
  {
    tipo: 4,
    titulo: 'Tipo 4 — Salsicha lisa',
    descricao: 'Lisa e macia, como uma salsicha ou cobra (ideal).',
    icone: 'food-hot-dog',
  },
  {
    tipo: 5,
    titulo: 'Tipo 5 — Bolhas macias',
    descricao: 'Pedaços macios com bordas bem definidas (falta de fibras).',
    icone: 'blur',
  },
  {
    tipo: 6,
    titulo: 'Tipo 6 — Pastoso',
    descricao: 'Pedaços fofos e esfarrapados, pastoso (diarreia leve).',
    icone: 'water',
  },
  {
    tipo: 7,
    titulo: 'Tipo 7 — Líquido',
    descricao: 'Totalmente líquido, sem partes sólidas (diarreia).',
    icone: 'water-outline',
  },
];

export function descricaoBristol(tipo: number): string {
  return ESCALA_BRISTOL.find((b) => b.tipo === tipo)?.titulo ?? `Tipo ${tipo}`;
}
