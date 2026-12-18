'use strict';
/* All examples are local and illustrative. No external requests. */
function cancellation(state, allowed){
  if(!allowed)return '未授權，拒絕操作。訂單狀態不變。';
  return {
    PendingPayment:'直接取消 → Cancelled。不需要退款。',
    Paid:'等待退款 → RefundPending。寫入一筆 RefundRequested，退款完成後再轉為 Cancelled。',
    Shipped:'不允許取消 → NotAllowed。已出貨，改走退貨流程。',
    RefundPending:'已受理 → AlreadyRequested。沿用既有退款作業。',
    Cancelled:'已完成 → AlreadyRequested。不重複退款。'
  }[state];
}
const dependencies=[[],[],[],[1,2],[2,4],[3,4],[4,5,6],[1,7]];
function frontier(resolved){
  return dependencies.flatMap((requires,i)=>!resolved.has(i+1)&&requires.every(n=>resolved.has(n))?[i+1]:[]);
}
function calculate(cash,reserved,proceeds,order,fee){
  const available=cash-reserved, required=order+fee;
  return {available,required,book:cash>=required,enough:available>=required,remaining:available-required};
}
const feedback={
  accepted:'Accepted · 閘道確認受理。保留資金，等待後續成交或撤單。',
  rejected:'Rejected · 有明確拒絕證據。按規則釋放保留資金。',
  timeout:'SubmissionUnknown · 只送出 1 次。持久化未知結果，保留資金並啟動核對。',
  missing:'SubmissionUnknown · 查無資料可能來自同步延遲。繼續核對，超出時限時交由人工處理。'
};
if(typeof module!=='undefined')module.exports={cancellation,frontier,dependencies,calculate,feedback};
if(typeof document!=='undefined'){
  for(const section of document.querySelectorAll('[data-demo]')){
    const get=selector=>section.querySelector(selector), result=get('output');
    const money=value=>value.toLocaleString('en-US');
    function update(){
      switch(section.dataset.demo){
        case 'cancel':
          result.textContent=cancellation(get('select').value,get('input').checked);break;
        case 'dag':{
          const done=new Set();
          for(const el of section.querySelectorAll('input')){
            const n=Number(el.value);
            el.disabled=dependencies[n-1].some(id=>!done.has(id));
            if(el.disabled)el.checked=false;
            if(el.checked)done.add(n);
          }
          result.textContent=done.size===8?'八項決策都已完成，可以檢查契約與測試是否一致。':
            '目前可討論  '+frontier(done).map(n=>'D'+n).join('、')+'  ·  已決定 '+done.size+' / 8';
          break;
        }
        case 'gateway':result.textContent=feedback[get('select').value];break;
        case 'cash':{
          const fields=[...section.querySelectorAll('input')];
          fields[1].max=fields[0].value;
          const values=fields.map(f=>Number(f.value));
          fields.forEach((f,i)=>{f.parentNode.querySelector('b').textContent=money(values[i])});
          const summary=calculate(...values);
          get('.cashbar div').style.width=100*summary.available/values[0]+'%';
          get('.cash-label').textContent='可用 '+money(summary.available)+' ｜ 已保留 '+money(values[1]);
          result.textContent='所需資金 '+money(summary.required)+' HKD　·　可用 '+money(summary.available)+' HKD\n'+
            '只看帳面現金會'+(summary.book?'通過':'拒絕')+'。依可用資金判斷，'+
            (summary.enough?'可以保留，剩餘 '+money(summary.remaining):'應拒絕，仍差 '+money(-summary.remaining))+' HKD。';
          break;
        }
      }
    }
    section.addEventListener('input',update);
    section.addEventListener('change',update);
    get('.reset').onclick=()=>{
      section.querySelectorAll('input').forEach(el=>{
        if(el.type==='checkbox')el.checked=el.defaultChecked;
        else {if(el.name==='reserved')el.max=100000;el.value=el.defaultValue}
      });
      if(get('select'))get('select').selectedIndex=0;
      update();
    };
    update();
  }
}
