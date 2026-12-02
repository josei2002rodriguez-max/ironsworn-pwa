import React, { useMemo, useState } from 'react';
import { Plus, Trash2, Sparkles, ListChecks, Table2, Save } from 'lucide-react';
import { convertirListaAEntradasD100 } from '../../utils/oracleParser.js';

const CATEGORIAS_SUGERIDAS = [
  'Homebrew',
  'Inspiración',
  'Lugares',
  'Asentamientos',
  'Personajes',
  'Nombres',
  'Combate y Trama'
];

export default function CreadorOraculo({ onGuardar, onCancelar }) {
  const [nombre, setNombre] = useState('');
  const [categoria, setCategoria] = useState('Homebrew');
  const [modo, setModo] = useState('lista'); // 'lista' | 'manual'
  const [textoLista, setTextoLista] = useState('');
  const [filasManuales, setFilasManuales] = useState([
    { min: 1, max: 50, resultado: '' },
    { min: 51, max: 100, resultado: '' }
  ]);
  const [error, setError] = useState('');

  const vistaPreviaLista = useMemo(
    () => convertirListaAEntradasD100(textoLista),
    [textoLista]
  );

  const agregarFilaManual = () => {
    const ultima = filasManuales[filasManuales.length - 1];
    const siguienteMin = ultima ? Math.min(100, Number(ultima.max) + 1) : 1;
    setFilasManuales((prev) => [
      ...prev,
      { min: siguienteMin, max: 100, resultado: '' }
    ]);
  };

  const actualizarFilaManual = (idx, campo, valor) => {
    setFilasManuales((prev) =>
      prev.map((fila, i) => (i === idx ? { ...fila, [campo]: valor } : fila))
    );
  };

  const eliminarFilaManual = (idx) => {
    setFilasManuales((prev) => prev.filter((_, i) => i !== idx));
  };

  const manejarSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!nombre.trim()) {
      setError('Indica un nombre para el oráculo.');
      return;
    }

    const entradas =
      modo === 'lista'
        ? vistaPreviaLista
        : filasManuales
            .map((f) => ({
              min: Math.max(1, Math.min(100, Number(f.min) || 1)),
              max: Math.max(1, Math.min(100, Number(f.max) || 100)),
              resultado: String(f.resultado || '').trim()
            }))
            .filter((f) => f.resultado.length > 0);

    if (entradas.length === 0) {
      setError('Debes añadir al menos una entrada válida para el oráculo.');
      return;
    }

    const nuevoOraculo = {
      id: `hb-oraculo-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      origen: 'homebrew',
      categoria: categoria.trim() || 'Homebrew',
      nombre: nombre.trim(),
      entradas
    };

    onGuardar(nuevoOraculo);
  };

  return (
    <form
      onSubmit={manejarSubmit}
      className="rounded-xl border border-ember/40 bg-iron-900/95 p-5 space-y-4"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-300">
          <Sparkles className="w-4 h-4 text-ember" />
          <span>Taller de Oráculos Homebrew (D100)</span>
        </div>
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

      {/* Nombre y categoría */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-2">
          <label className="block text-[11px] uppercase tracking-wider text-iron-400 mb-1">
            Nombre del oráculo
          </label>
          <input
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Ej: Encuentros en el Bosque de Ceniza"
            className="w-full rounded-lg bg-iron-950 border border-iron-700 px-3 py-2 text-sm text-parchment focus:outline-none focus:border-ember"
          />
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-wider text-iron-400 mb-1">
            Categoría
          </label>
          <select
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
            className="w-full rounded-lg bg-iron-950 border border-iron-700 px-3 py-2 text-sm text-parchment focus:outline-none focus:border-ember"
          >
            {CATEGORIAS_SUGERIDAS.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Selector de modo */}
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-iron-950 border border-iron-800">
        <button
          type="button"
          onClick={() => setModo('lista')}
          className={`flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-md cursor-pointer ${
            modo === 'lista'
              ? 'bg-iron-800 text-amber-300'
              : 'text-iron-400 hover:text-parchment'
          }`}
        >
          <ListChecks className="w-3.5 h-3.5" />
          <span>Pegado inteligente de lista</span>
        </button>
        <button
          type="button"
          onClick={() => setModo('manual')}
          className={`flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-md cursor-pointer ${
            modo === 'manual'
              ? 'bg-iron-800 text-amber-300'
              : 'text-iron-400 hover:text-parchment'
          }`}
        >
          <Table2 className="w-3.5 h-3.5" />
          <span>Rangos 01–100 manuales</span>
        </button>
      </div>

      {/* Contenido según modo */}
      {modo === 'lista' ? (
        <div className="space-y-3">
          <div>
            <label className="block text-[11px] text-iron-400 mb-1">
              Pega un resultado por línea (máx. 100). Los rangos porcentuales se calculan solos:
            </label>
            <textarea
              rows={6}
              value={textoLista}
              onChange={(e) => setTextoLista(e.target.value)}
              placeholder={'Niebla densa que oculta el sendero\nHuellas frescas de varú\nUn túmulo antiguo cubierto de runas\nCaravana atacada recientemente'}
              className="w-full rounded-lg bg-iron-950 border border-iron-700 px-3 py-2 text-xs sm:text-sm text-parchment focus:outline-none focus:border-ember"
            />
          </div>

          {vistaPreviaLista.length > 0 && (
            <div className="rounded-lg bg-iron-950 border border-iron-800 p-3 space-y-2 max-h-48 overflow-y-auto">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-iron-400">
                Vista previa ({vistaPreviaLista.length} entradas · 01–100)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                {vistaPreviaLista.map((e, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2 px-2 py-1 rounded bg-iron-900 border border-iron-800"
                  >
                    <span className="font-mono text-[11px] text-amber-300 shrink-0">
                      {String(e.min).padStart(2, '0')}–{String(e.max).padStart(2, '0')}
                    </span>
                    <span className="text-parchment truncate">{e.resultado}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {filasManuales.map((fila, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={fila.min}
                  onChange={(e) => actualizarFilaManual(idx, 'min', e.target.value)}
                  className="w-16 rounded-lg bg-iron-950 border border-iron-700 px-2 py-1.5 text-xs text-center text-amber-300 focus:outline-none focus:border-ember"
                  aria-label="Mínimo"
                />
                <span className="text-iron-500 text-xs">–</span>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={fila.max}
                  onChange={(e) => actualizarFilaManual(idx, 'max', e.target.value)}
                  className="w-16 rounded-lg bg-iron-950 border border-iron-700 px-2 py-1.5 text-xs text-center text-amber-300 focus:outline-none focus:border-ember"
                  aria-label="Máximo"
                />
                <input
                  type="text"
                  value={fila.resultado}
                  onChange={(e) => actualizarFilaManual(idx, 'resultado', e.target.value)}
                  placeholder="Resultado..."
                  className="flex-1 rounded-lg bg-iron-950 border border-iron-700 px-2.5 py-1.5 text-xs text-parchment focus:outline-none focus:border-ember"
                />
                <button
                  type="button"
                  onClick={() => eliminarFilaManual(idx)}
                  className="p-1.5 text-iron-500 hover:text-red-400 cursor-pointer"
                  title="Eliminar fila"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={agregarFilaManual}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-iron-800 hover:bg-iron-700 text-xs text-parchment border border-iron-700 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-ember" />
            <span>Añadir fila</span>
          </button>
        </div>
      )}

      {error && (
        <p className="text-xs text-red-300 bg-blood/20 border border-blood/50 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2 pt-1">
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
          <span>Guardar oráculo</span>
        </button>
      </div>
    </form>
  );
}