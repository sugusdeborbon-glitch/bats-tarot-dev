/**
 * BATS Tarot — Asesor de Tirada (motor local determinista)
 * Propone la ESTRUCTURA de una tirada BATS (RWS) a partir de lo que la
 * persona desea conocer. No tira cartas, no interpreta y no predice.
 * No decide invertidas, Comodín ni mazo: eso es de la persona en la app.
 * La quintaesencia es del motor BATS al tirar (reducción teosófica 1-22).
 * Expone en window.BATS.asesor.
 */
(function () {
  "use strict";

  var MAX_POS = 15;
  var MAX_POS_LEN = 120;
  var MAX_TITULO = 60;
  var MAX_DESC = 200;
  var MAX_NOTA = 240;

  /* ── Plantillas: "Nombre — ¿Pregunta?" ───────────────────── */
  var FINAL_BASE = "Lo que abre camino — ¿Qué paso favorece una acción consciente?";

  var PLANTILLAS = {
    base: {
      titulo: "Exploración de la situación",
      nota: "Cuatro posiciones para mirar lo que ocurre, lo que condiciona, tu recurso y el paso que abre camino.",
      pos: [
        "Lo que está ocurriendo — ¿Qué energía muestra el tarot sobre esta situación?",
        "Lo que condiciona — ¿Qué está influyendo y no se está viendo con claridad?",
        "El recurso disponible — ¿Qué capacidad tienes o puedes activar?",
        FINAL_BASE
      ]
    },
    vinculo: {
      titulo: "Claridad en el vínculo",
      nota: "Cuatro posiciones para mirar tu lugar, la otra parte, la dinámica entre ambos y lo que abre camino.",
      pos: [
        "Mi lugar en el vínculo — ¿Qué energía aporto?",
        "La otra parte — ¿Qué energía muestra su postura?",
        "La dinámica del vínculo — ¿Qué se mueve entre ambos?",
        "Lo que abre camino — ¿Qué actitud consciente conviene favorecer?"
      ]
    },
    trabajo: {
      titulo: "Claridad en lo laboral",
      nota: "Cuatro posiciones para mirar la situación, lo que pesa, tu recurso y la acción que favorece las próximas horas o días.",
      pos: [
        "Situación actual — ¿Qué energía rodea este asunto laboral?",
        "Lo que pesa — ¿Qué patrón o actitud desgasta?",
        "El recurso disponible — ¿Con qué apoyo cuento?",
        "Lo que abre camino — ¿Qué acción consciente favorece las próximas horas o días?"
      ]
    },
    decision: {
      titulo: "Claridad en la decisión",
      nota: "Cuatro posiciones para mirar lo que está en juego, lo que aporta cada dirección y el criterio que favorece decidir con conciencia.",
      pos: [
        "Lo que está en juego — ¿Qué energía hay en el centro de esta decisión?",
        "Lo que aporta una dirección — ¿Qué energía muestra avanzar?",
        "Lo que aporta la otra — ¿Qué energía muestra esperar o elegir distinto?",
        "Lo que abre camino — ¿Qué criterio favorece una decisión consciente?"
      ]
    },
    bloqueo: {
      titulo: "Comprender el bloqueo",
      nota: "Cuatro posiciones para mirar lo que ocurre, el patrón que sostiene el bloqueo, lo que no se ve y el movimiento posible.",
      pos: [
        "Lo que ocurre — ¿Qué energía describe la situación?",
        "El bloqueo — ¿Qué patrón lo sostiene?",
        "Lo que no veo — ¿Qué aspecto pide ser reconocido?",
        "Lo que abre camino — ¿Qué movimiento consciente es posible en las próximas horas o días?"
      ]
    },
    proceso: {
      titulo: "Proceso personal",
      nota: "Cuatro posiciones para mirar la situación, la enseñanza, la comprensión que pide asentarse y el paso consciente que la integra.",
      pos: [
        "La situación — ¿Qué está ocurriendo?",
        "La enseñanza — ¿Qué muestra esta experiencia?",
        "La integración — ¿Qué comprensión pide asentarse?",
        "Lo que abre camino — ¿Qué paso consciente favorece esta integración?"
      ]
    },
    oportunidad: {
      titulo: "Explorar la oportunidad",
      nota: "Cuatro posiciones para mirar tu lugar, lo que ofrece la oportunidad, lo que pide de ti y la acción consciente que conviene favorecer.",
      pos: [
        "Mi lugar — ¿Qué energía traigo ante esta oportunidad?",
        "La oportunidad — ¿Qué muestra esta posibilidad?",
        "Lo que pide de mí — ¿Qué disposición conviene cultivar?",
        "Lo que abre camino — ¿Qué acción consciente conviene favorecer?"
      ]
    },
    ciclo: {
      titulo: "Cierre y nuevo ciclo",
      nota: "Cuatro posiciones para mirar lo que termina, lo que queda, lo que pide atención y lo que favorece el nuevo ciclo.",
      pos: [
        "Lo que termina — ¿Qué energía pide cerrarse?",
        "Lo que queda — ¿Qué aprendizaje sostiene el cierre?",
        "Lo que pide atención — ¿Qué aspecto pide ser reconocido?",
        "Lo que abre camino — ¿Qué disposición favorece el nuevo ciclo?"
      ]
    },
    matiz: {
      titulo: "Matiz de la situación",
      nota: "La consulta pedía una predicción o un sí/no. Se ajustó para mirar la energía de la situación y lo que favorece una acción consciente.",
      pos: [
        "Lo que favorece — ¿Qué energía acompaña a favor de esta situación?",
        "Lo que tensiona — ¿Qué energía pide atención o dificulta el paso?",
        "El recurso disponible — ¿Qué capacidad puedes activar ahora?",
        "Lo que abre camino — ¿Qué paso favorece una acción consciente en las próximas horas o días?"
      ]
    }
  };

  /* Dimensiones extra para cuando la persona pide más cartas que la plantilla. */
  var EXTRAS = [
    "Lo que se mueve en el fondo — ¿Qué energía más profunda sostiene esta situación?",
    "Lo que pide atención — ¿Qué aspecto no estás mirando todavía?",
    "El apoyo disponible — ¿Qué personas o recursos pueden sumar?",
    "Lo que ya sabes — ¿Qué comprensión está esperando ser escuchada?",
    "La resistencia — ¿Qué te frena a dar el paso?",
    "La expectativa — ¿Qué esperas de esta situación y cuánto pesa?",
    "El contexto — ¿Qué alrededor influye y no depende de ti?",
    "Lo que puedes soltar — ¿Qué carga dejas de necesitar?",
    "El aprendizaje cercano — ¿Qué enseñanza asoma ya en los próximos días?",
    "La medida justa — ¿Qué equilibrio conviene cuidar?",
    "La confianza disponible — ¿Qué en ti puedes sostener este proceso?"
  ];

  var FINAL_EXTRAS = "Lo que abre camino — ¿Qué paso favorece una acción consciente en las próximas horas o días?";

  /* Palabras clave por familia (texto normalizado: minúsculas, sin tildes). */
  var CLAVES = [
    ["trabajo", ["trabajo", "laboral", "empleo", "empresa", "negocio", "proyecto", "emprendimiento", "carrera", "puesto", "sueldo", "salario", "cliente", "ascenso", "entrevista", "renuncia", "renunciar", "despido", "oposicion", "curro", "jefe", "jefa"]],
    ["vinculo", ["relacion", "pareja", "novio", "novia", "expareja", "amor", "vinculo", "matrimonio", "amistad", "amigo", "amiga", "familia", "madre", "padre", "hermano", "hermana", "hijo", "hija", "companer", "socio", "equipo", "me quiere", "siente por mi", "entre nosotros", "conflicto"]],
    ["decision", ["decision", "decidir", "elegir", "opcion", "duda", "no se que hacer", "me conviene", "cambiar", "quedarme", "irme", "aceptar", "rechazar", "dos caminos", "disyuntiva", "deberia", "alternativa"]],
    ["bloqueo", ["bloqueo", "bloquead", "atascad", "estancad", "no puedo avanzar", "no se que me pasa", "confusion", "confundid", "paralisis", "sin rumbo", "freno", "miedo", "parado"]],
    ["proceso", ["aprendizaje", "aprender", "proceso", "crecimiento", "conocerme", "espiritual", "proposito", "alma", "evolucion", "interior", "perdon", "sanar", "mi camino", "quien soy", "autoconocimiento"]],
    ["oportunidad", ["oportunidad", "posibilidad", "nueva etapa", "empezar", "iniciar", "lanzar", "se abre"]],
    ["ciclo", ["cierre", "cerrar", "ciclo", "termina", "final", "soltar", "despedida", "cambio de etapa", "transicion", "mudanza", "dejar atras"]]
  ];

  /* Patrones de consulta predictiva o de si/no. */
  var RE_PREDICTIVA = /\b(va a|van a|volvera|me llamara|me ira bien|ira bien|saldra bien|me va a|voy a aprobar|me toca|sere|sera|seran|tendre exito|me ira mal|me va)\b/;

  /* Nombres de cartas y palos: una propuesta no debe nombrar cartas. */
  var RE_CARTA = /\b(el loco|el mago|la sacerdotisa|la emperatriz|el emperador|el hierofante|el sumo sacerdote|los enamorados|el carro|la justicia|el ermitano|la rueda de la fortuna|la fuerza|el colgado|la muerte|la templanza|el diablo|la torre|la estrella|la luna|el sol|el juicio|el mundo|as de copas|as de bastos|as de espadas|as de oros|de copas|de bastos|de espadas|de oros)\b/;

  /* Lenguaje absoluto o predictivo no permitido en posiciones. */
  var RE_ABSOLUTO = /\b(100%|siempre|nunca|garantizado|destino|va a pasar|inevitable|debes|tienes que|tiene que)\b/;

  function normalizarTexto(s) {
    var t = String(s == null ? "" : s).toLowerCase();
    try { t = t.normalize("NFD").replace(/[\u0300-\u036f]/g, ""); } catch (e) {}
    return t.replace(/\s+/g, " ").trim();
  }

  function recortar(s, max) {
    var t = String(s == null ? "" : s).replace(/\s+/g, " ").trim();
    return t.length > max ? t.slice(0, max) : t;
  }

  function esPredictiva(textoNorm) {
    return RE_PREDICTIVA.test(textoNorm);
  }

  function familiaDe(textoNorm) {
    for (var i = 0; i < CLAVES.length; i++) {
      var fam = CLAVES[i][0], claves = CLAVES[i][1];
      for (var j = 0; j < claves.length; j++) {
        if (textoNorm.indexOf(claves[j]) !== -1) return fam;
      }
    }
    return "base";
  }

  /* Ajusta la lista de posiciones al número pedido (1-15).
     Si se pide menos, conserva el inicio y la última (acción).
     Si se pide más, añade dimensiones extra antes de la última. */
  function ajustarCant(pos, cant) {
    var arr = pos.slice();
    if (cant < 1) cant = 1;
    if (cant > MAX_POS) cant = MAX_POS;
    if (arr.length === cant) return arr;
    if (cant === 1) {
      var ult = arr[arr.length - 1] || FINAL_BASE;
      return [ult];
    }
    if (cant < arr.length) {
      var cabeza = arr.slice(0, cant - 1);
      var cierre = arr[arr.length - 1] || FINAL_BASE;
      return cabeza.concat([cierre]);
    }
    var extra = EXTRAS.slice();
    var out = arr.slice();
    var final = out.pop() || FINAL_EXTRAS;
    var idx = 0;
    while (out.length < cant - 1 && idx < extra.length) {
      if (out.indexOf(extra[idx]) === -1) out.push(extra[idx]);
      idx++;
    }
    while (out.length < cant - 1) out.push("Aspecto complementario — ¿Qué más conviene mirar sobre esta consulta?");
    out.push(final);
    return out.slice(0, cant);
  }

  /**
   * Genera una propuesta local determinista.
   * @param {string} texto  lo que la persona desea conocer.
   * @param {number} [n]    número de cartas pedido (1-15); 0 o vacío = automático.
   */
  function generarPropuesta(texto, n) {
    var original = String(texto == null ? "" : texto).replace(/\s+/g, " ").trim();
    var norm = normalizarTexto(original);
    var predictiva = esPredictiva(norm);
    var fam = predictiva ? "matiz" : familiaDe(norm);
    var tpl = PLANTILLAS[fam] || PLANTILLAS.base;
    var pedido = parseInt(n, 10);
    var auto = !(pedido >= 1 && pedido <= MAX_POS);
    var cant = auto ? tpl.pos.length : pedido;
    var pos = ajustarCant(tpl.pos, cant);
    var titulo = recortar(tpl.titulo, MAX_TITULO);
    if (!auto) titulo = recortar(titulo + " · " + cant + (cant === 1 ? " carta" : " cartas"), MAX_TITULO);
    return {
      titulo: titulo,
      cant: pos.length,
      posiciones: pos,
      descripcion: recortar(original, MAX_DESC),
      nota: recortar(tpl.nota, MAX_NOTA),
      fue_reformulada: predictiva,
      pregunta_sugerida: predictiva ? "¿Qué energía rodea esta situación y qué conviene comprender para decidir con claridad?" : "",
      origen: "local"
    };
  }

  function contieneCartaOAbsoluto(s) {
    var norm = normalizarTexto(s);
    return RE_CARTA.test(norm) || RE_ABSOLUTO.test(norm);
  }

  /**
   * Valida y normaliza la respuesta JSON de la IA con el mismo contrato que
   * usa el motor local. Devuelve null si la respuesta no sirve.
   * @param {*} obj      objeto parseado de la IA.
   * @param {string} texto  consulta original de la persona.
   * @param {number} [n]    número de cartas pedido (1-15); 0 o vacío = automático.
   */
  function validarPropuesta(obj, texto, n) {
    if (!obj || typeof obj !== "object" || Array.isArray(obj)) return null;
    if (obj.error) return null;
    if (!Array.isArray(obj.posiciones)) return null;
    var pos = [];
    for (var i = 0; i < obj.posiciones.length && pos.length < MAX_POS; i++) {
      var raw = obj.posiciones[i];
      if (typeof raw !== "string") continue;
      var t = recortar(raw, MAX_POS_LEN);
      if (!t) continue;
      if (contieneCartaOAbsoluto(t)) return null;
      pos.push(t);
    }
    if (!pos.length) return null;
    var pedido = parseInt(n, 10);
    var auto = !(pedido >= 1 && pedido <= MAX_POS);
    var cant = parseInt(obj.cant, 10);
    if (!(cant >= 1)) cant = pos.length;
    if (cant > MAX_POS) cant = MAX_POS;
    if (!auto) cant = pedido;
    pos = ajustarCant(pos, cant);
    var titulo = recortar(obj.titulo, 100);
    if (titulo && contieneCartaOAbsoluto(titulo)) return null;
    if (!titulo) titulo = "Tirada del Asesor";
    var desc = recortar(texto, MAX_DESC);
    var nota = recortar(obj.nota, MAX_NOTA);
    var reform = obj.fue_reformulada === true;
    var sugerida = reform ? recortar(obj.pregunta_sugerida, MAX_DESC) : "";
    return {
      titulo: titulo,
      cant: pos.length,
      posiciones: pos,
      descripcion: desc,
      nota: nota,
      fue_reformulada: reform,
      pregunta_sugerida: sugerida,
      origen: "ia"
    };
  }

  window.BATS = window.BATS || {};
  window.BATS.asesor = {
    generarPropuesta: generarPropuesta,
    validarPropuesta: validarPropuesta
  };
})();
