/** Resumen "Mostrando…" y navegación de páginas de las listas de Notas. */
const claseBoton = (deshabilitado) =>
  `px-4 py-2 text-sm font-medium rounded-lg ${
    deshabilitado
      ? "bg-gray-100 text-gray-400 cursor-not-allowed"
      : "bg-white text-gray-700 hover:bg-gray-50 border border-gray-300"
  }`;

const PaginacionNotas = ({ pagina, totalPaginas, total, porPagina, busqueda, onIrAPagina }) => (
  <div className="flex flex-col items-center mt-8 space-y-4">
    <div className="text-sm text-gray-600">
      Mostrando {(pagina - 1) * porPagina + 1} - {Math.min(pagina * porPagina, total)} de {total} notas
      {busqueda && ` (filtradas por "${busqueda}")`}
    </div>

    {totalPaginas > 1 && (
      <div className="flex items-center space-x-2">
        <button onClick={() => onIrAPagina(pagina - 1)} disabled={pagina === 1} className={claseBoton(pagina === 1)}>
          ← Anterior
        </button>

        <div className="flex space-x-1">
          {Array.from({ length: totalPaginas }, (_, i) => i + 1).map((numero) => {
            const distancia = Math.abs(numero - pagina);
            if (numero !== 1 && numero !== totalPaginas && distancia > 2) {
              return distancia === 3 ? (
                <span key={numero} className="px-2 py-2 text-gray-400">
                  ...
                </span>
              ) : null;
            }
            return (
              <button
                key={numero}
                onClick={() => onIrAPagina(numero)}
                className={`px-3 py-2 text-sm font-medium rounded-lg ${
                  numero === pagina
                    ? "bg-blue-600 text-white"
                    : "bg-white text-gray-700 hover:bg-gray-50 border border-gray-300"
                }`}
              >
                {numero}
              </button>
            );
          })}
        </div>

        <button
          onClick={() => onIrAPagina(pagina + 1)}
          disabled={pagina === totalPaginas}
          className={claseBoton(pagina === totalPaginas)}
        >
          Siguiente →
        </button>
      </div>
    )}
  </div>
);

export default PaginacionNotas;
