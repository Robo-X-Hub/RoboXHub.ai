import { useEffect, useRef, useState } from 'react';
import home from '../data/home.json';
import { homePhoto } from '../lib/home-media.js';
import SiteLogo from './SiteLogo.jsx';
import humanoidPhoto from './media/gr00t-unitree-humanoid.webp';

const photos = [{ ...homePhoto, sizes: '100vw' }, { src: humanoidPhoto }];

export default function EditorialHomeHero() {
  const hero = useRef(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timer;

    function syncRotation() {
      window.clearInterval(timer);
      if (preference.matches) return;
      timer = window.setInterval(() => {
        if (document.hidden || !hero.current?.getClientRects().length) return;
        setIndex(current => (current + 1) % photos.length);
      }, 6500);
    }

    syncRotation();
    preference.addEventListener('change', syncRotation);
    return () => {
      window.clearInterval(timer);
      preference.removeEventListener('change', syncRotation);
    };
  }, []);

  return (
    <header className="rx-editorial-hero" ref={hero}>
      {photos.map((photo, photoIndex) => (
        <picture key={photo.src} className="rx-editorial-hero-photo" data-active={photoIndex === index}>
          <img {...photo} alt="" loading="lazy" fetchPriority={photoIndex === 0 ? 'high' : 'low'} />
        </picture>
      ))}
      <div className="rx-editorial-hero-copy">
        <h1><SiteLogo /></h1>
        <p>{home.hero.intro}</p>
      </div>
    </header>
  );
}
