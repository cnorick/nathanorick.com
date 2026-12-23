declare global {
  interface Window {
    pageConfetti?: () => void;
  }
}

function onLoad() {
  const actionUrl =
    'https://script.google.com/macros/s/AKfycbyFPJNzE_zet1MitbaH-eoL5VW0LMK4uKIEAbFph02I1IcMmNl1vezS2Q_9Z59HUeDi/exec';
  let user_ip = '';

  const likeButton = document.getElementById('like-button') as HTMLButtonElement | null;
  const clapButton = document.getElementById('clap-button') as HTMLButtonElement | null;
  const likeCount = document.getElementById('like-count');
  const clapCount = document.getElementById('clap-count');

  if (!likeButton || !clapButton || !likeCount || !clapCount) return;

  function postLike(article_url: string, action: string) {
    fetch(
      actionUrl +
        '?' +
        new URLSearchParams({
          func: 'add-like',
          action,
          article_url,
          user_ip,
        }),
      {
        method: 'POST',
        redirect: 'follow',
      }
    )
      .then((response) => response.json())
      .then((data) => {
        console.log(data);
      })
      .catch(() => {});
  }

  function getLikes(article_url: string) {
    fetch(
      actionUrl +
        '?' +
        new URLSearchParams({
          func: 'get-likes',
          article_url,
        }),
      {
        method: 'POST',
        redirect: 'follow',
      }
    )
      .then((response) => response.json())
      .then((data) => {
        if (!likeCount || !clapCount || !likeButton || !clapButton) return;
        likeCount.textContent = String(data.likes);
        clapCount.textContent = String(data.claps);
        const likeKey = `${article_url}-like`;
        const clapKey = `${article_url}-clap`;
        likeButton.disabled = !!localStorage.getItem(likeKey);
        likeButton.classList.toggle('liked', likeButton.disabled);
        clapButton.disabled = (parseInt(localStorage.getItem(clapKey) || '0', 10) || 0) >= 50;
        clapButton.classList.toggle('liked', clapButton.disabled);
      })
      .catch(() => {});
  }

  function getIp() {
    fetch('https://api64.ipify.org?format=json')
      .then((response) => response.json())
      .then((data) => {
        user_ip = data.ip;
      })
      .catch(() => {});
  }

  const currentUrl = window.location.pathname.replace(/\/+$/, '');

  getLikes(currentUrl);
  getIp();

  likeButton.onclick = () => {
    const likeKey = `${currentUrl}-like`;
    const liked = localStorage.getItem(likeKey);
    if (!liked) {
      postLike(currentUrl, 'like');
      localStorage.setItem(likeKey, 'true');
      likeCount.textContent = String((parseInt(likeCount.textContent || '0', 10) || 0) + 1);
      likeButton.classList.add('liked');
      likeButton.disabled = true;
      window.pageConfetti?.();
    } else {
      likeButton.disabled = true;
    }
  };

  clapButton.onclick = () => {
    const MAX_CLAPS = 50;
    const clapKey = `${currentUrl}-clap`;
    const storedClaps = localStorage.getItem(clapKey);
    if (!storedClaps || parseInt(storedClaps, 10) < MAX_CLAPS) {
      postLike(currentUrl, 'clap');
      const newClaps = (parseInt(storedClaps || '0', 10) || 0) + 1;
      localStorage.setItem(clapKey, String(newClaps));
      clapCount.textContent = String((parseInt(clapCount.textContent || '0', 10) || 0) + 1);
      if (newClaps >= MAX_CLAPS) {
        clapButton.disabled = true;
        clapButton.classList.add('liked');
      }
      window.pageConfetti?.();
    } else {
      clapButton.disabled = true;
    }
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', onLoad);
} else {
  onLoad();
}

export {};
