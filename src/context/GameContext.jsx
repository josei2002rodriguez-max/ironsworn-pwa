import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { calcularLimitesImpulso, IMPULSO_MIN } from '../utils/diceEngine.js';

const STORAGE_KEY = 'ironsworn_pwa_state_v1';

export function crearPersonajeInicial() {
  return {
    nombre: 'Juramentado sin nombre',
    foto: '',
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
    aliados: [],
    diario: [],
    combate: {
      iniciativa: true,
      enemigos: [],
      aliadosActivos: []
    },
    verdades: {}
  };
}

function normalizarCampana(campana) {
  const basePj = crearPersonajeInicial();
  return {
    ...campana,
    aliados: Array.isArray(campana?.aliados) ? campana.aliados : [],
    diario: Array.isArray(campana?.diario) ? campana.diario : [],
    verdades: campana?.verdades || {},
    combate: {
      iniciativa: campana?.combate?.iniciativa ?? true,
      enemigos: Array.isArray(campana?.combate?.enemigos) ? campana.combate.enemigos : [],
      aliadosActivos: Array.isArray(campana?.combate?.aliadosActivos)
        ? campana.combate.aliadosActivos
        : []
    },
    personaje: {
      ...basePj,
      ...(campana?.personaje || {}),
      foto: campana?.personaje?.foto || '',
      caracteristicas: {
        ...basePj.caracteristicas,
        ...(campana?.personaje?.caracteristicas || {})
      },
      debilidades: {
        ...basePj.debilidades,
        ...(campana?.personaje?.debilidades || {})
      },
      vinculosLista: Array.isArray(campana?.personaje?.vinculosLista)
        ? campana.personaje.vinculosLista
        : [],
      juramentos: Array.isArray(campana?.personaje?.juramentos)
        ? campana.personaje.juramentos
        : [],
      recursosEquipados: Array.isArray(campana?.personaje?.recursosEquipados)
        ? campana.personaje.recursosEquipados
        : []
    }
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
      movimientos: [],
      pnjs: []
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
    return {
      ...parsed,
      campanas: parsed.campanas.map(normalizarCampana),
      homebrew: {
        oraculos: parsed.homebrew?.oraculos || [],
        recursos: parsed.homebrew?.recursos || [],
        movimientos: parsed.homebrew?.movimientos || [],
        pnjs: parsed.homebrew?.pnjs || []
      }
    };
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

  const actualizarCampanaActiva = (updater) => {
    setEstado((prev) => ({
      ...prev,
      campanas: prev.campanas.map((c) =>
        c.id === campanaActiva.id ? updater(c) : c
      )
    }));
  };

  const actualizarPersonaje = (updater) => {
    actualizarCampanaActiva((campana) => ({
      ...campana,
      personaje: updater(campana.personaje)
    }));
  };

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

  const ajustarImpulso = (delta) => {
    actualizarPersonaje((pj) => {
      const { max } = calcularLimitesImpulso(pj.debilidades);
      const nuevoValor = Math.min(max, Math.max(IMPULSO_MIN, pj.impulso + delta));
      return { ...pj, impulso: nuevoValor };
    });
  };

  const restablecerImpulso = () => {
    actualizarPersonaje((pj) => {
      const { inicial } = calcularLimitesImpulso(pj.debilidades);
      return { ...pj, impulso: inicial };
    });
  };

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

  const registrarTirada = (tirada) => {
    setHistorialTiradas((prev) => [tirada, ...prev].slice(0, 20));
  };

  const actualizarUltimaTirada = (tiradaActualizada) => {
    setHistorialTiradas((prev) =>
      prev.map((t) => (t.id === tiradaActualizada.id ? tiradaActualizada : t))
    );
  };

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

  const actualizarHomebrew = (updater) => {
    setEstado((prev) => ({
      ...prev,
      homebrew: updater({
        oraculos: prev.homebrew?.oraculos || [],
        recursos: prev.homebrew?.recursos || [],
        movimientos: prev.homebrew?.movimientos || [],
        pnjs: prev.homebrew?.pnjs || []
      })
    }));
  };

  const importarPaquete = (paquete) => {
    if (paquete.tipo === 'todo') {
      const datos = paquete.datos;
      setEstado({
        ...datos,
        campanas: (datos.campanas || []).map(normalizarCampana),
        homebrew: {
          oraculos: datos.homebrew?.oraculos || [],
          recursos: datos.homebrew?.recursos || [],
          movimientos: datos.homebrew?.movimientos || [],
          pnjs: datos.homebrew?.pnjs || []
        }
      });
      return 'Respaldo total restaurado correctamente.';
    }

    if (paquete.tipo === 'campana') {
      const importada = normalizarCampana({
        ...paquete.datos,
        id: `campana-${Date.now()}`
      });
      setEstado((prev) => ({
        ...prev,
        campanaActivaId: importada.id,
        campanas: [importada, ...prev.campanas]
      }));
      return `Campaña «${importada.nombre}» importada y activada.`;
    }

    if (paquete.tipo === 'homebrew') {
      const { oraculos = [], recursos = [], movimientos = [], pnjs = [] } = paquete.datos;
      setEstado((prev) => {
        const fusionar = (actuales = [], nuevos = []) => {
          const ids = new Set(actuales.map((item) => item.id));
          return [...actuales, ...nuevos.filter((item) => !ids.has(item.id))];
        };
        return {
          ...prev,
          homebrew: {
            oraculos: fusionar(prev.homebrew?.oraculos, oraculos),
            recursos: fusionar(prev.homebrew?.recursos, recursos),
            movimientos: fusionar(prev.homebrew?.movimientos, movimientos),
            pnjs: fusionar(prev.homebrew?.pnjs, pnjs)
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