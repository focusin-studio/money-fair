import {test} from 'node:test';
import assert from 'node:assert/strict';
import {makeRound,isCorrect,parseAmount,money} from '../engine.js';
test('2,000 generated rounds have valid budgets, unique prices and solvable questions',()=>{
 for(const level of ['starter','explorer'])for(let i=0;i<1000;i++){
  const {items,questions}=makeRound(level);const max=level==='starter'?500:1000;
  assert.equal(new Set(items.map(t=>t.cents)).size,6);assert.equal(questions.length,8);
  for(const type of ['exact','change','more','pair'])assert.equal(questions.filter(q=>q.type===type).length,2);
  for(const q of questions){assert(q.budget>=0&&q.budget<=max);assert(isCorrect(q,q.answer,items));if(q.type==='pair'){assert(!isCorrect(q,[q.answer[0],q.answer[0]],items));assert(!isCorrect(q,['missing',q.answer[1]],items));}if(q.type==='change')assert.equal(q.budget-q.target.cents,q.answer);if(q.type==='more')assert.equal(q.target.cents-q.budget,q.answer);}
 }
});
test('all mathematically valid pairs are accepted',()=>{const items=[{id:'a',cents:50},{id:'b',cents:150},{id:'c',cents:80},{id:'d',cents:120}];const q={type:'pair',budget:200};assert(isCorrect(q,['a','b'],items));assert(isCorrect(q,['d','c'],items));assert(!isCorrect(q,['a','c'],items));});
test('answer parsing uses exact cents and rejects invalid inputs',()=>{assert.equal(parseAmount('0.50','dollars'),50);assert.equal(parseAmount('1.05','dollars'),105);assert.equal(parseAmount('50','cents'),50);assert.equal(parseAmount('0','cents'),0);for(const v of ['','-1','abc','1.555','1e2'])assert.equal(parseAmount(v,'dollars'),null);assert.equal(parseAmount('0.5','cents'),null);assert.equal(money(5),'$0.05');});
