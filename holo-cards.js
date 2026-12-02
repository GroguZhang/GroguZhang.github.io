(() => {
  // 1. Theme toggle (Day Gallery / Night Study)
  const themeBtn = document.getElementById('themeToggle');
  const savedTheme = localStorage.getItem('gz_theme');
  if (savedTheme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
    if (themeBtn) themeBtn.textContent = '日间画廊';
  }
  themeBtn?.addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (isDark) {
      document.documentElement.removeAttribute('data-theme');
      localStorage.setItem('gz_theme', 'light');
      themeBtn.textContent = '夜间书房';
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('gz_theme', 'dark');
      themeBtn.textContent = '日间画廊';
    }
  });

  // 2. Sport filter pills
  const filterBar = document.getElementById('filterBar');
  const slots = Array.from(document.querySelectorAll('.card-slot'));
  filterBar?.addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-pill');
    if (!btn) return;
    filterBar.querySelectorAll('.filter-pill').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const sport = btn.dataset.filter;
    slots.forEach((slot) => {
      slot.classList.toggle('hidden', sport !== 'all' && slot.dataset.sport !== sport);
    });
  });

  // 3. Restrained 3D Tilt & Modal
  const modal = document.getElementById('cardModal');
  const modalStage = document.getElementById('modalCardStage');
  const modalPlayer = document.getElementById('modalPlayer');
  const modalSet = document.getElementById('modalSet');
  const modalType = document.getElementById('modalType');
  const modalStory = document.getElementById('modalStory');

  document.querySelectorAll('.holo-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      card.classList.add('active');
      card.style.setProperty('--pointer-x', `${x}%`);
      card.style.setProperty('--pointer-y', `${y}%`);
      card.style.setProperty('--background-x', `${x}%`);
      card.style.setProperty('--background-y', `${y}%`);
      card.style.setProperty('--rx', `${((y - 50) / 50) * -8}deg`);
      card.style.setProperty('--ry', `${((x - 50) / 50) * 8}deg`);
      card.style.setProperty('--card-opacity', '1');
    });

    card.addEventListener('pointerleave', () => {
      card.classList.remove('active');
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
      card.style.setProperty('--card-opacity', '0');
    });

    card.addEventListener('click', () => {
      const slot = card.closest('.card-slot');
      if (!slot || !modal) return;
      modalPlayer.textContent = slot.dataset.player || '';
      modalSet.textContent = slot.dataset.set || '';
      modalType.textContent = slot.dataset.type || '';
      modalStory.textContent = slot.dataset.story || '';
      modalStage.innerHTML = '';
      const clone = slot.querySelector('.holo-perspective').cloneNode(true);
      modalStage.appendChild(clone);
      modal.classList.add('open');
    });
  });

  document.getElementById('modalClose')?.addEventListener('click', () => modal?.classList.remove('open'));
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('open');
  });

  // 4. Listening Room Mini Vinyl Player
  const playlist = window.LISTENING_PLAYLIST || [];
  const track = playlist[0];
  const audio = document.getElementById('audioEl');
  const disc = document.getElementById('vinylDisc');
  const playBtn = document.getElementById('playPauseBtn');
  const dock = document.getElementById('playerDock');
  const collapseBtn = document.getElementById('collapsePlayerBtn');

  if (track) {
    document.getElementById('playerTitle').textContent = track.title;
    document.getElementById('playerComposer').textContent = track.composer;
    document.getElementById('playerNote').textContent = track.note;
    if (audio && track.src) audio.src = track.src;
  }

  let isPlaying = false;
  const setPlayingUI = (playing) => {
    isPlaying = playing;
    disc?.classList.toggle('playing', playing);
    if (playBtn) playBtn.textContent = playing ? '❚❚' : '▶';
  };

  playBtn?.addEventListener('click', async () => {
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setPlayingUI(false);
    } else {
      try {
        await audio.play();
        setPlayingUI(true);
      } catch {
        // 若尚未放入本地 MP3 文件，仍提示用户路径位置
        document.getElementById('playerNote').textContent =
          '提示：请将音频文件放入 assets/audio/new_world_largo.mp3 即可直接播放。';
      }
    }
  });

  collapseBtn?.addEventListener('click', () => {
    dock?.classList.toggle('collapsed');
    collapseBtn.textContent = dock?.classList.contains('collapsed') ? '▴' : '▾';
  });

  document.getElementById('focusPlayerBtn')?.addEventListener('click', () => {
    dock?.classList.remove('collapsed');
    if (collapseBtn) collapseBtn.textContent = '▾';
  });
})();
