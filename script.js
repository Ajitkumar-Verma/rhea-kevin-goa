bindText(); setupReply(); $$('[data-music]').forEach(b => b.onclick = () => Music.toggle());
history.scrollRestoration = 'manual'; scrollTo(0, 0);
const wall = $('#wall'), tiles = $('#tiles'); let cols, rows, run = 0;
$('.plate p').textContent = `${INVITE.bride.first} & ${INVITE.groom.first}`;

/* lay enough square tiles to cover the screen */
function lay() {
  if (wall.classList.contains('turning')) return; const s = innerWidth < 700 ? innerWidth / 4 : innerWidth / Math.round(innerWidth / 130); cols = Math.round(innerWidth / s); rows = Math.ceil(innerHeight / s);
  tiles.style.gridTemplate = `repeat(${rows}, ${s}px) / repeat(${cols}, 1fr)`; tiles.replaceChildren(...Array.from({ length: cols * rows }, () => document.createElement('i')));
}
lay(); addEventListener('resize', lay);
/* tiles turn over in a ring that spreads from the one that was touched */
async function turn(from = Math.floor(rows / 2) * cols + Math.floor(cols / 2)) {
  if (wall.classList.contains('turning')) return; const id = ++run; wall.classList.add('turning'); Music.play(); if (calm) return enter();
  const x0 = from % cols, y0 = Math.floor(from / cols); let far = 0;
  [...tiles.children].forEach((t, i) => { const dx = i % cols - x0, dy = Math.floor(i / cols) - y0, d = Math.hypot(dx, dy) * 120; far = Math.max(far, d); const ax = Math.abs(dx) >= Math.abs(dy) ? `rotateY(${dx < 0 ? -1 : 1}` : `rotateX(${dy < 0 ? 1 : -1}`; t.animate([{ transform: 'none' }, { transform: `translateZ(90px) ${ax}` + '35deg)', offset: .45 }, { transform: `translateZ(0) ${ax}` + '80deg) scale(.9)' }], { duration: 850, delay: d + 260, easing: 'ease-in', fill: 'both' }) });
  setTimeout(() => { if (id === run) show() }, 600); await wait(far + 1150); if (id === run) enter();
}
const show = () => $('#hero').classList.add('open');
function enter() { run++; show(); wall.classList.add('gone', 'turning'); document.body.classList.remove('locked') }
tiles.onclick = e => { const i = [...tiles.children].indexOf(e.target); if (i >= 0) turn(i) }; $('#touch').onclick = () => turn(); $('#skip').onclick = enter;
$('#again').onclick = () => { run++; scrollTo({ top: 0, behavior: 'instant' }); $('#hero').classList.remove('open'); wall.className = ''; document.body.classList.add('locked'); lay() };

const [Y, M, D] = INVITE.wedding.split('-').map(Number), month = $('#month'), pad = (new Date(Y, M - 1, 1).getDay() + 6) % 7;
month.innerHTML = 'Mo Tu We Th Fr Sa Su'.split(' ').map(d => `<b>${d}</b>`).join('') + '<div></div>'.repeat(pad) + Array.from({ length: new Date(Y, M, 0).getDate() }, (_, i) => `<div class="cell${i + 1 === D ? ' day' : ''}" style="--i:${i}"><span>${i + 1}</span></div>`).join('');
onSee(month, null, .5); $('#save').onclick = () => saveEvent({ ...INVITE.events[1], name: 'Wedding' });

const ICON = { palm: 'M50 90C46 66 48 50 56 34M56 34C40 24 24 28 16 42M56 34C44 14 30 12 20 18M56 34C58 14 72 8 84 14M56 34C72 26 86 32 90 48M56 34C66 40 70 52 68 62M30 90h44', church: 'M20 90V50l30-26 30 26v40ZM50 24V8M43 14h14M42 90V70q8-10 16 0v20M46 48h8v10h-8zM10 90h80', glass: 'M24 14h34l-4 30a13 13 0 0 1-26 0ZM41 58v28M28 88h26M66 20l18-6M68 34l20 2M64 46l14 10M28 30h26', fish: 'M10 50c18-28 48-28 64 0-16 28-46 28-64 0ZM74 50l18-16v32ZM26 46v2M42 36c8 8 8 20 0 28M56 38c6 7 6 17 0 24' };
INVITE.events.forEach((ev, i) => {
  const e = document.createElement('div'); e.className = 'card'; e.innerHTML = `<button class="face front" aria-label="Show details"><div><svg viewBox="0 0 100 100" aria-hidden="true"><path d="${ICON[ev.icon] ?? ICON.palm}"/></svg><span></span></div></button><div class="face back"><h3></h3><time></time><p></p><button class="link">Add to calendar</button></div>`;
  $('.front span', e).textContent = $('h3', e).textContent = ev.name; $('p', e).textContent = ev.line; $('.front', e).setAttribute('aria-label', `${ev.name}: show details`);
  $('time', e).textContent = fmt(ev.start, { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit', hour12: true }).replace(',', '');
  const flip = on => { e.classList.toggle('flip', on); $('.back', e).inert = !e.classList.contains('flip'); $('.front', e).inert = e.classList.contains('flip') }; flip(false);
  e.onclick = () => flip(); $('.link', e).onclick = x => { x.stopPropagation(); saveEvent(ev) }; $('#cards').append(e);
  onSee(e, () => setTimeout(() => flip(true), calm ? 0 : 900 + i % 2 * 250), .6);
});
$$('.pop').forEach(e => onSee(e.parentElement, () => $$('.pop', e.parentElement).forEach(p => p.classList.add('in')), .15)); onSee($('#church')); onSee($('.postcard'), null, .2);
$('#map').href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(INVITE.venue.map);
