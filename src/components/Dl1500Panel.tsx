export function Dl1500Panel() {
  return (
    <section className="panel dl1500">
      <div className="label">Panel Físico DL1500</div>
      <div className="dl1500-content">
        <div className="track-select">
          <div className="label">SELECT TRACKS</div>
          <div className="tracks">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <button key={n} className="btn-akai btn-sm">
                Track {n}
              </button>
            ))}
          </div>
        </div>
        <div className="group">
          <div className="label">GROUP</div>
          {[0, 1, 2, 3].map((i) => (
            <button key={i} className="btn-akai btn-sm">
              G{i}
            </button>
          ))}
        </div>
        <div className="help-name">
          <button className="btn-akai btn-sm">HELP</button>
          <button className="btn-akai btn-sm">NAME</button>
        </div>
        <div className="lcd">--:--:--:--</div>
      </div>
      <div className="softkeys">
        <div className="label">F1-F6</div>
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <button key={i} className="btn-akai btn-sm">
            F{i}
          </button>
        ))}
        <div className="timecode">
          <span>Timecode:</span>
          <span className="mono">00:00:00:00</span>
        </div>
      </div>
      <div className="meters">
        <div className="label">Meters</div>
        <div className="meter-segments">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className={`meter-seg ${i <= 3 ? 'active' : 'danger'}`} />
          ))}
        </div>
        <div className="meter-source">
          <div className="label">Source:</div>
          <select className="select-akai">
            <option>PROGRAM</option>
            <option>INPUT</option>
            <option>MIX A</option>
            <option>MIX B</option>
          </select>
        </div>
      </div>
      <div className="mix">
        <label>
          <input type="checkbox" /> MIX A
        </label>
        <label>
          <input type="checkbox" /> MIX B
        </label>
      </div>
      <div className="utilities">
        <div className="label">UTILIDADES</div>
        {[
          'DISK DIRECTORY',
          'SYSTEM',
          'EXT. MACHINE',
          'DSP',
          'MIXER',
          'SAVE',
          'LOAD',
          'DIRECTORY',
        ].map((u) => (
          <button key={u} className="btn-akai" disabled>
            {u}
          </button>
        ))}
      </div>
      <div className="shift">
        <div className="label">SHIFT</div>
        {[1, 2, 3, 4].map((i) => (
          <button key={i} className="btn-akai btn-sm" disabled>
            Shift+{i}
          </button>
        ))}
      </div>
      <div className="nav">
        <div className="label">Cursor ↑↓←→</div>
        <button className="btn-akai btn-sm" disabled>
          ENTRAR
        </button>
      </div>
      <div className="numpad">
        <div className="label">TECLADO NUMÉRICO</div>
        {['7', '8', '9', '4', '5', '6', '1', '2', '3', '0', '.'].map((n) => (
          <button key={n} className="btn-akai btn-sm" disabled>
            {n}
          </button>
        ))}
      </div>
      <div className="data">
        <button className="btn-akai btn-sm" disabled>
          DATA +
        </button>
        <button className="btn-akai btn-sm" disabled>
          DATA -
        </button>
      </div>
      <div className="tc-entry">
        <label>Timecode/Value:</label>
        <input type="text" className="input-akai mono" disabled />
      </div>
      <div className="name-edit">
        <button className="btn-akai" disabled>
          NAME Edit
        </button>
      </div>
      <div className="autolocator">
        <div className="label">Autolocator</div>
        {[
          'STORE',
          'GOTO',
          'STORE NEXT',
          'IN',
          'OUT',
          'MARK/SYNC',
          'START',
          'END',
          'AUTO LOCATE',
          'REHEARSE',
          'CYCLE',
          'PRE-ROLL',
        ].map((c) => (
          <button key={c} className="btn-akai btn-sm" disabled>
            {c}
          </button>
        ))}
        <div className="tc-auto">
          <label>Timecode:</label>
          <input type="text" className="input-akai mono" disabled />
        </div>
        <div className="memories">
          <label>Memories:</label>
          <select className="select-akai" disabled>
            {Array.from({ length: 100 }, (_, i) => i.toString().padStart(2, '0')).map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </div>
      </div>
    </section>
  );
}
