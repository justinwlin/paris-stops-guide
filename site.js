const data = JSON.parse(document.querySelector('#guide-data').textContent);
const byId = new Map(data.map(stop => [stop.id, stop]));
const dialog = document.querySelector('#preview');
const status = document.querySelector('#filter-status');
let lastPin = null, jumping = false;
function filter(next) {
  let n = 0;
  document.querySelectorAll('.filter').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === next)));
  document.querySelectorAll('.card').forEach(c => {
    c.hidden = next !== 'all' && c.dataset.group !== next;
    if (!c.hidden) n++;
  });
  document.querySelectorAll('.pin').forEach(p => p.hidden = next !== 'all' && p.dataset.group !== next);
  status.textContent = `${n} ${n === 1 ? 'stop' : 'stops'} shown`;
}
document.querySelectorAll('.filter').forEach(b => b.addEventListener('click', () => filter(b.dataset.filter)));
document.querySelectorAll('.carousel').forEach(figure => {
  const s = byId.get(figure.dataset.stop), img = figure.querySelector('img'), text = figure.querySelector('figcaption');
  let i = 0;
  figure.querySelectorAll('button').forEach(btn => btn.addEventListener('click', () => {
    i = (i + Number(btn.dataset.delta) + s.photos.length) % s.photos.length;
    img.src = s.photos[i].file;
    img.alt = s.photos[i].caption;
    text.textContent = `${i + 1} / ${s.photos.length} · ${s.photos[i].caption}`;
  }));
});
if (typeof dialog.showModal === 'function') {
  const get = selector => dialog.querySelector(selector);
  document.querySelectorAll('.pin').forEach(pin => pin.addEventListener('click', e => {
    if (e.metaKey || e.altKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    lastPin = pin;
    const s = byId.get(pin.dataset.stop);
    const photo = get('img');
    photo.src = s.photos[0].file; photo.alt = s.photos[0].caption;
    get('.tag').textContent = s.category; get('.tag').className = `tag ${s.group}`;
    get('h2').textContent = s.name;
    get('.address').textContent = s.address;
    get('.hours').textContent = s.hours;
    get('.maps').href = s.map;
    get('.full').href = `#${s.id}`;
    dialog.showModal(); dialog.scrollTop = 0;
  }));
  get('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  get('.full').addEventListener('click', event => {
    event.preventDefault();
    const card = document.querySelector(get('.full').hash);
    jumping = true;
    dialog.close();
    history.replaceState(null,'',`#${card.id}`);
    card.querySelector('h3').focus({preventScroll:true});
    card.scrollIntoView({block:'start'});
  });
  dialog.addEventListener('close', () => {
    if (!jumping) lastPin?.focus({preventScroll:true});
    jumping = false;
  });
}
