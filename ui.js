export function bindUI({onEnter,onSoundChange}) {
  const nameInput=document.querySelector('#student-name');
  const enter=document.querySelector('#enter-button');
  const error=document.querySelector('#start-error');
  const sound=document.querySelector('#sound-toggle');
  let soundEnabled=false;

  function submit() {
    const name=nameInput.value.trim();
    if(!name) { error.textContent='لطفاً ابتدا نام خودت را وارد کن.'; nameInput.focus(); return; }
    localStorage.setItem('decimalChampions.studentName',name);
    error.textContent='';
    onEnter(name);
  }
  enter.addEventListener('click',submit);
  nameInput.addEventListener('keydown',e=>{if(e.key==='Enter') submit();});
  sound.addEventListener('click',()=>{
    soundEnabled=!soundEnabled;
    sound.setAttribute('aria-pressed',String(soundEnabled));
    onSoundChange(soundEnabled);
  });
  document.querySelector('#hide-help').addEventListener('click',()=>{
    document.querySelector('#help-panel').classList.add('hidden');
  });
  const saved=localStorage.getItem('decimalChampions.studentName');
  if(saved) nameInput.value=saved;
}
