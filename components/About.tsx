import { me, tools } from '@/content/me';

export function About() {
  return (
    <section className="world" id="about" data-ink="#ffffff" aria-label="About">
      <h2>Apps, websites and everything behind them.</h2>
      <div className="bio"><p className="what">I’m {me.fullName || 'Zeki'}, a software engineer in Addis Ababa. I build phone apps, and websites for Ethiopian brands, often in 3D.</p><p>These are the tools behind the projects you just saw. Go on, throw them.</p></div>
      <ul className="pills" id="pills" aria-label="Tools">{tools.map(t => <li key={t}>{t}</li>)}</ul>
    </section>
  );
}
