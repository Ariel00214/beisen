import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
function app(){
  const elements=new Map();
  const node=()=>({textContent:'',innerHTML:'',style:{},children:[],classList:{toggle(){},remove(){}},appendChild(child){this.children.push(child)}});
  const document={querySelector(s){if(!elements.has(s))elements.set(s,node());return elements.get(s)},createElement:node};
  const context=vm.createContext({document,Date,Map,Set,console});
  vm.runInContext(script.slice(0,script.indexOf('let editing = null;'))+'\nglobalThis.api={state,parseText,uniqueEvents,workdayKey,buildRows,evaluate,fmtDT};',context);
  return {...context.api,elements};
}
test('only exact duplicates merge; adjacent real punches survive and first/last win',()=>{
  const a=app();a.state.events=a.parseText('2026-09-02 14:30\n2026-09-02 14:31\n2026-09-02 18:05\n2026-09-02 18:06\n2026-09-02 22:12\n2026-09-02 22:13\n2026-09-02 22:13');
  a.buildRows();assert.equal(a.state.rows.length,1);assert.equal(a.state.rows[0].events.length,6);
  assert.equal(a.fmtDT(a.state.rows[0].start),'2026-09-02 14:30');assert.equal(a.fmtDT(a.state.rows[0].end),'2026-09-02 22:13');assert.equal(a.state.rows[0].work,403);
});
test('midnight belongs to previous workday; missing dates are not fabricated',()=>{
  const a=app();a.state.events=a.parseText('2026-09-01 13:00\n2026-09-02 00:12\n2026-09-05 14:00');a.buildRows();
  assert.equal(a.state.rows.length,2);assert.equal(a.state.rows[0].day,'2026-09-01');assert.equal(a.state.rows[0].work,612);assert.equal(a.state.rows[1].end,null);
});
test('meal deduction boundaries and incomplete days',()=>{
  const a=app(),start=new Date('2026-09-01T13:00');
  const short={start,end:new Date('2026-09-01T13:59')};assert.equal(a.evaluate(short),false);
  const exact={start,end:new Date('2026-09-01T14:00')};assert.equal(a.evaluate(exact),true);assert.equal(exact.work,0);
  const standard={start,end:new Date('2026-09-01T22:00')};assert.equal(a.evaluate(standard),true);assert.equal(standard.work,480);
  assert.equal(a.evaluate({start,end:null}),false);
});
test('summary counts only complete days and respects excluded days',()=>{
  const a=app();a.state.events=a.parseText('2026-09-01 13:00\n2026-09-01 22:00\n2026-09-02 13:00');a.buildRows();
  assert.equal(a.elements.get('#days').textContent,'1 天');assert.equal(a.elements.get('#total').textContent,'8h 00m');assert.equal(a.elements.get('#delta').textContent,'与标准持平');
  a.state.excludedDays.add('2026-09-01');a.buildRows();assert.equal(a.state.rows.length,1);assert.equal(a.elements.get('#days').textContent,'0 天');
});
test('production has phone month picker and no external runtime URLs',()=>{
  assert.match(html,/id="month-picker"/);assert.doesNotMatch(html,/预览 V3|class="preview-banner"/);
  assert.doesNotMatch(html,/(?:src|href)=["']https?:/i);
  assert.match(html,/\.\/ocr\/worker\.min\.js/);assert.match(html,/\.\/ocr\/tesseract-core-simd-lstm\.wasm\.js/);
});
