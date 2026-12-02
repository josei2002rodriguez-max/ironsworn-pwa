import React, { useState } from 'react';
import {
  Database,
  Download,
  Upload,
  CheckCircle2,
  AlertCircle,
  Scale
} from 'lucide-react';
import { useGame } from '../../context/GameContext.jsx';
import { exportarRespaldo, leerArchivoRespaldo } from '../../utils/jsonBackup.js';

export default function GestorDatos() {
  const { estado, campanaActiva, importarPaquete } = useGame();
  const [mensaje, setMensaje] = useState(null);

  const manejarImportar = async (evento) => {
    const archivo = evento.target.files?.[0];
    if (!archivo) return;
    try {
      const paquete = await leerArchivoRespaldo(archivo);
      const aviso = importarPaquete(paquete);
      setMensaje({ tipo: 'ok', texto: aviso });
    } catch (err) {
      setMensaje({ tipo: 'error', texto: err.message });
    } finally {
      evento.target.value = '';
    }
  };

  const totalHomebrew =
    (estado.homebrew?.oraculos?.length || 0) +
    (estado.homebrew?.recursos?.length || 0) +
    (estado.homebrew?.movimientos?.length || 0);

  return (
    <div className="space-y-5">
      {/* Resumen de datos guardados */}
      <section className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-iron-800 bg-iron-900/80 p-4 text-center">
          <div className="text-2xl font-extrabold text-amber-300">
            {estado.campanas.length}
          </div>
          <div className="text-[11px] uppercase tracking-wider text-iron-400 mt-1">
            Campañas
          </div>
        </div>
        <div className="rounded-xl border border-iron-800 bg-iron-900/80 p-4 text-center">
          <div className="text-2xl font-extrabold text-amber-300">
            {campanaActiva.diario?.length || 0}
          </div>
          <div className="text-[11px] uppercase tracking-wider text-iron-400 mt-1">
            Entradas diario
          </div>
        </div>
        <div className="rounded-xl border border-iron-800 bg-iron-900/80 p-4 text-center">
          <div className="text-2xl font-extrabold text-amber-300">{totalHomebrew}</div>
          <div className="text-[11px] uppercase tracking-wider text-iron-400 mt-1">
            Items Homebrew
          </div>
        </div>
      </section>

      {/* Exportación e Importación modular */}
      <section className="rounded-xl border border-iron-800 bg-iron-900/80 p-5 space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-iron-400">
          <Database className="w-4 h-4 text-ember" />
          <span>Respaldo y Portabilidad Offline (JSON)</span>
        </div>

        <p className="text-xs text-parchment-muted leading-relaxed">
          Esta aplicación no utiliza servidores externos: todos tus personajes, juramentos, diarios
          y creaciones Homebrew se guardan localmente en tu navegador. Exporta archivos JSON para
          crear copias de seguridad o compartir tus campañas y paquetes Homebrew entre dispositivos.
        </p>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => exportarRespaldo(estado, campanaActiva, 'todo')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-iron-800 hover:bg-iron-700 text-xs font-medium text-parchment border border-iron-700 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-ember" />
            <span>Exportar respaldo total</span>
          </button>

          <button
            type="button"
            onClick={() => exportarRespaldo(estado, campanaActiva, 'campana')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-iron-800 hover:bg-iron-700 text-xs font-medium text-parchment border border-iron-700 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-ember" />
            <span>Exportar campaña activa</span>
          </button>

          <button
            type="button"
            onClick={() => exportarRespaldo(estado, campanaActiva, 'homebrew')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-iron-800 hover:bg-iron-700 text-xs font-medium text-parchment border border-iron-700 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-ember" />
            <span>Exportar solo Homebrew</span>
          </button>

          <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-ember/20 hover:bg-ember/30 text-xs font-bold text-amber-300 border border-ember/40 cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>Importar JSON</span>
            <input
              type="file"
              accept=".json,application/json"
              onChange={manejarImportar}
              className="hidden"
            />
          </label>
        </div>

        {mensaje && (
          <div
            className={`text-xs rounded-lg px-3 py-2 flex items-center gap-2 border ${
              mensaje.tipo === 'ok'
                ? 'bg-moss/15 border-moss/40 text-lime-300'
                : 'bg-blood/20 border-blood/50 text-red-300'
            }`}
          >
            {mensaje.tipo === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{mensaje.texto}</span>
          </div>
        )}
      </section>

      {/* Pie legal Creative Commons BY-NC-SA 4.0 */}
      <section className="rounded-xl border border-iron-800 bg-iron-900/60 p-5 space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-iron-400">
          <Scale className="w-4 h-4 text-ember" />
          <span>Licencia y Atribución</span>
        </div>
        <p className="text-xs text-parchment-muted leading-relaxed">
          Esta aplicación gratuita y sin fines comerciales se basa en <strong>Ironsworn</strong>{' '}
          (©2018 Shawn Tomkin) y su edición en español (©2022 The Hills Press, traducción de M.
          Alfonso García y Pedro Calvo).
        </p>
        <p className="text-xs text-iron-400 leading-relaxed">
          El texto y las mecánicas del juego están licenciados bajo{' '}
          <strong className="text-parchment">
            Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0)
          </strong>
          . Para más información sobre el juego y su SRD, visita{' '}
          <span className="text-amber-300">ironswornrpg.com</span> y{' '}
          <span className="text-amber-300">thehillspress.es</span>.
        </p>
      </section>
    </div>
  );
}