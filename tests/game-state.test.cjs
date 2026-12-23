const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

function harness() {
  const storage = new Map(), nodes = new Map();
  const node = (id) => ({
    id, textContent: '', innerHTML: '', onclick: null, dataset: {},
    classList: { values: new Set(id === 'overlay' ? [] : ['hidden']),
      add(v) { this.values.add(v); }, remove(v) { this.values.delete(v); },
      contains(v) { return this.values.has(v); } },
    querySelector() { return node(id + '-card'); }, addEventListener() {},
  });
  const canvas = node('game');
  canvas.width = 960; canvas.height = 540;
  canvas.getContext = () => new Proxy({}, {
    get(t,k) { return k in t ? t[k] : () => {}; },
    set(t,k,v) { t[k]=v; return true; },
  });
  nodes.set('game', canvas);
  const document = {
    getElementById(id) { if (!nodes.has(id)) nodes.set(id,node(id)); return nodes.get(id); },
    querySelectorAll() { return []; }, addEventListener() {},
  };
  const context = {
    document,
    localStorage: { getItem(k) { return storage.has(k) ? storage.get(k) : null; },
      setItem(k,v) { storage.set(k,String(v)); } },
    performance: { now: () => 1000 }, requestAnimationFrame() {}, setTimeout() {},
    Date, Math, Set, Array, Number, JSON, console,
  };
  const file = path.join(__dirname,'../game/marblebound/game.js');
  let source = fs.readFileSync(file,'utf8');
  const expose = 'globalThis.__gameTest = { resetGame, saveGame, loadGame, continueGame, validateSave, ' +
    'state: () => ({ realm:currentRealm, unlocked:[...unlockedRealms], completed:[...completedRealms], ' +
    'relics:[...collectedRelics], score, hp:player.hp, x:player.x, y:player.y, ' +
    'abilities:[...player.abilities], won, realmRelics:relics.map(r=>({id:r.id,got:r.got})) }), ' +
    'setState:(realm,unlocked,completed,relics) => { currentRealm=realm; ' +
    'unlockedRealms=new Set(unlocked); completedRealms=new Set(completed); collectedRelics.clear(); ' +
    'relics.forEach(id=>collectedRelics.add(id)); score=collectedRelics.size; buildRealm(realm); }, ' +
    'setPlayer:(x,y,hp=5)=>{player.x=x;player.y=y;player.hp=hp;}, ' +
    'setAbilities:(a)=>{player.abilities=new Set(a);}, saveKey:SAVE_KEY };\n})();';
  source = source.replace(/\}\)\(\);\s*$/, expose);
  vm.runInNewContext(source,context,{filename:file});
  return { game:context.__gameTest, storage };
}

test('seven-realm campaign starts with two Mossbound relics', () => {
  const {game}=harness(); game.resetGame();
  const s=game.state();
  assert.equal(s.realm,0);
  assert.equal(s.realmRelics.length,2);
  assert.equal(new Set(s.realmRelics.map(r=>r.id)).size,2);
});

test('save/load restores exact relic IDs, progression, abilities, health and position', () => {
  const {game}=harness();
  game.setState(2,[0,1,2],[0,1],[0,1,2]);
  game.setAbilities(['Root Step','Ember Dash']);
  game.setPlayer(320,280,4);
  assert.equal(game.saveGame(),true);
  game.setState(0,[0],[],[]);
  game.setPlayer(100,320,5);
  assert.equal(game.loadGame(),true);
  const s=game.state();
  assert.equal(s.realm,2);
  assert.equal(JSON.stringify(s.relics.sort()),'[0,1,2]');
  assert.equal(JSON.stringify(s.completed),'[0,1]');
  assert.equal(JSON.stringify(s.unlocked),'[0,1,2]');
  assert.equal(JSON.stringify(s.abilities.sort()),'["Ember Dash","Root Step"]');
  assert.equal(s.hp,4); assert.equal(s.x,320); assert.equal(s.y,280);
  assert.equal(JSON.stringify(s.realmRelics),'[{"id":3,"got":false}]');
});

test('save validation rejects duplicate, future-realm, and impossible health data', () => {
  const {game}=harness(); game.setState(0,[0],[],[]); game.setPlayer(100,320);
  const valid={version:2,realm:0,unlockedRealms:[0],completedRealms:[],relicIds:[],
    hp:5,maxHp:5,abilities:[],player:{x:100,y:320},savedAt:1};
  assert.equal(game.validateSave(valid),true);
  assert.equal(game.validateSave({...valid,relicIds:[0,0]}),false);
  assert.equal(game.validateSave({...valid,relicIds:[7]}),false);
  assert.equal(game.validateSave({...valid,hp:0}),false);
});

test('corrupt save is rejected without replacing the active campaign', () => {
  const {game,storage}=harness();
  game.setState(1,[0,1],[0],[0,1,2]); game.setPlayer(200,240,3);
  const before=game.state(); storage.set(game.saveKey,'{broken');
  assert.equal(game.loadGame(),false);
  const after=game.state();
  assert.equal(after.realm,before.realm);
  assert.equal(JSON.stringify(after.relics.sort()),JSON.stringify(before.relics.sort()));
  assert.equal(after.hp,before.hp);
});

 
test('completed campaign reload restores the victory state', () => {
  const {game}=harness();
  game.setState(6,[0,1,2,3,4,5,6],[0,1,2,3,4,5,6],[0,1,2,3,4,5,6,7]);
  game.setAbilities(['Root Step','Ember Dash','Frost Shield','Gear Break','Reflect','Vine Grasp','Matter Resonance']);
  game.setPlayer(100,320,5);
  assert.equal(game.saveGame(),true);
  game.setState(0,[0],[],[]);
  game.setAbilities([]);
  game.continueGame();
  assert.equal(game.state().won,true);
});
