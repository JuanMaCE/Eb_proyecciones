'use client';

import { useEffect, useRef, useState } from 'react';
import { botonPrincipal, botonSecundario } from './estilos';
import { Escena } from './escena';
import type { Fondo } from './fondos';

interface Props {
  seccion: string;
  lineas: string[];
  fondo: Fondo;
  enVivo: boolean;
  alGuardar: (lineas: string[]) => void;
  alCerrar: () => void;
}

/**
 * Corrige una diapositiva sin salir de la pantalla del operador.
 * Sin animación de entrada a propósito: se abre con el teclado y con prisa.
 */
export function DialogoCorregir({ seccion, lineas, fondo, enVivo, alGuardar, alCerrar }: Props) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const campo = useRef<HTMLTextAreaElement>(null);
  const original = lineas.join('\n');
  const [texto, setTexto] = useState(original);
  const [confirmando, setConfirmando] = useState(false);
  const nuevas = texto
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  const error =
    nuevas.length === 0
      ? 'Escribe al menos una línea.'
      : nuevas.length > 2
        ? 'Usa dos líneas como máximo.'
        : null;

  useEffect(() => {
    dialogo.current?.showModal();
  }, []);

  const guardar = () => {
    if (error) return;
    alGuardar(nuevas);
    dialogo.current?.close();
  };

  /** Escape no debe borrar lo escrito sin preguntar. */
  const alPedirCierre = () => {
    if (confirmando) seguirCorrigiendo();
    else if (texto !== original) setConfirmando(true);
    else dialogo.current?.close();
  };
  const seguirCorrigiendo = () => {
    setConfirmando(false);
    campo.current?.focus();
  };

  return (
    <dialog
      ref={dialogo}
      onClose={alCerrar}
      onCancel={(e) => {
        e.preventDefault();
        alPedirCierre();
      }}
      onKeyDown={(e) => {
        // Chrome cierra con un segundo Escape aunque se cancele el primero; se evita desde la tecla.
        if (e.key !== 'Escape') return;
        e.preventDefault();
        alPedirCierre();
      }}
      aria-labelledby="titulo-corregir"
      className="m-auto w-full max-w-md rounded-xl border border-relieve bg-lateral shadow-2xl shadow-black/60 p-6 text-tinta backdrop:bg-barra/80"
    >
      <h2 id="titulo-corregir" className="text-xl font-bold tracking-tight">
        Corregir {seccion}
      </h2>
      <Escena lineas={nuevas.slice(0, 2)} fondo={fondo} className="mt-4 aspect-video rounded-md" />
      <textarea
        ref={campo}
        aria-invalid={error !== null}
        aria-label="Letra de la diapositiva"
        aria-describedby="estado-corregir"
        rows={3}
        spellCheck
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) guardar();
        }}
        className="mt-4 w-full resize-none rounded-md border border-costura bg-barra/80 shadow-hundido px-4 py-3 text-lg aria-invalid:border-aviso"
      />
      <p
        id="estado-corregir"
        role="status"
        className={`mt-1 text-sm ${error ? 'text-aviso' : 'text-tenue'}`}
      >
        {error ??
          (enVivo
            ? 'Está en pantalla: el público verá el cambio al guardar.'
            : 'El público no está viendo esta diapositiva.')}
      </p>
      {confirmando ? (
        <div className="mt-5 flex flex-wrap items-center justify-end gap-3 font-semibold">
          <p role="alert" className="mr-auto">
            ¿Descartar cambios?
          </p>
          <button
            type="button"
            onClick={() => dialogo.current?.close()}
            className={botonSecundario}
          >
            Descartar
          </button>
          <button type="button" autoFocus onClick={seguirCorrigiendo} className={botonPrincipal}>
            Seguir
          </button>
        </div>
      ) : (
        <div className="mt-5 flex justify-end gap-3 font-semibold">
          <button
            type="button"
            onClick={() => dialogo.current?.close()}
            className={botonSecundario}
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={error !== null}
            onClick={guardar}
            className={botonPrincipal}
          >
            Guardar <kbd>Ctrl+Enter</kbd>
          </button>
        </div>
      )}
    </dialog>
  );
}
