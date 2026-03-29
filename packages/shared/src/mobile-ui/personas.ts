export const mobileDensity = {
  patient: {
    inlineGap: 8,
    sectionGap: 32,
    screenGap: 24,
    cardPadding: 20,
  },
  staff: {
    inlineGap: 8,
    sectionGap: 24,
    screenGap: 16,
    cardPadding: 16,
  },
} as const;

export const mobilePersonas = {
  patient: {
    accent: '#0ea5e9',
    background: '#ffffff',
    surface: '#eff6ff',
    emphasis: 'calm',
    density: mobileDensity.patient,
  },
  staff: {
    accent: '#2563eb',
    background: '#f9fafb',
    surface: '#f3f4f6',
    emphasis: 'operational',
    density: mobileDensity.staff,
  },
} as const;

export type MobilePersona = keyof typeof mobilePersonas;
