export interface PrayerComfortQuote {
  text: string;
  source: string;
}

export const PRAYER_COMFORT_QUOTES: PrayerComfortQuote[] = [
  {
    text: "A prece é sempre agradável a Deus, quando ditada pelo coração, pois a intenção é tudo.",
    source: "O Evangelho Segundo o Espiritismo • Cap. XXVII",
  },
  {
    text: "A prece é um orvalho divino que aplaca o calor excessivo das paixões e acalma a dor.",
    source: "O Evangelho Segundo o Espiritismo • Cap. XXVII",
  },
  {
    text: "Pedi, e dar-se-vos-á; buscai, e encontrareis; batei, e abrir-se-vos-á.",
    source: "Evangelho de Mateus • 7:7",
  },
  {
    text: "Quando oramos pelo próximo, acendemos uma lâmpada de amor que ilumina também os nossos passos.",
    source: "Inspiração Espírita • Caridade da Prece",
  },
];

export function getDailyPrayerComfortQuote(): PrayerComfortQuote {
  const now = new Date();
  const dayOfYear = Math.floor(
    (now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24)
  );
  return PRAYER_COMFORT_QUOTES[dayOfYear % PRAYER_COMFORT_QUOTES.length];
}
