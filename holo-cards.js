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

  // 2. Sport Filter + Restrained 3D Tilt & Modal with Checklist Spec & Prev/Next
  const modal = document.getElementById('cardModal');
  const modalStage = document.getElementById('modalCardStage');
  const modalPlayer = document.getElementById('modalPlayer');
  const modalSet = document.getElementById('modalSet');
  const modalType = document.getElementById('modalType');
  const modalStory = document.getElementById('modalStory');
  const modalCounter = document.getElementById('modalCounter');
  const allSlots = Array.from(document.querySelectorAll('.card-slot'));
  let activeSlotIdx = 0;

  const getVisibleSlots = () => allSlots.filter((s) => !s.classList.contains('hidden'));

  const openModalForSlot = (slot) => {
    if (!slot || !modal) return;
    const visible = getVisibleSlots();
    activeSlotIdx = Math.max(0, visible.indexOf(slot));
    modalPlayer.textContent = slot.dataset.player || '';
    modalSet.textContent = slot.dataset.set || '';
    modalType.textContent = slot.dataset.type || '';
    modalStory.textContent = slot.dataset.story || '';
    if (modalCounter) modalCounter.textContent = `${activeSlotIdx + 1} / ${visible.length}`;
    const checklistEl = document.getElementById('modalChecklist');
    if (checklistEl) {
      const grade = slot.querySelector('.slab-grade')?.textContent?.trim() || 'Raw';
      const label = slot.querySelector('.slab-label-title')?.textContent?.trim() || '';
      const rows = [
        ['Year / Set', slot.dataset.set || '-'],
        ['Player', (slot.dataset.player || '-').split('·')[0].trim()],
        ['Parallel / Insert', slot.dataset.type || label || '-'],
        ['Grade / Serial', grade],
      ];
      checklistEl.innerHTML = rows
        .map(([k, v]) => `<div class="checklist-item"><dt>${k}</dt><dd>${v}</dd></div>`)
        .join('');
    }
    modalStage.innerHTML = '';
    const clone = slot.querySelector('.holo-perspective').cloneNode(true);
    modalStage.appendChild(clone);
    modal.classList.add('open');
  };

  const stepModal = (delta) => {
    const visible = getVisibleSlots();
    if (!visible.length) return;
    const nextIdx = (activeSlotIdx + delta + visible.length) % visible.length;
    openModalForSlot(visible[nextIdx]);
  };

  document.querySelectorAll('.filter-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter || 'all';
      document.querySelectorAll('.filter-pill').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      allSlots.forEach((slot) => {
        const match = filter === 'all' || slot.dataset.sport === filter;
        slot.classList.toggle('hidden', !match);
      });
    });
  });

  allSlots.forEach((slot) => {
    const card = slot.querySelector('.holo-card');
    if (!card) return;
    const labelTitle = slot.querySelector('.slab-label-title');
    if (labelTitle && !labelTitle.title) {
      labelTitle.title = labelTitle.textContent?.trim() || '';
    }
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

    card.addEventListener('click', () => openModalForSlot(slot));
  });

  document.getElementById('modalPrev')?.addEventListener('click', () => stepModal(-1));
  document.getElementById('modalNext')?.addEventListener('click', () => stepModal(1));
  document.getElementById('modalClose')?.addEventListener('click', () => modal?.classList.remove('open'));
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('open');
  });
  document.addEventListener('keydown', (e) => {
    if (!modal?.classList.contains('open')) return;
    if (e.key === 'Escape') modal.classList.remove('open');
    if (e.key === 'ArrowLeft') stepModal(-1);
    if (e.key === 'ArrowRight') stepModal(1);
  });

  // 4. Listening Room Mini Vinyl Player (Multi-track + Progress)
  const playlist = window.LISTENING_PLAYLIST || [];
  let currentIdx = 0;
  const audio = document.getElementById('audioEl');
  const disc = document.getElementById('vinylDisc');
  const playBtn = document.getElementById('playPauseBtn');
  const prevBtn = document.getElementById('prevTrackBtn');
  const nextBtn = document.getElementById('nextTrackBtn');
  const progress = document.getElementById('playerProgress');
  const timeEl = document.getElementById('playerTime');
  const dock = document.getElementById('playerDock');
  const collapseBtn = document.getElementById('collapsePlayerBtn');

  let isPlaying = false;
  const fmt = (sec) => {
    if (!Number.isFinite(sec)) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const setPlayingUI = (playing) => {
    isPlaying = playing;
    disc?.classList.toggle('playing', playing);
    if (playBtn) playBtn.textContent = playing ? '❚❚' : '▶';
  };

  const loadTrack = (idx, autoPlay = false) => {
    if (!playlist.length) return;
    currentIdx = (idx + playlist.length) % playlist.length;
    const t = playlist[currentIdx];
    document.getElementById('playerTitle').textContent = `${currentIdx + 1}/${playlist.length} · ${t.title}`;
    document.getElementById('playerComposer').textContent = t.composer;
    document.getElementById('playerNote').textContent = t.note;
    if (audio) {
      audio.src = t.src;
      if (progress) progress.value = 0;
      if (timeEl) timeEl.textContent = '0:00 / 0:00';
      if (autoPlay) {
        audio.play().then(() => setPlayingUI(true)).catch(() => setPlayingUI(false));
      }
    }
  };

  loadTrack(0, false);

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
        setPlayingUI(false);
      }
    }
  });

  prevBtn?.addEventListener('click', () => loadTrack(currentIdx - 1, true));
  nextBtn?.addEventListener('click', () => loadTrack(currentIdx + 1, true));
  audio?.addEventListener('ended', () => loadTrack(currentIdx + 1, true));
  audio?.addEventListener('timeupdate', () => {
    if (!audio.duration) return;
    if (progress) progress.value = (audio.currentTime / audio.duration) * 100;
    if (timeEl) timeEl.textContent = `${fmt(audio.currentTime)} / ${fmt(audio.duration)}`;
  });
  progress?.addEventListener('input', () => {
    if (audio && audio.duration) {
      audio.currentTime = (progress.value / 100) * audio.duration;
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
