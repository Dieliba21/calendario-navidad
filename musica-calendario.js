(() => {
  const header = document.querySelector('header');
  if (!header) return;

  const player = document.createElement('div');
  player.style.cssText = 'display:block;width:min(100%,25rem);z-index:5;margin:12px auto 16px';
  const view = player.attachShadow({ mode: 'open' });
  view.innerHTML = `
    <style>
      section {
        box-sizing: border-box;
        padding: 1rem;
        border-radius: 1.2rem;
        background: #fff4ea;
        color: #531631;
        box-shadow: 0 6px 20px #21132a38;
        font: 500 1rem/1.4 system-ui, sans-serif;
      }
      .heading { display: flex; align-items: center; gap: .7rem; margin-bottom: .74rem; }
      .icon {
        display: grid;
        place-items: center;
        width: 2.5rem;
        height: 2.5rem;
        border-radius: 50%;
        color: #aa1744;
        background: #f8c3d3;
      }
      h2 { margin: 0; font-size: 1.06rem; }
      p { margin: 0; color: #725261; font-size: .85rem; }
      .controls { display: flex; align-items: center; flex-wrap: wrap; gap: .6rem; }
      button {
        min-height: 44px;
        padding: .45rem .9rem;
        border: none;
        border-radius: 2rem;
        background: #aa1744;
        color: white;
        font: 600 .87rem system-ui, sans-serif;
        cursor: pointer;
      }
      input { flex: 1 1 80px; min-width: 65px; accent-color: #aa1744; }
      #time { min-width: 3ch; text-align: right; font-variant-numeric: tabular-nums; }
      #feedback { margin-top: .6rem; }
      :focus-visible { outline: 2px solid #531631; outline-offset: 3px; }
    </style>
    <section aria-labelledby="title">
      <div class="heading">
        <span class="icon" aria-hidden="true">♫</span>
        <div><h2 id="title">Nuestra canción</h2><p>Para escuchar juntos</p></div>
      </div>
      <audio src="./nuestra-cancion.mp3" preload="none"></audio>
      <div class="controls">
        <button type="button">▶ Reproducir</button>
        <input type="range" min="0" max="0" value="0" step="any" aria-label="Posición de la canción" disabled>
        <span id="time">0:00</span>
      </div>
      <p id="feedback" role="status" hidden>No se pudo reproducir la canción.</p>
    </section>
  `;
  header.after(player);

  const audio = view.querySelector('audio');
  const button = view.querySelector('button');
  const seek = view.querySelector('input');
  const time = view.getElementById('time');
  const feedback = view.getElementById('feedback');

  function updateTime() {
    const seconds = Math.floor(audio.currentTime);
    seek.value = audio.currentTime;
    time.textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  }

  function updateButton() {
    button.textContent = audio.paused || audio.ended ? '▶ Reproducir' : '❚❚ Pausar';
  }

  button.addEventListener('click', async () => {
    if (!audio.paused && !audio.ended) {
      audio.pause();
      return;
    }
    feedback.hidden = true;
    try {
      await audio.play();
    } catch {
      feedback.hidden = false;
    }
  });

  audio.addEventListener('durationchange', () => {
    const canSeek = Number.isFinite(audio.duration) && audio.duration > 0;
    seek.disabled = !canSeek;
    seek.max = canSeek ? audio.duration : 0;
  });
  seek.addEventListener('input', () => {
    audio.currentTime = Number(seek.value);
    updateTime();
  });
  audio.addEventListener('timeupdate', updateTime);
  for (const event of ['play', 'pause', 'ended']) audio.addEventListener(event, updateButton);
  audio.addEventListener('error', () => { feedback.hidden = false; });
})();
