export const EVENT_DATE = new Date("2026-08-29T15:00:00-05:00");
export const WHATSAPP_NUMBER = "573166284260";
export const VALID_VOTES = ["Azul", "Rosa"];

export function getCountdown(now = new Date()) {
  const remaining = EVENT_DATE.getTime() - now.getTime();
  if (remaining <= 0) return { ended: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  return {
    ended: false,
    days: Math.floor(remaining / 86_400_000),
    hours: Math.floor((remaining % 86_400_000) / 3_600_000),
    minutes: Math.floor((remaining % 3_600_000) / 60_000),
    seconds: Math.floor((remaining % 60_000) / 1_000),
  };
}

export function cleanName(value) {
  return String(value || "").trim().replace(/\s+/g, " ");
}

export function isValidName(value) {
  const name = cleanName(value);
  return name.length >= 2 && name.length <= 50;
}

export function isValidVote(value) {
  return VALID_VOTES.includes(value);
}

export function buildWhatsAppUrl(name, vote) {
  const safeName = cleanName(name);
  if (!isValidName(safeName) || !isValidVote(vote)) throw new Error("Nombre o voto inválido");
  const message = `Hola, soy ${safeName}. Confirmo mi asistencia a la revelación de Cate y Cristian. Mi Voto de Ki es: ${vote}. ¿Me compartes la torre y el apartamento?`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
