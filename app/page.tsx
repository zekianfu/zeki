import { preload } from 'react-dom';
import { About } from '@/components/About';
import { Contact } from '@/components/Contact';
import { Film } from '@/components/Film';
import { Hero } from '@/components/Hero';
import { PeaceRide } from '@/components/PeaceRide';
import { Project } from '@/components/Project';
import { Soon } from '@/components/Soon';
import { projects } from '@/content/projects';
import body from '@/assets/zeki/body.avif';
import eyes from '@/assets/zeki/eyes.webp';

/* The order here is the order of the film: four projects, the ones not launched, then About and Contact. */
export default function Page() {
  preload(body.src, { as: 'image', type: 'image/avif', fetchPriority: 'high' });
  preload(eyes.src, { as: 'image', type: 'image/webp', fetchPriority: 'high' });
  return (
    <main className="film" id="film">
      <div className="stage" id="stage">
        <Hero />
        {projects.map((p, i) => <Project key={p.id} project={p} first={i === 0} />)}
        <PeaceRide />
        <Soon />
        <About />
        <Contact />
        <button className="next" id="next" type="button" tabIndex={-1} aria-hidden="true" />
        <div className="wipe" id="wipe" aria-hidden="true" />
      </div>
      <Film />
    </main>
  );
}
