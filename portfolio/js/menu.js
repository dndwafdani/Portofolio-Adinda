// Phone menu, and the copy button on the contact page.
(() => {
  const button = document.querySelector('.menu'), list = document.getElementById('menu');
  button.hidden = false; document.documentElement.classList.add('js');
  const set = open => { button.setAttribute('aria-expanded', open); list.classList.toggle('open', open); };
  button.addEventListener('click', () => set(button.getAttribute('aria-expanded') !== 'true'));
  addEventListener('keydown', e => { if (e.key === 'Escape' && list.classList.contains('open')) { set(false); button.focus(); } });
  addEventListener('click', e => { if (!e.target.closest('nav')) set(false); });

  const copy = document.getElementById('copy');
  if (copy) copy.addEventListener('click', async () => {
    const note = document.getElementById('note');
    try { await navigator.clipboard.writeText('wafdani18@gmail.com'); note.textContent = 'Email address copied.'; }
    catch (e) { note.textContent = 'Copying was blocked. Select the address above and copy it.'; }
  });
})();
