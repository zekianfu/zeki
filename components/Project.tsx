import type { Project as Data } from '@/content/projects';
import { Picture } from './Picture';

export function Project({ project: p, first }: { project: Data; first: boolean }) {
  return (
    <section className="world site" id={p.id} data-ink={p.ink} aria-label={p.name}>
      <h2>{p.name}</h2>
      <div className="show">
        <div className="slab"><div className="glass"><Picture shot={p.wide} alt={`Screens of the ${p.name} website`} sizes="(max-width: 720px) 82vw, 46vw" first={first} /></div></div>
        <div className="hand"><div className="glass"><Picture shot={p.phone} alt={`The ${p.name} website on a phone`} sizes="(max-width: 720px) 27vw, 12vw" first={first} /></div></div>
      </div>
      <div className="say"><p className="what">{p.what}</p><p>{p.more}</p><a className="btn" href={p.link}>{p.linkText}</a></div>
    </section>
  );
}
