export function Transport() {
  return (
    <section className="panel transport">
      <div className="label">Transporte</div>
      <div className="transport-controls">
        <button className="btn-akai">PLAY</button>
        <button className="btn-akai">STOP</button>
        <button className="btn-akai btn-danger">RECORD</button>
        <button className="btn-akai">REWIND</button>
        <button className="btn-akai">FF</button>
      </div>
      <div className="jog-shuttle">
        <button className="btn-akai btn-sm">JOG ►</button>
        <button className="btn-akai btn-sm">SHUTTLE</button>
      </div>
      <div className="controls">
        <div className="fader">
          <label>FADER NIVEL</label>
          <input type="range" min="0" max="100" value="50" />
        </div>
        <div className="pan">
          <label>PAN</label>
          <input type="range" min="-100" max="100" value="0" />
        </div>
        <div className="outputs">
          <button className="btn-akai btn-sm">ENABLE</button>
          <button className="btn-akai btn-sm">OUT A</button>
          <button className="btn-akai btn-sm">OUT B</button>
        </div>
      </div>
      <div className="line-out">
        <button className="btn-akai">LINE OUT</button>
        <button className="btn-akai">HEADPHONES</button>
      </div>
    </section>
  );
}
