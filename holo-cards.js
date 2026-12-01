(function () {
  function bindHoloCard(card) {
    let bounds = null;

    function updatePointer(clientX, clientY) {
      if (!bounds) bounds = card.getBoundingClientRect();
      const x = Math.max(0, Math.min(1, (clientX - bounds.left) / bounds.width));
      const y = Math.max(0, Math.min(1, (clientY - bounds.top) / bounds.height));

      const px = (x * 100).toFixed(2) + '%';
      const py = (y * 100).toFixed(2) + '%';
      const bgX = (25 + x * 50).toFixed(2) + '%';
      const bgY = (25 + y * 50).toFixed(2) + '%';

      // Max tilt: +-14deg
      const ry = ((x - 0.5) * 28).toFixed(2) + 'deg';
      const rx = ((0.5 - y) * 24).toFixed(2) + 'deg';

      card.style.setProperty('--pointer-x', px);
      card.style.setProperty('--pointer-y', py);
      card.style.setProperty('--background-x', bgX);
      card.style.setProperty('--background-y', bgY);
      card.style.setProperty('--rx', rx);
      card.style.setProperty('--ry', ry);
      card.style.setProperty('--card-opacity', '0.92');
    }

    card.addEventListener('pointerenter', () => {
      bounds = card.getBoundingClientRect();
      card.classList.add('active');
    });

    card.addEventListener('pointermove', (e) => {
      updatePointer(e.clientX, e.clientY);
    });

    card.addEventListener('pointerleave', () => {
      bounds = null;
      card.classList.remove('active');
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
      card.style.setProperty('--card-opacity', '0');
    });
  }

  document.querySelectorAll('.holo-card').forEach(bindHoloCard);

  // Modal inspection
  const modal = document.getElementById('cardModal');
  const modalStage = document.getElementById('modalCardStage');
  const modalPlayer = document.getElementById('modalPlayer');
  const modalSet = document.getElementById('modalSet');
  const modalType = document.getElementById('modalType');
  const modalStory = document.getElementById('modalStory');

  document.querySelectorAll('.card-slot').forEach((slot) => {
    const holo = slot.querySelector('.holo-card');
    holo.addEventListener('click', () => {
      const clone = holo.cloneNode(true);
      clone.classList.remove('active');
      clone.style.setProperty('--rx', '0deg');
      clone.style.setProperty('--ry', '0deg');
      clone.style.setProperty('--card-opacity', '0');

      modalStage.innerHTML = '';
      const wrap = document.createElement('div');
      wrap.className = 'holo-perspective';
      wrap.appendChild(clone);
      modalStage.appendChild(wrap);
      bindHoloCard(clone);

      modalPlayer.textContent = slot.dataset.player || '';
      modalSet.textContent = slot.dataset.set || '';
      modalType.textContent = slot.dataset.type || '';
      modalStory.textContent = slot.dataset.story || '';
      modal.classList.add('open');
    });
  });

  document.getElementById('modalClose').addEventListener('click', () => {
    modal.classList.remove('open');
  });
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('open');
  });
})();
