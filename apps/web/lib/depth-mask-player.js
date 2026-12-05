// Attach playback before the page bundle so the first tap can open the demo.
export const depthMaskPlayerScript = `(() => {
  document.addEventListener('click', event => {
    if (!(event.target instanceof Element)) return;
    const trigger = event.target.closest('[data-depth-mask-trigger]');
    if (trigger) {
      const dialog = document.getElementById(trigger.getAttribute('aria-controls'));
      const video = dialog.querySelector('video');
      trigger.focus({ preventScroll: true });
      dialog.showModal();
      if (!video.hasAttribute('src')) {
        video.poster = video.dataset.depthMaskPoster;
        const captions = video.querySelector('track');
        captions.src = captions.dataset.depthMaskCaptions;
        video.src = dialog.dataset.depthMaskMedia;
      }
      video.play().catch(() => {});
    }
    const transcript = event.target.closest('[data-depth-mask-transcript]');
    if (transcript) transcript.closest('dialog').close();
  });

  document.addEventListener('close', event => {
    if (!event.target.matches('dialog[data-depth-mask-media]')) return;
    const video = event.target.querySelector('video');
    video.pause();
    video.currentTime = 0;
  }, true);
})();`;
