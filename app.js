'use strict';
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const cards = all('.card');
const photos = all('.photos button');

function dark(on) {
  document.documentElement.classList.toggle('dark',on);
  $('#theme').setAttribute('aria-pressed',String(on));
  $('#theme').textContent = on ? '☀' : 'dark';
}
try { dark(localStorage.getItem('inamigos-theme')==='dark'); } catch {}
$('#theme').onclick = () => {
  const on = !document.documentElement.classList.contains('dark');
  dark(on);
  try { localStorage.setItem('inamigos-theme',on?'dark':'light'); } catch {}
};
$('#lang').onchange = e => location.assign(e.target.value + location.hash);

// The first slide introduces the foundation. The others reuse the project content.
const original = $('#copy').innerHTML;
const illustration = $('#art').getAttribute('alt');
const action = $('.intro .btn');
const explore = action.innerHTML;
let current = 0;
function slide(step) {
  const total = cards.length + 1;
  current = (current + step + total) % total;
  const card = cards[current-1];
  const photo = photos[current-1]?.querySelector('img');
  $('#copy').innerHTML = original;
  if (card) {
    $('#copy .label').textContent = card.querySelector('.topic').textContent;
    $('#copy h1').textContent = card.querySelector('h3').textContent;
    $('#copy p').textContent = card.querySelector('p').textContent;
  }
  $('#art').src = photo?.src || 'assets/reading.png';
  $('#art').alt = photo?.alt || illustration;
  $('#art').classList.toggle('photo',Boolean(card));
  action.href = card ? '#'+card.id : '#projects';
  action.innerHTML = card ? card.querySelector('h3').textContent+' ↓' : explore;
  $('.visual span').textContent = '0'+(current+1)+' / 0'+total;
}
$('.visual .prev').onclick = () => slide(-1);
$('.visual .next').onclick = () => slide(1);

function filter(id) {
  $('#filter').value = id;
  cards.forEach(card => card.hidden = Boolean(id) && card.id!==id);
}
$('#filter').onchange = e => filter(e.target.value);
function reveal(id) {
  const selected = cards.find(card => card.id===id);
  if (!selected) return;
  filter(id);
  selected.querySelector('details').open = true;
  selected.querySelector('summary').focus({preventScroll:true});
  $('#projects').scrollIntoView();
}
action.onclick = () => { if(current) reveal(cards[current-1].id); else filter(''); };
window.addEventListener('hashchange',()=>reveal(location.hash.slice(1)));
if (location.hash) reveal(location.hash.slice(1));
$('#chooser').onclick = () => $('#quiz').showModal();
all('.choices button').forEach(button => button.onclick = () => {
  $('#quiz').close();
  reveal(button.value);
});
all('dialog').forEach(dialog => {
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.onclick = e => { if(e.target===dialog) dialog.close(); };
});

let active = 0;
function showImage(i) {
  active = (i+photos.length)%photos.length;
  const photo = photos[active].querySelector('img');
  $('#light img').src = photo.src;
  $('#light img').alt = photo.alt;
  $('#light span').textContent = photos[active].dataset.name+' • '+(active+1)+' / '+photos.length;
}
photos.forEach((button,i) => button.onclick = () => {
  showImage(i);
  $('#light').showModal();
});
$('#light .prev').onclick = () => showImage(active-1);
$('#light .next').onclick = () => showImage(active+1);
$('#light').onkeydown = e => {
  if(e.key==='ArrowLeft') showImage(active-1);
  if(e.key==='ArrowRight') showImage(active+1);
};

// Only contact YouTube after an explicit play request.
const play = $('#player button');
$('#movie').onchange = () => {
  $('#player').replaceChildren(play);
  $('#youtube').href = $('#movie').value==='uploads'
    ? 'https://www.youtube.com/channel/UC9mj2X4Sc_im-Q1OC3cDC8w/videos'
    : 'https://www.youtube.com/watch?v=Wv50y2ahHls';
};
play.onclick = () => {
  const frame = document.createElement('iframe');
  const path = $('#movie').value==='uploads'
    ? 'videoseries?list=UU9mj2X4Sc_im-Q1OC3cDC8w&' : 'Wv50y2ahHls?';
  frame.src = 'https://www.youtube-nocookie.com/embed/'+path+'autoplay=1';
  frame.title = $('#movie').selectedOptions[0].textContent;
  frame.allow = 'autoplay; encrypted-media; picture-in-picture';
  frame.allowFullscreen = true;
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  $('#player').replaceChildren(frame);
};
function scrollState(){ $('#back').hidden = scrollY < 540; }
window.addEventListener('scroll',scrollState,{passive:true});
scrollState();

if ('IntersectionObserver' in window && !reduced.matches) {
  const observer = new IntersectionObserver(entries=>{
    for(const entry of entries) {
      if (!entry.isIntersecting) continue;
      const el = entry.target;
      observer.unobserve(el);
      el.classList.add('appear');
      if(!el.matches('.stats')) continue;
      const start = performance.now();
      const format = new Intl.NumberFormat(document.documentElement.lang+'-IN');
      function tick(time){
        const t = Math.max(0,Math.min(1,(time-start)/950));
        all('[data-count]').forEach(n => {
          n.textContent=format.format(Math.round(Number(n.dataset.count)*(1-(1-t)**3)))+'+';
        });
        if(t<1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }
  });
  all('.stats,.card,.photos button,.stories article').forEach(el=>observer.observe(el));
}
