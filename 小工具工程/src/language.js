// A language switch changes the current view without replaying any ritual actions.
const languageButton=q('.language');
const textLabels=all('[data-en]').map(el=>[el,el.textContent]);
const accessibleLabels=all('[data-en-label]').map(el=>[el,el.getAttribute('aria-label')]);
const still=q('.still'),originalAlt=still.alt;
function soundLabel(){
 q('.sound').setAttribute('aria-label',heard?tr('关闭声音','Mute sound'):tr('开启声音','Turn sound on'));
}
function translateDishes(){
 lang.diet.forEach(([name,blessing],id)=>{
  const b=picks[id],spot=dishesButtons[id];
  b.setAttribute('aria-label',name);
  b.setAttribute('aria-description',blessing);
  b.querySelector('b').textContent=name;
  b.querySelector('small').textContent=blessing;
  spot.setAttribute('aria-label',tr('移动','Move ')+name);
  spot.title=tr('拖动'+name+'，或用方向键移动','Drag '+name+' or use the arrow keys');
 });
}
function switchLanguage(){
 lang=lang===zh?en:zh;
 document.documentElement.lang=tr('zh-CN','en');
 document.title=tr('请月亮吃饭','Dinner with the Moon');
 languageButton.querySelector('span').textContent=tr('EN','中');
 languageButton.lang=tr('en','zh-CN');
 languageButton.title=tr('Switch to English','切换到中文');
 languageButton.setAttribute('aria-label',languageButton.title);
 for(const [el,cn] of textLabels)el.textContent=tr(cn,el.dataset.en);
 for(const [el,cn] of accessibleLabels)el.setAttribute('aria-label',tr(cn,el.dataset.enLabel));
 still.alt=tr(originalAlt,'A moonlit altar with two candles, an incense burner and a bowl of water.');
 words.setAttribute('placeholder',tr('写一句心愿','Write a wish'));
 hint.hidden=true;
 soundLabel();translateDishes();
 // Presets follow their original index. Never translate or truncate personal text.
 if(category>=0)sampleWish(sample);
 else fitWriting();
 paperCopy();updateRitual();
 if(step===1){
  placeWheel();
  note(explainedId);
 }
}
languageButton.addEventListener('click',switchLanguage);
translateDishes();
