(() => {
  const data = window.PORTFOLIO_DATA;
  const dialog = document.getElementById('video-dialog');
  const video = document.getElementById('video-player');
  const titleEl = document.getElementById('video-dialog-title');
  const metaEl = document.getElementById('video-dialog-meta');
  const linkEl = document.getElementById('video-dialog-link');
  const errorEl = document.getElementById('video-error');

  if (!data || !Array.isArray(data.items) || !dialog || !video) {
    return;
  }

  const closeButton = dialog.querySelector('.video-dialog__close');
  let lastTrigger = null;

  function openVideo(index, trigger) {
    const item = data.items[index];
    if (!item) {
      return;
    }

    lastTrigger = trigger || null;
    titleEl.textContent = item.title;
    metaEl.textContent = [item.platform, item.category, item.dateDisplay].filter(Boolean).join(' · ');
    linkEl.href = item.pageUrl;
    errorEl.hidden = true;
    video.poster = item.poster;
    video.src = item.video;
    video.load();

    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
    document.documentElement.classList.add('is-modal-open');

    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Autoplay may be blocked; the native controls remain available.
      });
    }
  }

  function closeDialog() {
    if (typeof dialog.close === 'function') {
      dialog.close();
    } else {
      dialog.removeAttribute('open');
    }
  }

  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('.video-card__hit');
    if (!trigger) {
      return;
    }
    openVideo(Number(trigger.dataset.index), trigger);
  });

  closeButton.addEventListener('click', closeDialog);

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) {
      closeDialog();
    }
  });

  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('is-modal-open');
    video.pause();
    video.removeAttribute('src');
    video.removeAttribute('poster');
    video.load();
    errorEl.hidden = true;
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
    lastTrigger = null;
  });

  video.addEventListener('error', () => {
    if (dialog.open) {
      errorEl.hidden = false;
    }
  });

  video.addEventListener('loadstart', () => {
    errorEl.hidden = true;
  });
})();
