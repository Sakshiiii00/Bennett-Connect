import test from 'node:test';
import assert from 'node:assert/strict';
import {matchOpportunity,draftIntroduction} from '../public/matching.js';
import {demoProfile,opportunities,people} from '../public/data.js';
import {classifyCampusQuestion} from '../public/campus-model.js';
const now=new Date('2026-11-27T12:00:00Z');
test('third-year CSE receives compatible internship and an explained score',()=>{const m=matchOpportunity(demoProfile,opportunities.find(o=>o.id==='opp2'),now);assert.equal(m.eligible,true);assert.equal(m.score,88);assert(m.reasons.some(r=>r.includes('Python')));assert.deepEqual(m.missing,['JavaScript']);});
test('first-year student cannot qualify for a third-year internship by matching skills',()=>{const m=matchOpportunity({...demoProfile,year:1},opportunities.find(o=>o.id==='opp2'),now);assert.equal(m.eligible,false);assert.equal(m.score,0);assert(m.blockers.some(r=>r.includes('Year')));});
test('a branch restriction blocks a high-skill match',()=>{const m=matchOpportunity({...demoProfile,skills:['IoT','Arduino','Python']},opportunities.find(o=>o.id==='opp5'),now);assert.equal(m.eligible,false);assert(m.blockers.some(r=>r.includes('ECE')));});
test('deadline respects the organiser India timezone',()=>{const o={...opportunities.find(o=>o.id==='opp1'),deadline:'2026-11-27'};assert.equal(matchOpportunity(demoProfile,o,new Date('2026-11-27T18:29:58Z')).eligible,true);assert.equal(matchOpportunity(demoProfile,o,new Date('2026-11-27T18:30:00Z')).eligible,false);});
test('skill matching ignores letter case',()=>{const m=matchOpportunity({...demoProfile,skills:['react','PYTHON']},opportunities.find(o=>o.id==='opp1'),now);assert.equal(m.score,99);});
test('first hello uses shared skills and does not claim to send a message',()=>{const draft=draftIntroduction(demoProfile,people[0]);assert(draft.includes('React'));assert(draft.includes('Sakshi'));assert(draft.includes('Aanya'));assert(draft.includes('Would you be open'));});
test('campus model recognises differently worded student requests and declines unrelated text',()=>{
  assert.equal(classifyCampusQuestion('Is there a research internship I can apply for?'),'opportunities');
  assert.equal(classifyCampusQuestion('I need advice from a mentor before sending my first message'),'hello');
  assert.equal(classifyCampusQuestion('Lab group kaha hai?'),'groups');
  assert.equal(classifyCampusQuestion('Zebra habitat weather'),null);
});
test('introduction draft works for an alum and an empty recipient skill set',()=>{
  const draft=draftIntroduction({...demoProfile,year:0},{...people[0],skills:[]});
  assert(draft.includes('a Bennett alum'));
  assert(!draft.includes('undefined'));
});

test('an alumni career is hidden from a current student and ranks skills for graduates', () => {
  const listing = opportunities.find(o => o.id === 'opp10');
  const student = matchOpportunity(demoProfile, listing, now);
  const graduate = matchOpportunity({...demoProfile, year:0, skills:['C#','.NET','SQL','JavaScript']}, listing, now);
  assert.equal(student.eligible, false);
  assert.deepEqual(student.blockers, ['Open to alumni']);
  assert.equal(graduate.eligible, true);
  assert.equal(graduate.score, 99);
});
