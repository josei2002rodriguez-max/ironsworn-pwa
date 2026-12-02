import React, { useState } from 'react';
import { Layers, Save, Heart, Check } from 'lucide-react';

const TIPOS_RECURSO = ['Compañero', 'Senda', 'Talento de combate', 'Ritual'];

export default function CreadorCarta({ cartaInicial = null, onGuardar, onCancelar }) {
  const [tipo, setTipo] = useState(cartaInicial?.tipo || 'Senda');
  const [nombre, setNombre] = useState(
    cartaInicial ? `${cartaInicial.nombre} (Copia)` : ''
  );
  const [requisito, setRequisito] = useState(cartaInicial?.requisito || '');
  const [tieneSalud, setTieneSalud] = useState(
    cartaInicial ? Boolean(cartaInicial.tieneSalud) : false
  );
  const [saludMax, setSaludMax] = useState(cartaInicial?.saludMax || 4);
  const [capacidades, setCapacidades] = useState(() => {
    if (cartaInicial?.capacidades?.length === 3) {
      return cartaInicial.capacidades.map((c) => ({ ...c }));
    }
    return [
      { activa: true, texto: '' },
      { activa: false, texto: '' },
      { activa: false, texto: '' }
    ];
  });
  const [error, setError] = useState('');

  const manejarCambioTipo = (nuevoTipo) => {
    setTipo(nuevoTipo);
    if (!cartaInicial) {
      if (nuevoTipo === 'Compañero') {
        setTieneSalud(true);
        if (saludMax < 1) setSaludMax(4);
      } else {
        setTieneSalud(false);
      }
    }
  };

  const actualizarCapacidad = (idx, campo, valor) => {
    setCapacidades((prev) =>
      prev.map((c, i) => (i === idx ? { ...c, [campo]: valor } : c))
    );
  };

  const manejarSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!nombre.trim()) {
      setError('Indica un nombre para la carta de recurso.');
      return;
    }

    const capsLimpias = capacidades.map((c) => ({
      activa: Boolean(c.activa),
      texto: c.texto.trim()
    }));

    if (capsLimpias.every((c) => !c.texto)) {
      setError('Escribe al menos una capacidad para esta carta.');
      return;
    }

    const nuevaCarta = {
      id: `hb-recurso-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      origen: 'homebrew',
      tipo,
      nombre: nombre.trim(),
      requisito: requisito.trim(),
      tieneSalud: Boolean(tieneSalud),
      saludMax: tieneSalud ? Math.max(1, Math.min(5, Number(saludMax) || 3)) : 0,
      capacidades: capsLimpias
    };

    onGuardar(nuevaCarta);
  };

  return (
    <form
      onSubmit={manejarSubmit}
      className="rounded-xl border border-ember/40 bg-iron-900/95 p-5 space-y-4"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-300">
          <Layers className="w-4 h-4 text-ember" />
          <span>
            {cartaInicial ? 'Clonar y editar carta Homebrew' : 'Crear carta de recurso Homebrew'}
          </span>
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

      {/* Tipo y Nombre */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-[11px] uppercase tracking-wider text-iron-400 mb-1">
            Tipo de recurso
          </label>
          <select
            value={tipo}
            onChange={(e) => manejarCambioTipo(e.target.value)}
            className="w-full rounded-lg bg-iron-950 border border-iron-700 px-3 py-2 text-sm text-parchment focus:outline-none focus:border-ember"
          >
            {TIPOS_RECURSO.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label className="block text-[11px] uppercase tracking-wider text-iron-400 mb-1">
            Nombre del recurso
          </label>
          <input
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Ej: Forjador de runas, Lobo invernal..."
            className="w-full rounded-lg bg-iron-950 border border-iron-700 px-3 py-2 text-sm text-parchment focus:outline-none focus:border-ember"
          />
        </div>
      </div>

      {/* Requisito y Salud de compañero */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
        <div className="sm:col-span-2">
          <label className="block text-[11px] uppercase tracking-wider text-iron-400 mb-1">
            Requisito o nota superior (opcional)
          </label>
          <input
            type="text"
            value={requisito}
            onChange={(e) => setRequisito(e.target.value)}
            placeholder="Ej: Requiere empuñar un hacha de dos manos."
            className="w-full rounded-lg bg-iron-950 border border-iron-700 px-3 py-2 text-xs sm:text-sm text-parchment focus:outline-none focus:border-ember"
          />
        </div>

        <div className="rounded-lg bg-iron-950 border border-iron-800 px-3 py-2 flex items-center justify-between gap-2">
          <label className="inline-flex items-center gap-2 text-xs text-parchment cursor-pointer">
            <input
              type="checkbox"
              checked={tieneSalud}
              onChange={(e) => setTieneSalud(e.target.checked)}
              className="accent-ember"
            />
            <Heart className="w-3.5 h-3.5 text-red-400" />
            <span>Salud</span>
          </label>
          {tieneSalud && (
            <input
              type="number"
              min={1}
              max={5}
              value={saludMax}
              onChange={(e) => setSaludMax(Number(e.target.value))}
              className="w-14 rounded bg-iron-900 border border-iron-700 px-2 py-1 text-xs text-center font-bold text-amber-300 focus:outline-none focus:border-ember"
              aria-label="Salud máxima"
            />
          )}
        </div>
      </div>

      {/* Las 3 capacidades */}
      <div className="space-y-2.5">
        <label className="block text-[11px] uppercase tracking-wider text-iron-400">
          Capacidades (marca el recuadro si viene preseleccionada al adquirirla)
        </label>

        {capacidades.map((cap, idx) => (
          <div key={idx} className="flex items-start gap-2.5">
            <button
              type="button"
              onClick={() => actualizarCapacidad(idx, 'activa', !cap.activa)}
              className={`mt-2 w-5 h-5 rounded border flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                cap.activa
                  ? 'bg-ember border-amber-400 text-iron-950'
                  : 'bg-iron-950 border-iron-600 text-transparent'
              }`}
              title="Preseleccionada por defecto"
            >
              <Check className="w-3.5 h-3.5" />
            </button>
            <textarea
              rows={2}
              value={cap.texto}
              onChange={(e) => actualizarCapacidad(idx, 'texto', e.target.value)}
              placeholder={`Descripción de la capacidad ${idx + 1}...`}
              className="flex-1 rounded-lg bg-iron-950 border border-iron-700 px-3 py-2 text-xs text-parchment focus:outline-none focus:border-ember resize-none"
            />
          </div>
        ))}
      </div>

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
          <span>Guardar carta Homebrew</span>
        </button>
      </div>
    </form>
  );
}