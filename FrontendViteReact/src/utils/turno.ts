// Utilidades para ubicar las ventas de un turno de caja.
//
// Antes los totales se filtraban por `reserva.fecha === hoy`. El turno de
// noche (21:00 a 07:00) cruza la medianoche: las reservas registradas después
// de las 00:00 llevan la fecha del día siguiente y quedaban fuera del cuadre,
// y desde la medianoche el turno abierto ya no se encontraba. Ahora un turno
// va desde su hora de inicio (fecha + turno del cuadre) hasta que se cierra.

interface CuadreTurno {
  colaborador: string;
  fecha: string; // YYYY-MM-DD en que se abrió el turno
  turno: string; // hora de inicio "HH:MM": "07:00", "14:00" o "21:00"
  turnoCerrado?: string | null;
}

interface ReservaTurno {
  colaborador?: string;
  fecha?: string;
  hentrada?: string;
}

const HORA_MS = 60 * 60 * 1000;

// Mañana 07-14 y Tarde 14-21 duran 7 h; Noche 21-07 dura 10 h.
export const duracionTurnoHoras = (turno: string): number => (turno === '21:00' ? 10 : 7);

const aFecha = (fecha?: string, hora?: string): Date | null => {
  if (!fecha || !hora) return null;
  const d = new Date(`${fecha}T${hora.slice(0, 5)}:00`);
  return isNaN(d.getTime()) ? null : d;
};

export const inicioTurno = (c: CuadreTurno): Date | null => aFecha(c.fecha, c.turno);

export const finEsperadoTurno = (c: CuadreTurno): Date | null => {
  const inicio = inicioTurno(c);
  return inicio ? new Date(inicio.getTime() + duracionTurnoHoras(c.turno) * HORA_MS) : null;
};

// Momento en que se cerró el turno. turnoCerrado guarda solo la hora, así que
// si es menor que la de inicio (turno de noche) corresponde al día siguiente.
const cierreTurno = (c: CuadreTurno): Date | null => {
  const inicio = inicioTurno(c);
  const cierre = aFecha(c.fecha, c.turnoCerrado ?? undefined);
  if (!inicio || !cierre) return null;
  return cierre < inicio ? new Date(cierre.getTime() + 24 * HORA_MS) : cierre;
};

// Una reserva es del turno si la registró el mismo colaborador entre el inicio
// del turno y su cierre (o ahora, si sigue abierto). El margen de 1 h cubre
// horas de entrada digitadas unos minutos "en el futuro".
export const reservaEnTurno = (r: ReservaTurno, c: CuadreTurno, ahora: Date = new Date()): boolean => {
  if (r.colaborador !== c.colaborador) return false;
  const inicio = inicioTurno(c);
  const momento = aFecha(r.fecha, r.hentrada);
  if (!inicio || !momento) return false;
  const hasta = c.turnoCerrado ? cierreTurno(c) : new Date(ahora.getTime() + HORA_MS);
  if (!hasta) return false;
  return momento >= inicio && momento <= hasta;
};

export const totalVentasTurno = <R extends ReservaTurno & { valor: number | string }>(
  reservas: R[],
  c: CuadreTurno,
  ahora: Date = new Date(),
): number =>
  reservas
    .filter((r) => reservaEnTurno(r, c, ahora))
    .reduce((sum, r) => sum + (Number(r.valor) || 0), 0);

// Turno abierto más reciente (de un colaborador, o de cualquiera si no se
// indica) que empezó en las últimas 24 h. Reemplaza el filtro por fecha de hoy,
// que dejaba de encontrar el turno de noche después de la medianoche.
export const buscarTurnoAbierto = <C extends CuadreTurno>(
  cuadres: C[],
  colaborador?: string,
  ahora: Date = new Date(),
): C | undefined =>
  cuadres
    .filter((c) => !c.turnoCerrado && (!colaborador || c.colaborador === colaborador))
    .filter((c) => {
      const inicio = inicioTurno(c);
      if (!inicio) return false;
      const desde = ahora.getTime() - inicio.getTime();
      return desde >= -HORA_MS && desde <= 24 * HORA_MS;
    })
    .sort((a, b) => (inicioTurno(b)?.getTime() ?? 0) - (inicioTurno(a)?.getTime() ?? 0))[0];
