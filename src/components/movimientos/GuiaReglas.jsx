import React, { useMemo, useState } from 'react';
import {
  Scale,
  Search,
  ChevronDown,
  ChevronUp,
  BookMarked
} from 'lucide-react';
import reglasData from '../../data/reglas.json';

export default function GuiaReglas() {
  const [busqueda, setBusqueda] = useState('');
  const [categoria, setCategoria] = useState('Todas');
  const [abiertas, setAbiertas] = useState(() => ({
    'regla-tiradas': true,
    'regla-desafios': true
  }));

  const categorias = useMemo(() => {
    const set = new Set(['Todas']);
    reglasData.forEach((r) => set.add(r.categoria));
    return Array.from(set);
  }, []);

  const reglasFiltradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return reglasData.filter((r) => {
      if (categoria !== 'Todas' && r.categoria !== categoria) return false;
      if (!q) return true;
      const textoPuntos = (r.puntos || [])
        .map((p) => `${p.etiqueta} ${p.detalle}`)
        .join(' ');
      const textoTabla = (r.tabla?.filas || []).flat().join(' ');
      return (
        r.titulo.toLowerCase().includes(q) ||
        r.resumen.toLowerCase().includes(q) ||
        r.categoria.toLowerCase().includes(q) ||
        textoPuntos.toLowerCase().includes(q) ||
        textoTabla.toLowerCase().includes(q)
      );
    });
  }, [busqueda, categoria]);

  const alternarTarjeta = (id) => {
    setAbiertas((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const expandirTodas = (estado) => {
    const mapa = {};
    reglasFiltradas.forEach((r) => {
      mapa[r.id] = estado;
    });
    setAbiertas(mapa);
  };

  return (
    <div className="space-y-5">
      {/* Cabecera */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-parchment flex items-center gap-2">
            <Scale className="w-5 h-5 text-ember" />
            <span>Guía Rápida de Reglas</span>
          </h2>
          <p className="text-xs text-iron-400">
            Referencia condensada del manual de Ironsworn en español para resolver dudas en mesa al instante.
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => expandirTodas(true)}
            className="px-2.5 py-1.5 rounded-lg bg-iron-900 hover:bg-iron-800 text-[11px] font-semibold text-parchment-muted border border-iron-800 cursor-pointer"
          >
            Abrir todas
          </button>
          <button
            type="button"
            onClick={() => expandirTodas(false)}
            className="px-2.5 py-1.5 rounded-lg bg-iron-900 hover:bg-iron-800 text-[11px] font-semibold text-parchment-muted border border-iron-800 cursor-pointer"
          >
            Cerrar todas
          </button>
        </div>
      </div>

      {/* Buscador y categorías */}
      <section className="space-y-2.5">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-iron-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar regla (ej: impulso negativo, empate, iniciativa, grupos, salud 0, XP)..."
            className="w-full rounded-lg bg-iron-900 border border-iron-800 pl-8 pr-3 py-2 text-xs text-parchment focus:outline-none focus:border-ember"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {categorias.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoria(cat)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium border cursor-pointer ${
                categoria === cat
                  ? 'bg-ember/20 border-ember/50 text-amber-300'
                  : 'bg-iron-900 border-iron-800 text-iron-400 hover:text-parchment'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* Tarjetas de reglas */}
      {reglasFiltradas.length === 0 ? (
        <div className="rounded-xl border border-dashed border-iron-800 bg-iron-900/40 p-6 text-center text-xs text-iron-400">
          No se encontraron reglas que coincidan con «{busqueda}».
        </div>
      ) : (
        <section className="space-y-3">
          {reglasFiltradas.map((regla) => {
            const abierto = Boolean(abiertas[regla.id]);
            return (
              <article
                key={regla.id}
                className="rounded-xl border border-iron-800 bg-iron-900/80 overflow-hidden"
              >
                <div
                  onClick={() => alternarTarjeta(regla.id)}
                  className="p-4 flex items-start justify-between gap-3 cursor-pointer hover:bg-iron-800/40 transition-colors"
                >
                  <div className="space-y-1 min-w-0">
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-iron-800 text-amber-300 border border-iron-700">
                      <BookMarked className="w-3 h-3" />
                      {regla.categoria}
                    </span>
                    <h3 className="text-sm sm:text-base font-bold text-parchment">
                      {regla.titulo}
                    </h3>
                    <p className="text-xs text-iron-400">{regla.resumen}</p>
                  </div>

                  <div className="text-iron-400 shrink-0 mt-1">
                    {abierto ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </div>
                </div>

                {abierto && (
                  <div className="border-t border-iron-800 bg-iron-950/70 p-4 space-y-3.5">
                    {regla.tabla && (
                      <div className="overflow-x-auto rounded-lg border border-iron-800">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="bg-iron-900 text-amber-300 border-b border-iron-800">
                              {regla.tabla.columnas.map((col, idx) => (
                                <th key={idx} className="px-3 py-2 font-bold whitespace-nowrap">
                                  {col}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-iron-800/80">
                            {regla.tabla.filas.map((fila, idx) => (
                              <tr key={idx} className="hover:bg-iron-900/40">
                                {fila.map((celda, cIdx) => (
                                  <td
                                    key={cIdx}
                                    className={`px-3 py-2 ${
                                      cIdx === 0
                                        ? 'font-semibold text-parchment whitespace-nowrap'
                                        : 'text-parchment-muted'
                                    }`}
                                  >
                                    {celda}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {(regla.puntos || []).length > 0 && (
                      <ul className="space-y-2 text-xs leading-relaxed">
                        {regla.puntos.map((p, idx) => (
                          <li
                            key={idx}
                            className="rounded-lg bg-iron-900/70 border border-iron-800/80 px-3 py-2"
                          >
                            <strong className="text-amber-300">{p.etiqueta}: </strong>
                            <span className="text-parchment-muted">{p.detalle}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}