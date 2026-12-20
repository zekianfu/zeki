export function Hero() {
  return (
    <div className="hero" id="hero">
      <div className="glow" aria-hidden="true" />
      <h1 className="name"><span className="sr">Zeki</span><span className="half ze" id="ze" aria-hidden="true"><i>Z</i><i>E</i></span><span className="half ki" id="ki" aria-hidden="true"><i>K</i><i>I</i></span></h1>

      <div className="loader" id="loader" aria-hidden="true" />
      <img className="still" id="still" alt="" hidden />
      <canvas id="zeki" role="img" aria-label="Cartoon of Zeki in a black suit, looking at you" />
      <div className="floor" aria-hidden="true" />

      <header className="top ui">
        <button className="mark" id="again" type="button" aria-label="Zeki, play the opening again">Zeki</button>
        <nav aria-label="Main">
          <button type="button" data-go="0">Work</button>
          <button type="button" data-go="5">About</button>
          <button type="button" data-go="6">Contact</button>
        </nav>
      </header>

      <p className="lead ui">I build apps and websites you remember.</p>
      <div className="act ui">
        <p>Open to jobs and to client projects.</p>
        <div className="btns">
          <button className="btn solid" type="button" data-go="0">See my work</button>
          <button className="btn line" type="button" data-go="6">Work with me</button>
        </div>
      </div>

      <button className="face" id="face" type="button" aria-label="Say hello to Zeki" />
      <p className="bubble" id="bubble" role="status" />

      <div className="count" id="countbox" aria-hidden="true"><p>Zeki is on his way</p><b id="count">0</b></div>
    </div>
  );
}
