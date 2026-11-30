import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { calcularLimitesImpulso, IMPULSO_MIN } from '../utils/diceEngine.js';

const STORAGE_KEY = 'ironsworn_pwa_state_v1';

export function crearPersonajeInicial() {
  return {
    nombre: 'Juramentado sin nombre',
    concepto: '',
    equipo: 'Lanza, escudo de madera, capa de viaje raída y cuchillo mellado.',
    caracteristicas: {
      corazon: 3,
      filo: 2,
      hierro: 2,
      mente: 1,
      sombra: 1
    },
    salud: 5,
    entereza: 5,
    suministros: 5,
    impulso: 2,
    xpGanada: 0,
    xpGastada: 0,
    debilidades: {
      herido: false,
      conmocionado: false,
      sinSuministros: false,
      sobrecargado: false,
      mutilado: false,
      corrompido: false,
      maldito: false,
      atormentado: false
    },
    vinculosMarcas: 0,
    vinculosLista: [],
    juramentos: [],
    recursosEquipados: []
  };
}

export function crearCampanaInicial(nombre = 'Crónica de las Tierras del Hierro') {
  return {
    id: `campana-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    nombre,
    creadaEn: new Date().toISOString(),
    personaje: crearPersonajeInicial(),
    diario: [],
    combate: {
      iniciativa: true,
      enemigos: []
    },
    verdades: {}
  };
}

function crearEstadoInicial() {
  const primeraCampana = crearCampanaInicial();
  return {
    version: 1,
    campanaActivaId: primeraCampana.id,
    campanas: [primeraCampana],
    homebrew: {
      oraculos: [],
      recursos: [],
      movimientos: []
    }
  };
}

function cargarEstadoGuardado() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return crearEstadoInicial();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.campanas) || parsed.campanas.length === 0) {
      return crearEstadoInicial();
    }
    return parsed;
  } catch {
    return crearEstadoInicial();
  }
}

const GameContext = createContext(null);

export function GameProvider({ children }) {
  const [estado, setEstado] = useState(cargarEstadoGuardado);
  const [historialTiradas, setHistorialTiradas] = useState([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(estado));
    } catch {
      // Ignorar errores de cuota si el almacenamiento está restringido
    }
  }, [estado]);

  const campanaActiva = useMemo(() => {
    return (
      estado.campanas.find((c) => c.id === estado.campanaActivaId) || estado.campanas[0]
    );
  }, [estado]);

  const personaje = campanaActiva.personaje;
  const limitesImpulso = useMemo(
    () => calcularLimitesImpulso(personaje.debilidades),
    [personaje.debilidades]
  );

  // Actualiza la campaña activa mediante una función transformadora
  const actualizarCampanaActiva = (updater) => {
    setEstado((prev) => ({
      ...prev,
      campanas: prev.campanas.map((c) =>
        c.id === campanaActiva.id ? updater(c) : c
      )
    }));
  };

  // Actualiza el personaje de la campaña activa
  const actualizarPersonaje = (updater) => {
    actualizarCampanaActiva((campana) => ({
      ...campana,
      personaje: updater(campana.personaje)
    }));
  };

  // Ajusta Salud, Entereza o Suministros (0 a 5), respetando bloqueos de condiciones
  const ajustarMedidor = (campo, delta) => {
    actualizarPersonaje((pj) => {
      const bloqueos = {
        salud: pj.debilidades.herido,
        entereza: pj.debilidades.conmocionado,
        suministros: pj.debilidades.sinSuministros
      };
      if (delta > 0 && bloqueos[campo]) {
        return pj;
      }
      const nuevoValor = Math.min(5, Math.max(0, pj[campo] + delta));
      return { ...pj, [campo]: nuevoValor };
    });
  };

  // Ajusta el Impulso respetando el mínimo (-6) y el máximo dinámico según debilidades
  const ajustarImpulso = (delta) => {
    actualizarPersonaje((pj) => {
      const { max } = calcularLimitesImpulso(pj.debilidades);
      const nuevoValor = Math.min(max, Math.max(IMPULSO_MIN, pj.impulso + delta));
      return { ...pj, impulso: nuevoValor };
    });
  };

  // Restablece el impulso al valor inicial (por ejemplo, tras aprovechar el impulso)
  const restablecerImpulso = () => {
    actualizarPersonaje((pj) => {
      const { inicial } = calcularLimitesImpulso(pj.debilidades);
      return { ...pj, impulso: inicial };
    });
  };

  // Alterna una debilidad y ajusta el impulso actual si excede el nuevo máximo
  const alternarDebilidad = (clave) => {
    actualizarPersonaje((pj) => {
      const nuevasDebilidades = {
        ...pj.debilidades,
        [clave]: !pj.debilidades[clave]
      };
      const { max } = calcularLimitesImpulso(nuevasDebilidades);
      return {
        ...pj,
        debilidades: nuevasDebilidades,
        impulso: Math.min(pj.impulso, max)
      };
    });
  };

  // Agrega una entrada al diario de sesión de la campaña activa
  const agregarEntradaDiario = ({ tipo = 'nota', titulo = '', texto = '' }) => {
    if (!texto.trim() && !titulo.trim()) return;
    const entrada = {
      id: `diario-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      fecha: new Date().toISOString(),
      tipo,
      titulo: titulo.trim(),
      texto: texto.trim()
    };
    actualizarCampanaActiva((campana) => ({
      ...campana,
      diario: [entrada, ...(campana.diario || [])]
    }));
  };

  // Registra una tirada en el historial de sesión (máximo 20 recientes)
  const registrarTirada = (tirada) => {
    setHistorialTiradas((prev) => [tirada, ...prev].slice(0, 20));
  };

  const actualizarUltimaTirada = (tiradaActualizada) => {
    setHistorialTiradas((prev) =>
      prev.map((t) => (t.id === tiradaActualizada.id ? tiradaActualizada : t))
    );
  };

  // Gestión de campañas múltiples
  const crearNuevaCampana = (nombre) => {
    const nueva = crearCampanaInicial(nombre || 'Nueva Crónica');
    setEstado((prev) => ({
      ...prev,
      campanaActivaId: nueva.id,
      campanas: [nueva, ...prev.campanas]
    }));
  };

  const seleccionarCampana = (id) => {
    setEstado((prev) => ({ ...prev, campanaActivaId: id }));
  };

  // Actualización del taller Homebrew (oráculos, recursos, movimientos)
  const actualizarHomebrew = (updater) => {
    setEstado((prev) => ({
      ...prev,
      homebrew: updater(prev.homebrew)
    }));
  };

  // Importación modular desde jsonBackup.js
  const importarPaquete = (paquete) => {
    if (paquete.tipo === 'todo') {
      setEstado(paquete.datos);
      return 'Respaldo total restaurado correctamente.';
    }

    if (paquete.tipo === 'campana') {
      const importada = {
        ...paquete.datos,
        id: `campana-${Date.now()}`
      };
      setEstado((prev) => ({
        ...prev,
        campanaActivaId: importada.id,
        campanas: [importada, ...prev.campanas]
      }));
      return `Campaña «${importada.nombre}» importada y activada.`;
    }

    if (paquete.tipo === 'homebrew') {
      const { oraculos = [], recursos = [], movimientos = [] } = paquete.datos;
      setEstado((prev) => {
        const fusionar = (actuales, nuevos) => {
          const ids = new Set(actuales.map((item) => item.id));
          return [...actuales, ...nuevos.filter((item) => !ids.has(item.id))];
        };
        return {
          ...prev,
          homebrew: {
            oraculos: fusionar(prev.homebrew.oraculos, oraculos),
            recursos: fusionar(prev.homebrew.recursos, recursos),
            movimientos: fusionar(prev.homebrew.movimientos, movimientos)
          }
        };
      });
      return 'Contenido Homebrew importado y fusionado correctamente.';
    }

    throw new Error('Tipo de respaldo no reconocido.');
  };

  const valor = {
    estado,
    campanaActiva,
    personaje,
    limitesImpulso,
    historialTiradas,
    actualizarCampanaActiva,
    actualizarPersonaje,
    ajustarMedidor,
    ajustarImpulso,
    restablecerImpulso,
    alternarDebilidad,
    agregarEntradaDiario,
    registrarTirada,
    actualizarUltimaTirada,
    crearNuevaCampana,
    seleccionarCampana,
    actualizarHomebrew,
    importarPaquete
  };

  return <GameContext.Provider value={valor}>{children}</GameContext.Provider>;
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) {
    throw new Error('useGame debe usarse dentro de un GameProvider.');
  }
  return ctx;
}