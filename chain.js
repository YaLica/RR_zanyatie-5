'use strict';
(() => {
  const page = document.getElementById('chain');
  const get = id => document.getElementById(id);
  const player=get('chainPlayer'), introAudio=get('chainIntroAudio');
  const trail=get('chainTrail'), current=get('chainCurrent'), options=get('chainOptions'), status=get('chainStatus');
  const step=get('chainStep'), count=get('chainCount'), progress=get('chainProgress'), next=get('chainNext'), restart=get('chainRestart');
  const plan=ChainPlan, routeKey='skoro-v-shkolu-05-chain-last-v1';
  let chain=plan.routes[0], lastRoute=-1;
  try {
    const saved=localStorage.getItem(routeKey);
    if(saved!==null && /^\d+$/.test(saved)) lastRoute=Number(saved);
  } catch {}
  const labels={som:'сом',mak:'мак',kot:'кот',tron:'трон',nos:'нос',syr:'сыр',rak:'рак',kran:'кран',
    nasos:'насос',stakan:'стакан',nosok:'носок',kover:'ковёр',robot:'робот',topor:'топор',ryba:'рыба',
    dom:'дом',rot:'рот',luk:'лук',kit:'кит',stol:'стол',slon:'слон',most:'мост',les:'лес',
    shar:'шар',lak:'лак',lyzhi:'лыжи'};
  const won='победа.mp3', lost='проигрыш.mp3';
  const picture = word => 'card-'+word+'.jpg';
  let index=0, collected=1, correct=false, busy=false, completed=false;
  let active=null, stamp=0, onFinish=null;
  function clearSound() { active?.removeAttribute('data-playing'); active=null; }
  function stopSound() { ++stamp; onFinish=null; player.pause(); clearSound(); }
  function beginSound(file,button,finish) {
    const playID = ++stamp;
    clearSound();
    introAudio.pause();
    onFinish = finish || null;
    active=button;
    button?.setAttribute('data-playing','');
    if(player.getAttribute('src')!==file) player.src=file;
    else if(player.readyState) player.currentTime=0;
    player.play().catch(() => {
      if (playID !== stamp) return;
      clearSound();
      const done=onFinish; onFinish=null; done?.();
    });
  }
  player.addEventListener('ended', () => {
    clearSound();
    const done=onFinish; onFinish=null; done?.();
  });
  player.addEventListener('pause', () => { if(player.paused) clearSound(); });
  function listenHTML(word,cls) {
    return '<button class="'+cls+'" type="button" data-listen="'+word+'" aria-label="Послушать: '+labels[word]+'"><img src="'+picture(word)+'" alt=""></button>';
  }
  function renderTrail() {
    trail.innerHTML=chain.slice(0,collected).map(word=>listenHTML(word,'chain-link')).join('<span class="chain-divider" aria-hidden="true">→</span>');
    trail.lastElementChild?.setAttribute('aria-current','true');
    trail.scrollLeft = trail.scrollWidth;
    count.textContent='Слов в цепочке: '+collected+' из '+chain.length;
    progress.setAttribute('aria-valuenow',String(collected));
    progress.firstElementChild.style.width=(collected/chain.length*100)+'%';
  }
  function renderCurrent(word) {
    current.innerHTML='<span>'+ (index===0 && collected===1?'Первое слово':'Последнее слово цепочки')+'</span>'+listenHTML(word,'chain-listen');
  }
  function setPickState() {
    options.querySelectorAll('.chain-pick').forEach(button=>{
      button.disabled = busy || correct || button.closest('.chain-choice').dataset.result==='wrong';
    });
  }
  function renderRound() {
    correct=false; busy=false; completed=false;
    renderTrail();
    renderCurrent(chain[index]);
    step.textContent='Шаг '+(index+1)+' из '+(chain.length-1);
    options.hidden=false; current.hidden=false; status.textContent='';
    options.innerHTML=plan.optionsFor(chain,index).map(word=>
      '<div class="chain-choice" data-option="'+word+'">'+listenHTML(word,'chain-listen')+
      '<button class="chain-pick" data-pick="'+word+'" type="button" aria-label="Выбрать: '+labels[word]+'">Выбрать</button></div>').join('');
    next.hidden=true; restart.hidden=true;
  }
  function playWord(word, button) {
    if (busy) return;
    beginSound('word-'+word+'.mp3', button);
  }
  function pick(button) {
    if (busy || correct || completed || button.disabled) return;
    const word=button.dataset.pick, card=button.closest('.chain-choice');
    const right=word===chain[index+1];
    busy=true; correct=right;
    card.dataset.result=right?'right':'wrong';
    button.textContent=right?'Подошло ✓':'Не подходит';
    status.textContent=right?'Это слово встало в цепочку.':'Послушай варианты ещё раз.';
    if(right) { collected = index+2; renderTrail(); renderCurrent(word); }
    setPickState();
    beginSound(right?won:lost,null,()=>{
      busy=false;setPickState();
      if(right) next.hidden=false;
    });
  }
  function begin() {
    stopSound();
    lastRoute=plan.pickIndex(lastRoute);
    chain=plan.routes[lastRoute];
    try { localStorage.setItem(routeKey,String(lastRoute)); } catch {}
    index=0;collected=1;
    renderRound();
  }
  function finishGame() {
    completed=true;stopSound();
    next.hidden=true;options.hidden=true;current.hidden=true;
    step.textContent='Цепочка готова';
    status.textContent='Все 15 слов на месте!';
    restart.hidden=false;
  }
  get('chainStart').addEventListener('click',()=> { location.hash='#chain'; });
  restart.addEventListener('click',begin);
  next.addEventListener('click',()=>{
    if(!correct || busy || completed)return;
    stopSound();
    index++;
    if(index>=chain.length-1){finishGame();return;}
    renderRound();
  });
  page.addEventListener('click',e=>{
    const listen=e.target.closest('[data-listen]');
    if(listen) playWord(listen.dataset.listen,listen);
    const answer=e.target.closest('[data-pick]');
    if(answer) pick(answer);
  });
  introAudio.addEventListener('play',stopSound);
  window.addEventListener('hashchange',()=>{
    stopSound(); introAudio.pause();
    if(location.hash==='#chain') begin();
  });
  if(location.hash==='#chain') begin();
})();
