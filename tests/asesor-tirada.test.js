/**
 * BATS Tarot — Asesor de Tirada (motor local y validador)
 * Carga el módulo real `js/asesor-tirada.js` y comprueba comportamiento.
 */
import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), "..");
let asesor = null;

beforeAll(() => {
  const ventana = {};
  const src = readFileSync(resolve(RAIZ, "js", "asesor-tirada.js"), "utf8");
  new Function("window", src)(ventana);
  asesor = ventana.BATS.asesor;
});

describe("Asesor — motor local determinista", () => {
  it("una consulta de vínculo da una propuesta válida de 4 posiciones", () => {
    const p = asesor.generarPropuesta("Quiero entender qué pasa en mi relación de pareja", 0);
    expect(p.cant).toBe(4);
    expect(p.posiciones).toHaveLength(4);
    expect(p.titulo).toMatch(/vínculo/i);
    expect(p.fue_reformulada).toBe(false);
    p.posiciones.forEach((s) => expect(s.length).toBeLessThanOrEqual(120));
  });

  it("es determinista: misma consulta y mismo número => misma propuesta", () => {
    const a = asesor.generarPropuesta("¿Qué hago con mi trabajo?", 0);
    const b = asesor.generarPropuesta("¿Qué hago con mi trabajo?", 0);
    expect(a).toEqual(b);
  });

  it("respeta el número de cartas pedido (menos, más y 1)", () => {
    const p2 = asesor.generarPropuesta("Quiero comprender mi trabajo", 2);
    expect(p2.cant).toBe(2);
    expect(p2.posiciones).toHaveLength(2);
    expect(p2.posiciones[1]).toMatch(/^Lo que abre camino/);
    const p7 = asesor.generarPropuesta("Quiero comprender mi trabajo", 7);
    expect(p7.cant).toBe(7);
    expect(p7.posiciones).toHaveLength(7);
    expect(p7.posiciones[6]).toMatch(/^Lo que abre camino/);
    const p1 = asesor.generarPropuesta("Quiero comprender mi trabajo", 1);
    expect(p1.cant).toBe(1);
    expect(p1.posiciones).toHaveLength(1);
    const p15 = asesor.generarPropuesta("Quiero comprender mi trabajo", 15);
    expect(p15.cant).toBe(15);
    expect(p15.posiciones).toHaveLength(15);
  });

  it("reformula una consulta predictiva o de sí/no en tirada de matiz", () => {
    const p = asesor.generarPropuesta("¿Me va a volver a llamar?", 0);
    expect(p.fue_reformulada).toBe(true);
    expect(p.pregunta_sugerida.length).toBeGreaterThan(0);
    expect(p.posiciones[0]).toMatch(/^Lo que favorece/);
    expect(asesor.generarPropuesta("¿Me va a volver a llamar?", 0)).toEqual(p);
  });

  it("la última posición abre camino (acción consciente) en todas las familias", () => {
    const consultas = [
      "Quiero entender mi relación",
      "Duda sobre mi trabajo",
      "No sé qué decidir",
      "Me siento bloqueado",
      "Quiero aprender de esta experiencia",
      "Se abre una oportunidad",
      "Un cierre de ciclo",
      "Algo que no sé cómo nombrar"
    ];
    consultas.forEach((q) => {
      const p = asesor.generarPropuesta(q, 0);
      expect(p.posiciones[p.posiciones.length - 1]).toMatch(/abre camino|acción consciente/i);
    });
  });
});

describe("Asesor — validador de la respuesta de la IA", () => {
  it("acepta una propuesta correcta y la normaliza", () => {
    const p = asesor.validarPropuesta(
      {
        titulo: "Claridad en la decisión laboral",
        cant: 4,
        posiciones: [
          "Situación actual — ¿Qué energía describe hoy tu situación laboral?",
          "Lo que condiciona — ¿Qué factor pesa y no estás mirando con claridad?",
          "El recurso disponible — ¿Qué capacidad tuya puedes activar ahora?",
          "Lo que abre camino — ¿Qué paso favorece una decisión consciente?"
        ],
        subset: "mayores",
        inv: true,
        comodin: true,
        descripcion: "texto ignorado",
        nota: "Cuatro posiciones.",
        fue_reformulada: false,
        pregunta_sugerida: ""
      },
      "Quiero comprender qué está pasando en mi trabajo y qué puedo hacer.",
      0
    );
    expect(p).not.toBeNull();
    expect(p.origen).toBe("ia");
    expect(p.cant).toBe(4);
    expect(p.descripcion).toContain("trabajo");
  });

  it("rechaza respuestas inválidas, con cartas nombradas o lenguaje absoluto", () => {
    expect(asesor.validarPropuesta(null, "x", 0)).toBeNull();
    expect(asesor.validarPropuesta({}, "x", 0)).toBeNull();
    expect(asesor.validarPropuesta({ posiciones: [] }, "x", 0)).toBeNull();
    expect(asesor.validarPropuesta({ error: "PREGUNTA_VACIA" }, "x", 0)).toBeNull();
    expect(
      asesor.validarPropuesta({ titulo: "T", cant: 1, posiciones: ["El Mago — ¿Qué muestra?"] }, "x", 0)
    ).toBeNull();
    expect(
      asesor.validarPropuesta({ titulo: "T", cant: 1, posiciones: ["Siempre favorable — ¿Qué energía hay?"] }, "x", 0)
    ).toBeNull();
  });

  it("aplica el número pedido por la persona aunque la IA devuelva otro", () => {
    const base = {
      titulo: "T",
      cant: 5,
      posiciones: ["A — ¿Q1?", "B — ¿Q2?", "C — ¿Q3?", "D — ¿Q4?", "E — ¿Q5?"]
    };
    const p = asesor.validarPropuesta(base, "consulta", 3);
    expect(p.cant).toBe(3);
    expect(p.posiciones).toHaveLength(3);
    expect(p.posiciones[2]).toMatch(/^E/);
  });
});
