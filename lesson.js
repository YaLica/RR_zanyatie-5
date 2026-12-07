'use strict';
const home = document.getElementById('home');
const filesPage = document.getElementById('files');
const gym = document.getElementById('gym');
const gymVideo = document.getElementById('gymVideo');
const gymError = gym.querySelector('.media-error');
gymVideo.addEventListener('error', () => { gymError.hidden = false; });
gymVideo.addEventListener('loadedmetadata', () => { gymError.hidden = true; });
const chainPage = document.getElementById('chain');
const phon = document.getElementById('phon');
const wordPlayer = document.getElementById('wordPlayer');
const lesson = document.getElementById('lesson');
const instruction = document.getElementById('instruction');
const scene = document.getElementById('scene');
const lightbox = document.getElementById('fullPicture');
const fullImage = document.getElementById('fullImage');
const tracks = [...document.querySelectorAll('audio')];
const changeAt = 10.026;
let raf = 0;
function refreshLightbox() {
  const img = scene.children[scene.dataset.frame === 'scarves' ? 1 : 0];
  if (fullImage.getAttribute('src') !== img.getAttribute('src')) {
    fullImage.src = img.getAttribute('src');
    fullImage.alt = img.alt;
  }
}
function syncScene() {
  const next = instruction.currentTime >= changeAt ? 'scarves' : 'children';
  if (scene.dataset.frame === next) return;
  scene.dataset.frame = next;
  if (lightbox.open) refreshLightbox();
}
function tick() {
  raf = 0;
  syncScene();
  if (!instruction.paused && !instruction.ended) raf = requestAnimationFrame(tick);
}
function stopTick() {
  if (raf) cancelAnimationFrame(raf);
  raf = 0;
  syncScene();
}
for (const name of ['loadedmetadata','seeking','seeked','timeupdate','playing']) instruction.addEventListener(name, syncScene);
instruction.addEventListener('playing', () => { if (!raf) raf = requestAnimationFrame(tick); });
instruction.addEventListener('pause',stopTick);
instruction.addEventListener('ended',stopTick);
document.addEventListener('visibilitychange',syncScene);
tracks.forEach(track => track.addEventListener('play', () => {
  tracks.forEach(other => { if (other !== track && !other.paused) other.pause(); });
}));
document.getElementById('enlarge').addEventListener('click', () => {
  refreshLightbox();
  lightbox.showModal();
});
function showPage(moveFocus) {
  const isLesson = location.hash === '#lesson';
  const isPhon = location.hash === '#phon';
  const isChain = location.hash === '#chain';
  const isGym = location.hash === '#gym';
  const isFiles = location.hash === '#files';
  filesPage.hidden = !isFiles;
  gym.hidden = !isGym;
  if (!isGym && !gymVideo.paused) gymVideo.pause();
  chainPage.hidden = !isChain;
  tracks.forEach(track => { if (!track.paused) track.pause(); });
  if (!isLesson) {
    if (lightbox.open) lightbox.close();
    tracks.forEach(track => { if (track.readyState) track.currentTime = 0; });
    syncScene();
  }
  home.hidden = isLesson || isPhon || isChain || isGym || isFiles;
  phon.hidden = !isPhon;
  lesson.hidden = !isLesson;
  if (moveFocus) {
    document.getElementById(isLesson ? 'lessonTitle' : isPhon ? 'phonTitle' : isChain ? 'chainTitle' : isGym ? 'gymTitle' : isFiles ? 'filesTitle' : 'homeTitle').focus({preventScroll:true});
    window.scrollTo({top:0,behavior:'instant'});
  }
}
window.addEventListener('hashchange', () => showPage(true));
showPage(false);

let activeCard = null;
let generation = 0;
function clearCard() {
  activeCard?.removeAttribute('data-playing');
  activeCard = null;
}
wordPlayer.addEventListener('ended', clearCard);
wordPlayer.addEventListener('pause', () => { if (wordPlayer.paused) clearCard(); });
window.addEventListener('hashchange', () => { generation++; clearCard(); });
phon.addEventListener('click', event => {
  const card = event.target.closest('.phon-word');
  if (!card || phon.hidden) return;
  const run = ++generation;
  clearCard();
  activeCard = card;
  card.setAttribute('data-playing','');
  const file = card.dataset.word;
  if (wordPlayer.getAttribute('src') !== file) wordPlayer.src = file;
  else if (wordPlayer.readyState) wordPlayer.currentTime = 0;
  wordPlayer.play().catch(() => { if (run === generation) clearCard(); });
});
