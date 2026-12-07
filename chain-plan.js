'use strict';
// Звуковая цепочка: сравниваем звуки, а не буквы. Знак ʲ означает мягкость.
const ChainPlan = (() => {
  const edges = Object.freeze({
    som:['с','м'], mak:['м','к'], kot:['к','т'], tron:['т','н'],
    nos:['н','с'], syr:['с','р'], rak:['р','к'], kran:['к','н'],
    nasos:['н','с'], stakan:['с','н'], nosok:['н','к'], kover:['к','р'],
    robot:['р','т'], topor:['т','р'], ryba:['р','а']
  });
  const firstSound = Object.freeze({
    ...Object.fromEntries(Object.entries(edges).map(([word,[first]])=>[word,first])),
    dom:'д', rot:'р', luk:'л', kit:'кʲ', stol:'с', slon:'с',
    most:'м', les:'лʲ', shar:'ш', lak:'л', lyzhi:'л'
  });
  const words = Object.keys(edges), gallery = Object.keys(firstSound);
  const routes = [], path = ['som'], used = new Set(path);
  function walk(word) {
    if (path.length===words.length) {
      if(word==='ryba') routes.push(Object.freeze([...path]));
      return;
    }
    for (const candidate of words) {
      if (used.has(candidate) || edges[candidate][0]!==edges[word][1]) continue;
      if ((candidate==='ryba') !== (path.length===words.length-1)) continue;
      path.push(candidate);used.add(candidate);
      walk(candidate);
      path.pop();used.delete(candidate);
    }
  }
  walk('som');
  Object.freeze(routes);
  function pickIndex(last=-1,random=Math.random) {
    if (!Number.isInteger(last) || last<0 || last>=routes.length) return Math.floor(random()*routes.length);
    const i=Math.floor(random()*(routes.length-1));
    return i>=last ? i+1 : i;
  }
  function shuffle(items,random) {
    const copy=[...items];
    for(let i=copy.length-1;i>0;i--){
      const j=Math.floor(random()*(i+1));
      [copy[i],copy[j]]=[copy[j],copy[i]];
    }
    return copy;
  }
  function optionsFor(route,step,random=Math.random) {
    const answer=route[step+1];
    const usedWords=new Set(route.slice(0,step+1));
    const need = edges[route[step]][1];
    // Не используем среди отвлекающих даже мягкий вариант того же согласного.
    const pool=gallery.filter(word=>!usedWords.has(word) && firstSound[word].replace('ʲ','')!==need);
    return shuffle([answer,...shuffle(pool,random).slice(0,2)],random);
  }
  return Object.freeze({ routes, pickIndex, optionsFor });
})();
if (typeof module!=='undefined' && module.exports) module.exports=ChainPlan;
