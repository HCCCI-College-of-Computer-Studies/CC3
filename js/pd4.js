// Browser-only learning examples. No student data or results leave the page.
document.querySelectorAll('[data-question]').forEach(question=>{
 const button=question.querySelector('.pd4-check'), result=question.querySelector('.pd4-feedback');
 button.addEventListener('click',()=>{
  const chosen=question.querySelector('input:checked');
  if(!chosen){result.textContent='Choose one answer first.';return;}
  result.textContent=(chosen.value===button.dataset.correct?'Correct. ':'Not quite. ')+button.dataset.explanation;
 });
});
function luminance(hex) {
 const channels=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(x=>x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4));
 return channels[0]*.2126+channels[1]*.7152+channels[2]*.0722;
}
document.querySelectorAll('[data-demo]').forEach(d=>{
 const find=s=>d.querySelector(s);
 switch(d.dataset.demo){
  case 'contrast': {
   const fg=find('[data-fg]'),bg=find('[data-bg]'),preview=find('[data-preview]'),result=find('[data-result]');
   function update(){const a=luminance(fg.value),b=luminance(bg.value),r=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);preview.style.color=fg.value;preview.style.backgroundColor=bg.value;result.textContent=r.toFixed(2)+':1 — Ordinary text AA: '+(r>=4.5?'Pass':'Fail')+'; large text AA: '+(r>=3?'Pass':'Fail')+'.';}
   fg.addEventListener('input',update);bg.addEventListener('input',update);update();break;
  }
  case 'layout': {
   const width=find('input[type=range]'),out=find('output'),mode=find('[data-mode]'),state=find('[data-state]'),preview=find('.pd4-preview'),message=find('.pd4-state-text');
   function update(){out.textContent=width.value+' px';preview.style.width=width.value+'px';preview.className='pd4-preview '+mode.value+' '+state.value+(Number(width.value)<420?' pd4-narrow':'');message.textContent=state.value==='error'?'Error: Choose an available date.':state.value==='focus'?'Focus: Date selector.':'Choose a date to continue.';}
   d.addEventListener('input',update);d.addEventListener('change',update);update();break;
  }
  case 'kit': {
   const select=find('select');select.addEventListener('change',()=>d.style.setProperty('--pd4-primary',select.value));break;
  }
  case 'booking': {
   const slot=find('select'),message=find('[data-book-message]'),entry=find('[data-screen]'),done=find('[data-confirmed]'),confirm=find('[data-confirm]'),reset=find('[data-reset]');
   confirm.addEventListener('click',()=>{if(!slot.value){message.textContent='Please select an available time before confirming.';slot.setAttribute('aria-invalid','true');slot.focus();return;}message.textContent='';slot.removeAttribute('aria-invalid');find('[data-selected]').textContent='Your selected time: '+slot.value;entry.hidden=true;done.hidden=false;reset.focus();});
   slot.addEventListener('change',()=>{message.textContent='';slot.removeAttribute('aria-invalid');});
   reset.addEventListener('click',()=>{slot.value='';entry.hidden=false;done.hidden=true;slot.focus();});break;
  }
  case 'sort': {
   find('[data-check]').addEventListener('click',()=>{const all=[...d.querySelectorAll('select')],answered=all.filter(x=>x.value).length,correct=all.filter(x=>x.value===x.dataset.answer).length;
    find('[data-result]').textContent=answered<all.length?'Choose a category for all six labels first.':correct+' of '+all.length+' match the proposed grouping. Book = services and availability; Account = profile and reservations; Help = FAQs and support.';});break;
  }
  case 'rate': {
   const success=find('[data-success]'),total=find('[data-total]'),result=find('[data-result]');
   function update(){const a=Number(success.value),b=Number(total.value);if(!success.value||!total.value||!Number.isInteger(a)||!Number.isInteger(b)||a<0||b<1||a>b||b>1000){result.textContent='Enter whole-number counts: 0 ≤ successes ≤ total, with total 1 through 1000.';return;}result.textContent=a+' of '+b+' attempts completed: '+(100*a/b).toFixed(1)+'%.';}
   success.addEventListener('input',update);total.addEventListener('input',update);update();break;
  }
 }
});
