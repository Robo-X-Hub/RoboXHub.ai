import { useId } from 'react';
import './depth-mask-demo.css';

const media = '/images/projects/depth-mask/depth-mask-demo';

export default function DepthMaskDemo() {
  const id = useId();

  return (
    <>
      <button type="button" className="rx-depth-mask-open" data-depth-mask-trigger="" aria-haspopup="dialog" aria-controls={id}>
        Watch the 17-second video
      </button>
      <dialog id={id} className="rx-depth-mask-dialog" data-depth-mask-media={media + '.mp4'} aria-labelledby={id + '-title'}>
        <header>
          <h2 id={id + '-title'}>Depth Mask offline demo</h2>
          <form method="dialog">
            <button autoFocus><span aria-hidden="true">×</span> Close video</button>
          </form>
        </header>
        <video controls preload="none" playsInline data-depth-mask-poster={media + '-poster.webp'}
          width="960" height="540" aria-label="Depth Mask on synthetic input">
          <track kind="captions" label="English" srcLang="en" data-depth-mask-captions={media + '.en.vtt'} default />
        </video>
        <a href="/projects/depth-mask.html#demo-transcript" data-depth-mask-transcript="">Read the English transcript</a>
      </dialog>
    </>
  );
}
