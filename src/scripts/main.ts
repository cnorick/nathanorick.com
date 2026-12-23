(() => {
  // Theme switch
  const body = document.body;
  const lamp = document.getElementById('mode');
  let theme: string = body.getAttribute('data-theme') || 'dark';

  const setThemeForUtterances = (currentTheme: string) => {
    const iframe = document.querySelector<HTMLIFrameElement>('.utterances-frame');
    if (iframe && iframe.contentWindow) {
      const utteranceTheme = currentTheme === 'dark' ? 'photon-dark' : 'github-light';
      iframe.contentWindow.postMessage(
        { type: 'set-theme', theme: utteranceTheme },
        'https://utteranc.es'
      );
    }
  };

  const setTheme = (state: string) => {
    theme = state;
    if (state === 'dark') {
      body.setAttribute('data-theme', 'dark');
    } else if (state === 'light') {
      body.removeAttribute('data-theme');
    }
    setTimeout(() => setThemeForUtterances(theme), 1000);
  };

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    localStorage.setItem('theme', newTheme);
    setTheme(newTheme);
  };

  const getInitialTheme = (): string => {
    const localStorageTheme = localStorage.getItem('theme');
    let systemTheme: string | undefined;
    if (window.matchMedia) {
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        systemTheme = 'dark';
      } else if (window.matchMedia('(prefers-color-scheme: light)').matches) {
        systemTheme = 'light';
      }
    }
    return localStorageTheme || systemTheme || body.getAttribute('data-default-theme') || 'light';
  };

  const forcedTheme = body.getAttribute('data-force-theme');
  if (forcedTheme) {
    setTheme(forcedTheme);
    if (lamp) {
      lamp.style.display = 'none';
    }
  } else {
    if (lamp) {
      lamp.addEventListener('click', toggleTheme);
    }

    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      if (!localStorage.getItem('theme')) {
        setTheme(e.matches ? 'dark' : 'light');
      }
    });

    setTheme(getInitialTheme());
  }

  setTimeout(() => body.classList.remove('notransition'), 75);

  // Blur content when mobile menu is open
  const cbox = document.getElementById('menu-trigger') as HTMLInputElement | null;
  if (cbox) {
    cbox.addEventListener('change', function () {
      const area = document.querySelector('.content-wrapper');
      if (!area) return;
      if (this.checked) {
        area.classList.add('blurry');
      } else {
        area.classList.remove('blurry');
      }
    });
  }

  // Copy Code Button (supports both Shiki pre.astro-code and legacy pre.highlight)
  const codeBlocks = document.querySelectorAll<HTMLElement>('pre.astro-code, pre.highlight');
  codeBlocks.forEach((codeBlock) => {
    const copyButton = document.createElement('button');
    copyButton.className = 'copy-button';
    copyButton.type = 'button';
    copyButton.ariaLabel = 'Copy code to clipboard';
    copyButton.innerText = 'Copy';

    codeBlock.append(copyButton);
    codeBlock.classList.add('code-block');

    copyButton.addEventListener('click', () => {
      const code = codeBlock.querySelector('code')?.innerText.trim() || '';
      window.navigator.clipboard.writeText(code);

      copyButton.innerText = 'Copied';
      setTimeout(() => {
        copyButton.innerText = 'Copy';
      }, 4000);
    });
  });

  // Click-to-play inline MP4 videos (replaces legacy GIF swap)
  const videoContainers = document.querySelectorAll<HTMLElement>('.gif-container[data-video-src]');
  videoContainers.forEach((container) => {
    if (container.dataset.ignoreClick === 'true') return;

    const videoSrc = container.dataset.videoSrc;
    if (!videoSrc) return;

    const playButton = container.querySelector<HTMLElement>('.play-button');
    const picEl = container.querySelector<HTMLElement>('picture');
    let videoEl: HTMLVideoElement | null = null;

    container.addEventListener('click', () => {
      const wasPlaying = container.dataset.playing === 'true';

      if (!wasPlaying) {
        if (!videoEl) {
          const posterImg = container.querySelector<HTMLImageElement>('img');
          videoEl = document.createElement('video');
          videoEl.src = videoSrc;
          if (posterImg?.currentSrc || posterImg?.src) {
            videoEl.poster = posterImg.currentSrc || posterImg.src;
          }
          if (posterImg?.width && posterImg?.height) {
            videoEl.width = posterImg.width;
            videoEl.height = posterImg.height;
          }
          videoEl.autoplay = true;
          videoEl.loop = true;
          videoEl.muted = true;
          videoEl.playsInline = true;
          videoEl.setAttribute('playsinline', '');
          videoEl.setAttribute('muted', '');
          videoEl.setAttribute('loop', '');
          videoEl.style.maxWidth = '100%';
          videoEl.style.height = 'auto';
          container.prepend(videoEl);
        } else {
          videoEl.style.display = 'block';
        }
        if (picEl) picEl.style.display = 'none';
        if (playButton) playButton.style.display = 'none';
        container.dataset.playing = 'true';
        videoEl.play().catch(() => {
          // Ignore autoplay rejections if browser blocks programmatic play
        });
      } else {
        if (videoEl) {
          videoEl.pause();
          videoEl.style.display = 'none';
        }
        if (picEl) picEl.style.display = '';
        if (playButton) playButton.style.display = '';
        container.dataset.playing = 'false';
      }
    });
  });
})();
