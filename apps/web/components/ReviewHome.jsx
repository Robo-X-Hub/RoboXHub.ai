import agilex from './media/partner-logos/agilex-robotics.webp';
import brainco from './media/partner-logos/brainco.webp';
import dobot from './media/partner-logos/dobot.webp';
import hiwonder from './media/partner-logos/hiwonder.webp';
import linkerbot from './media/partner-logos/linkerbot.webp';
import livox from './media/partner-logos/livox.webp';
import orbbec from './media/partner-logos/orbbec.webp';
import seeed from './media/partner-logos/seeed-studio.webp';
import './review-home.css';

const brands = [
  { name: 'AgileX Robotics', image: agilex, url: 'https://global.agilex.ai/', bounds: [198, 28, 281, 132] },
  { name: 'BrainCo', image: brainco, url: 'https://www.brainco.cn/en-US', bounds: [148, 28, 331, 132] },
  { name: 'DOBOT', image: dobot, url: 'https://www.dobot-robots.com/', bounds: [196, 28, 283, 132] },
  { name: 'Hiwonder', image: hiwonder, url: 'https://www.hiwonder.com/', bounds: [32, 54, 448, 106] },
  { name: 'LinkerBot', image: linkerbot, url: 'https://www.linkerbot.cn/', bounds: [32, 60, 448, 99] },
  { name: 'Livox', image: livox, url: 'https://www.livoxtech.com/', bounds: [32, 55, 448, 105] },
  { name: 'Orbbec', image: orbbec, url: 'https://www.orbbec.com/', bounds: [187, 28, 292, 132] },
  { name: 'Seeed Studio', image: seeed, url: 'https://www.seeedstudio.com/', bounds: [32, 56, 448, 103] },
].map(({ bounds: [left, top, right, bottom], ...brand }) => {
  // Size each slot by its visible mark while retaining the original WebP.
  const width = right - left;
  const height = bottom - top;
  const scale = Math.min(128 / width, 40 / height);
  return {
    ...brand,
    markStyle: { width: width * scale, height: height * scale },
    imageStyle: { width: 480 * scale, left: -left * scale, top: -top * scale },
  };
});

export function ReviewPartners({ headingId = 'review-partner-heading' } = {}) {
  return (
    <section className="rx-trial-partners" aria-labelledby={headingId}>
      <h2 id={headingId}>Partner Companies</h2>
      <div className="rx-trial-partner-viewport">
        <div className="rx-trial-partner-track">
          {[0, 1, 2].map(copy => (
            <ul key={copy} className={copy ? 'rx-trial-partner-logos rx-trial-partner-copy' : 'rx-trial-partner-logos'}
              aria-label={copy ? undefined : 'Robotics brands'} aria-hidden={copy ? true : undefined} role="list">
              {brands.map(({ name, image, url, markStyle, imageStyle }) => (
                <li key={name}>
                  <a href={url} tabIndex={copy ? -1 : undefined}>
                    <span className="rx-trial-partner-mark" style={markStyle}>
                      <img src={image} alt={name} width="480" height="160" style={imageStyle} decoding="async" />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
