const test=require('node:test');
const assert=require('node:assert/strict');
const {calculate, cancellation, frontier, feedback}=require('../assets/examples.js');
test('unauthorized cancellation does not expose order state',()=>{
  assert.equal(cancellation('Shipped',false),cancellation('Paid',false));
  assert.match(cancellation('Paid',false),/未授權/);
});
test('paid cancellation requests once, duplicate and shipped have other effects',()=>{
  assert.match(cancellation('Paid',true),/RefundRequested/);
  for(const s of ['RefundPending','Cancelled'])assert.match(cancellation(s,true),/AlreadyRequested/);
  assert.match(cancellation('Shipped',true),/NotAllowed/);
  assert.match(cancellation('PendingPayment',true),/直接取消/);
});
test('five rounds respect all prerequisites',()=>{
  const resolved=new Set();
  for(const next of [[1,2,3],[4],[5,6],[7],[8],[]]){
    assert.deepEqual(frontier(resolved),next);
    for(const item of next)resolved.add(item);
  }
  assert.deepEqual(frontier(new Set([1,3])),[2]);
  assert.deepEqual(frontier(new Set([1,2])),[3,4]);
});
test('timeout and inconclusive lookup do not imply rejection',()=>{
  for(const state of ['timeout','missing'])assert.match(feedback[state],/SubmissionUnknown/);
  assert.match(feedback.rejected,/Rejected/);
  assert.match(feedback.accepted,/Accepted/);
});
test('book balance is insufficient evidence',()=>{
  assert.deepEqual(calculate(100000,60000,20000,50000,200),
    {available:40000,required:50200,book:true,enough:false,remaining:-10200});
});
test('settlement, exact boundary, fee and full reservation',()=>{
  const limit=calculate(100000,50000,0,50000,0);
  assert.equal(limit.enough,true);
  assert.equal(limit.remaining,0);
  assert.deepEqual(limit,calculate(100000,50000,100000,50000,0));
  assert.equal(calculate(100000,50000,0,50000,50).enough,false);
  assert.equal(calculate(20000,20000,0,5000,0).available,0);
});
