import assert from 'node:assert/strict';
import { test } from 'node:test';
import { generateLevel, generatorVersion } from '../src/game/generator.ts';
import { gridSizeFor } from '../src/game/progression.ts';
import { getOccupiedPoints, indexArrows, selfCollides, traceRoute, findClosestArrow } from '../src/game/rules.ts';
import { startLevel, restart, planMove, resolveMove, occupiedArrows } from '../src/game/session.ts';
import { sourceCatalog } from '../src/specials/catalog.ts';
import { buildSpecial, validateSpecial } from '../src/specials/build.ts';
import { completeSpecial, emptySpecialProgress, isSpecialUnlocked, normalizeSpecialProgress, restoreSpecialAttempt } from '../src/specials/progress.ts';
import { restoreProgress } from '../src/storage/saveSchema.ts';
import { maximumZoom, screenToBoard } from '../src/ui/viewport.ts';

test('every grid boundary, retry, save migration, and campaign continuation', () => {
  for (const [number,size] of [[9,10],[10,14],[24,14],[25,20],[49,20],[50,24],[74,24],[75,30],[119,30],[120,36],[179,36],[180,40],[249,40],[250,48],[349,48],[350,56],[449,56],[450,64],[500,64],[501,64]]) {
    assert.equal(gridSizeFor(number),size);
    const board=generateLevel(number);
    assert.equal(board.size,size);
    assert.equal(board.usedFallback,false);
    const fresh=startLevel(board);
    assert.deepEqual(restart(board,fresh),fresh);
    assert.deepEqual(restoreProgress(board,fresh,generatorVersion),fresh);
    assert.equal(restoreProgress(board,{...fresh,active:[99999]},generatorVersion-1).level,number);
    const cells=board.arrows.flatMap(getOccupiedPoints);
    assert.ok(Math.max(...cells.map(p=>p.c))-Math.min(...cells.map(p=>p.c)) >= size-4);
    assert.ok(Math.max(...cells.map(p=>p.r))-Math.min(...cells.map(p=>p.r)) >= size-4);
    const remaining=indexArrows(board.arrows);
    for (const id of board.solution) {
      const a=remaining.get(id)!;
      assert.equal(traceRoute(size,a,remaining).blocker,undefined);
      remaining.delete(id);
    }
    assert.equal(remaining.size,0);
  }
});

test('self collision beyond the former coordinate-50 ceiling', () => {
  assert.equal(selfCollides({id:1,row:55,column:55,direction:'right',points:[{r:55,c:60},{r:57,c:60},{r:57,c:53},{r:55,c:53},{r:55,c:55}]}),true);
});

test('all authored Specials are repeatable, legal, cover each defining region, and replay through sessions', () => {
  for (const entry of sourceCatalog()) {
    const board=buildSpecial(entry);
    validateSpecial(entry,board);
    assert.deepEqual(buildSpecial(entry),board);
    let progress=startLevel(board);
    for (const id of board.solution) {
      const move=planMove(board.size,id,occupiedArrows(board,progress),progress)!;
      assert.ok(move);
      progress=resolveMove(progress,move);
      assert.equal(progress.lives,3);
    }
    assert.equal(progress.active.length,0);
  }
});

test('Special locks, idempotent completion, persistence, failure, and 99 to 100', () => {
  const board=buildSpecial(sourceCatalog()[0]);
  const fresh=startLevel(board);
  let state=emptySpecialProgress();
  assert.equal(isSpecialUnlocked(state,1),true);
  assert.equal(isSpecialUnlocked(state,2),false);
  assert.deepEqual(completeSpecial(state,1,fresh),state);
  assert.deepEqual(completeSpecial(state,1,{...fresh,lives:0}),state);
  state=completeSpecial(state,1,{...fresh,active:[]});
  assert.equal(isSpecialUnlocked(state,2),true);
  assert.equal(isSpecialUnlocked(state,3),false);
  assert.deepEqual(completeSpecial(state,1,{...fresh,active:[]}),state);
  assert.deepEqual(normalizeSpecialProgress(JSON.parse(JSON.stringify(state))),state);
  state={...state,attempts:{[board.specialId]:{generator:board.generator,progress:{...fresh,lives:1}}}};
  assert.equal(restoreSpecialAttempt(board,state).lives,1);
  assert.equal(restoreSpecialAttempt({...board,generator:99},state).lives,3);
  state={...state,completedThrough:98};
  state=completeSpecial(state,99,{...fresh,level:99,active:[]});
  assert.equal(isSpecialUnlocked(state,100),true);
  assert.equal(isSpecialUnlocked(state,101),false);
  state=completeSpecial(state,100,{...fresh,level:100,active:[]});
  assert.equal(state.completedThrough,100);
});

test('large-grid zoom permits 44px cells and visible tail/bend/head selection', () => {
  const board=generateLevel(450), cell=48;
  for (const width of [280,320,390,768]) {
    const fittedCell=width/64;
    const zoom=maximumZoom(fittedCell);
    assert.ok(fittedCell*zoom >= 44);
    for (const arrow of board.arrows.slice(0,20)) for (const p of arrow.points) {
      const logical={x:(p.c+0.5)*cell,y:(p.r+0.5)*cell};
      const box={x:logical.x-100,y:logical.y-100,width:3072/zoom,height:3072/zoom};
      const mapped=screenToBoard((logical.x-box.x)*width/box.width,(logical.y-box.y)*width/box.height,width,width,box);
      assert.equal(findClosestArrow(mapped.x,mapped.y,board.arrows,cell,cell*0.48)?.id,arrow.id);
    }
  }
});
