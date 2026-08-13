import test from "node:test";
import assert from "node:assert/strict";
import { buildWhatsAppUrl, cleanName, getCountdown, isValidName } from "../src/lib.js";

test("normaliza y valida nombres", () => {
  assert.equal(cleanName("  Ana   María  "), "Ana María");
  assert.equal(isValidName("A"), false);
  assert.equal(isValidName("Ana"), true);
});

test("calcula la cuenta regresiva en la hora de Colombia", () => {
  assert.deepEqual(getCountdown(new Date("2026-08-28T15:00:00-05:00")), { ended: false, days: 1, hours: 0, minutes: 0, seconds: 0 });
});

test("evita valores negativos después del evento", () => {
  assert.deepEqual(getCountdown(new Date("2026-08-30T10:00:00-05:00")), { ended: true, days: 0, hours: 0, minutes: 0, seconds: 0 });
});

test("genera el mensaje de WhatsApp con nombre y voto", () => {
  const url = buildWhatsAppUrl("Ana María", "Rosa");
  assert.match(url, /^https:\/\/wa\.me\/573166284260\?text=/);
  assert.equal(decodeURIComponent(url.split("?text=")[1]), "Hola, soy Ana María. Confirmo mi asistencia a la revelación de Cate y Cristian. Mi Voto de Ki es: Rosa. ¿Me compartes la torre y el apartamento?");
});

test("rechaza votos desconocidos", () => {
  assert.throws(() => buildWhatsAppUrl("Ana", "Verde"), /inválido/);
});
