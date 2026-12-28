export function Grid() {
  return (
    <section className="panel grid">
      <div className="label">GRID — Pantalla Principal</div>
      <div className="grid-content">
        <div className="timeline-ruler">Regla temporal</div>
        <div className="indicators">
          <span className="indicator in">IN</span>
          <span className="indicator sync">SYNC</span>
          <span className="indicator out">OUT</span>
          <span className="indicator mark">MARK</span>
        </div>
        <div className="tracks">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <div key={n} className="track">
              <span className="track-num">Pista {n}</span>
              <div className="level-meter" />
              <button className="btn-akai btn-sm">Sel</button>
              <button className="btn-akai btn-sm">M</button>
              <button className="btn-akai btn-sm">A</button>
            </div>
          ))}
        </div>
      </div>
      <div className="project-info">
        <span>Proyecto Activo: Ninguno</span>
        <span>Almacenamiento: Disponible</span>
      </div>
      <div className="cue-ops">
        <div className="label">Edición de Cues</div>
        <div className="ops">
          {[
            'SELECT',
            'COPY',
            'CUT',
            'ERASE',
            'PASTE',
            'OVERLAY',
            'INSERT',
            'SPLIT',
            'TRIM',
            'UNDO',
            'REDO',
          ].map((op) => (
            <button key={op} className="btn-akai btn-sm" disabled>
              {op}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
