import React, { useMemo, useState } from 'react';
import { UserPlus, Sparkles, Save, Dices } from 'lucide-react';
import oraculosOficiales from '../../data/oraculos.json';
import { resolverOraculo } from '../../utils/oracleParser.js';
import { RANGOS_DESAFIO } from '../personaje/JuramentosList.jsx';

const CATEGORIAS_PNJ = [
  'El pueblo del Hierro',
  'Los primeros nacidos',
  'Animales',
  'Bestias',
  'Abominaciones',
  'Homebrew'
];

const MAPA_RANGO_ORACULO = {
  'Problemático': 'problematico',
  'Peligroso': 'peligroso',
  'Formidable': 'formidable',
  'Extremo': 'extremo',
  'Épico': 'epico'
};

export default function CreadorPnj({ pnjInicial = null, onGuardar, onCancelar }) {
  const [nombre, setNombre] = useState(
    pnjInicial ? `${pnjInicial.nombre} (Copia)` : ''
  );
  const [categoria, setCategoria] = useState(pnjInicial?.categoria || 'El pueblo del Hierro');
  const [rango, setRango] = useState(pnjInicial?.rango || 'peligroso');
  const [rol, setRol] = useState(pnjInicial?.rol || '');
  const [descripcion, setDescripcion] = useState(pnjInicial?.descripcion || '');
  const [rasgos, setRasgos] = useState(pnjInicial?.rasgos || '');
  const [motivaciones, setMotivaciones] = useState(pnjInicial?.motivaciones || '');
  const [tacticas, setTacticas] = useState(pnjInicial?.tacticas || '');
  const [error, setError] = useState('');

  const mapaOraculos = useMemo(() => {
    const mapa = {};
    oraculosOficiales.forEach((o) => {
      mapa[o.id] = o;
    });
    return mapa;
  }, []);

  const generarConOraculos = () => {
    const tablaNombre =
      Math.random() < 0.5
        ? mapaOraculos['oraculo-nombres-hierro-a']
        : mapaOraculos['oraculo-nombres-hierro-b'];

    const resNombre = resolverOraculo(tablaNombre);
    const resRol = resolverOraculo(mapaOraculos['oraculo-rol-pj']);
    const resDesc = resolverOraculo(mapaOraculos['oraculo-descriptor-pj']);
    const resProp = resolverOraculo(mapaOraculos['oraculo-proposito-pj']);
    const resRango = resolverOraculo(mapaOraculos['oraculo-nivel-desafio']);
    const resTactica = resolverOraculo(mapaOraculos['oraculo-accion-combate']);

    setNombre(resNombre.resultado);
    setCategoria('El pueblo del Hierro');
    setRol(resRol.resultado);
    setRango(MAPA_RANGO_ORACULO[resRango.resultado] || 'peligroso');
    setDescripcion(`${resRol.resultado} del pueblo del Hierro.`);
    setRasgos(resDesc.resultado);
    setMotivaciones(resProp.resultado);
    setTacticas(resTactica.resultado);
    setError('');
  };

  const manejarSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!nombre.trim()) {
      setError('Indica un nombre para el PNJ o criatura.');
      return;
    }

    const nuevoPnj = {
      id: `hb-pnj-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      origen: 'homebrew',
      categoria,
      nombre: nombre.trim(),
      rol: rol.trim(),
      rango,
      descripcion: descripcion.trim(),
      rasgos: rasgos.trim() || 'Sin rasgos especificados.',
      motivaciones: motivaciones.trim() || 'Sin motivaciones especificadas.',
      tacticas: tacticas.trim() || 'Sin tácticas especificadas.'
    };

    onGuardar(nuevoPnj);
  };

  return (
    <form
      onSubmit={manejarSubmit}
      className="rounded-xl border border-ember/40 bg-iron-900/95 p-5 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-300">
          <UserPlus className="w-4 h-4 text-ember" />
          <span>
            {pnjInicial ? 'Clonar y editar PNJ' : 'Creador de PNJ y Criaturas'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={generarConOraculos}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-iron-800 hover:bg-iron-700 text-amber-300 border border-ember/40 text-xs font-semibold cursor-pointer"
          >
            <Dices className="w-3.5 h-3.5" />
            <span>Generar con Oráculos</span>
          </button>

          {onCancelar && (
            <button
              type="button"
              onClick={onCancelar}
              className="text-xs text-iron-400 hover:text-parchment cursor-pointer"
            >
              Cerrar
            </button>
          )}
        </div>
      </div>

      {/* Nombre, Rol, Categoría y Nivel de desafío */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label className="block text-[11px] uppercase tracking-wider text-iron-400 mb-1">
            Nombre *
          </label>
          <input
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Ej: Toran el Tuerto, Lobo Alfa..."
            className="w-full rounded-lg bg-iron-950 border border-iron-700 px-3 py-2 text-xs sm:text-sm text-parchment focus:outline-none focus:border-ember"
          />
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-wider text-iron-400 mb-1">
            Rol / Título (opcional)
          </label>
          <input
            type="text"
            value={rol}
            onChange={(e) => setRol(e.target.value)}
            placeholder="Ej: Líder, Sanador, Mercenario..."
            className="w-full rounded-lg bg-iron-950 border border-iron-700 px-3 py-2 text-xs sm:text-sm text-parchment focus:outline-none focus:border-ember"
          />
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-wider text-iron-400 mb-1">
            Categoría
          </label>
          <select
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
            className="w-full rounded-lg bg-iron-950 border border-iron-700 px-3 py-2 text-xs sm:text-sm text-parchment focus:outline-none focus:border-ember"
          >
            {CATEGORIAS_PNJ.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-wider text-iron-400 mb-1">
            Nivel de desafío
          </label>
          <select
            value={rango}
            onChange={(e) => setRango(e.target.value)}
            className="w-full rounded-lg bg-iron-950 border border-iron-700 px-3 py-2 text-xs sm:text-sm text-parchment focus:outline-none focus:border-ember"
          >
            {Object.entries(RANGOS_DESAFIO).map(([clave, info]) => (
              <option key={clave} value={clave}>
                {info.nombre}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Descripción y Constituyentes del manual */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="block text-[11px] uppercase tracking-wider text-iron-400 mb-1">
            Descripción / Trasfondo
          </label>
          <textarea
            rows={2}
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            placeholder="Quién es, dónde suele encontrarse, relación con la campaña..."
            className="w-full rounded-lg bg-iron-950 border border-iron-700 px-3 py-2 text-xs text-parchment focus:outline-none focus:border-ember resize-none"
          />
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-wider text-iron-400 mb-1">
            Rasgos
          </label>
          <textarea
            rows={2}
            value={rasgos}
            onChange={(e) => setRasgos(e.target.value)}
            placeholder="Aspecto físico, armas, temperamento, cicatrices..."
            className="w-full rounded-lg bg-iron-950 border border-iron-700 px-3 py-2 text-xs text-parchment focus:outline-none focus:border-ember resize-none"
          />
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-wider text-iron-400 mb-1">
            Motivaciones / Propósito
          </label>
          <textarea
            rows={2}
            value={motivaciones}
            onChange={(e) => setMotivaciones(e.target.value)}
            placeholder="Qué desea conseguir o proteger..."
            className="w-full rounded-lg bg-iron-950 border border-iron-700 px-3 py-2 text-xs text-parchment focus:outline-none focus:border-ember resize-none"
          />
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-wider text-iron-400 mb-1">
            Tácticas en combate
          </label>
          <textarea
            rows={2}
            value={tacticas}
            onChange={(e) => setTacticas(e.target.value)}
            placeholder="Cómo lucha o reacciona ante el peligro..."
            className="w-full rounded-lg bg-iron-950 border border-iron-700 px-3 py-2 text-xs text-parchment focus:outline-none focus:border-ember resize-none"
          />
        </div>
      </div>

      {error && (
        <p className="text-xs text-red-300 bg-blood/20 border border-blood/50 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      <div className="flex items-center justify-between gap-2 pt-1">
        <span className="text-[11px] text-iron-500 hidden sm:inline-flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-ember" />
          Se guardará en tu biblioteca Homebrew y se incluirá en tus backups JSON.
        </span>

        <div className="flex gap-2 ml-auto">
          {onCancelar && (
            <button
              type="button"
              onClick={onCancelar}
              className="px-3.5 py-2 rounded-lg bg-iron-800 hover:bg-iron-700 text-xs text-parchment-muted cursor-pointer"
            >
              Cancelar
            </button>
          )}
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-ember hover:bg-amber-600 text-iron-950 font-bold text-xs cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Guardar PNJ</span>
          </button>
        </div>
      </div>
    </form>
  );
}