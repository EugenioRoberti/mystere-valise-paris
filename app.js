const $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>[...p.querySelectorAll(s)];
const missions=[
 {id:"paris",title:"Missione Parigi",sub:"I luoghi della città",digit:7,bg:"paris.webp",icon:"🗼",questions:[
  {q:"Qual è la capitale della Francia?",h:"Scegli la città corretta.",a:["Lione","Parigi","Marsiglia","Nizza"],c:1,e:"Paris è la capitale della Francia."},
  {q:"Come si chiama questo simbolo di Parigi? 🗼",h:"È una torre costruita per l'Esposizione del 1889.",a:["Tour Eiffel","Arc de Triomphe","Le Louvre","Notre-Dame"],c:0,e:"Tour Eiffel significa Torre Eiffel."},
  {q:"Quale fiume attraversa Parigi?",h:"In francese il suo nome è La Seine.",a:["Tamigi","Po","Senna","Danubio"],c:2,e:"La Seine, la Senna, attraversa Parigi."},
  {q:"In quale museo di Parigi si trova la Gioconda?",h:"È il museo con la grande piramide di vetro.",a:["Notre-Dame","Le Louvre","Tour Eiffel","Arc de Triomphe"],c:1,e:"La Gioconda è esposta al Louvre."}]},
 {id:"colors",title:"Laboratorio dei colori",sub:"Les couleurs",digit:3,bg:"colors.webp",icon:"🎨",questions:[
  {q:"Quale colore è “rouge”?",h:"Pensa al colore della bandiera francese.",a:["🔵 Blu","🔴 Rosso","🟢 Verde","🟡 Giallo"],c:1,e:"Rouge significa rosso."},
  {q:"Quale colore è “bleu”?",h:"Si pronuncia quasi come l'inglese blue.",a:["🟣 Viola","🟠 Arancio","🔵 Blu","⚫ Nero"],c:2,e:"Bleu significa blu."},
  {q:"Il sole è spesso disegnato “jaune”. Quale colore?",h:"Osserva il sole! ☀️",a:["Giallo","Bianco","Rosa","Marrone"],c:0,e:"Jaune significa giallo."},
  {q:"Quale colore è “vert”?",h:"Pensa all’erba di un prato.",a:["🟣 Viola","🟡 Giallo","🟢 Verde","⚪ Bianco"],c:2,e:"Vert significa verde."}]},
 {id:"animals",title:"Galleria degli animali",sub:"Les animaux",digit:9,bg:"animals.webp",icon:"🦁",questions:[
  {q:"Quale animale è “le chat”?",h:"Non si legge come la parola inglese chat.",a:["🐶 Cane","🐱 Gatto","🐭 Topo","🐰 Coniglio"],c:1,e:"Le chat significa il gatto."},
  {q:"Quale parola indica la giraffa?",h:"È molto simile all'italiano.",a:["Le lion","La girafe","L'éléphant","Le poisson"],c:1,e:"La girafe significa la giraffa."},
  {q:"“L'éléphant” è…",h:"La parola è quasi identica all'italiano.",a:["🦊 La volpe","🐘 L'elefante","🦁 Il leone","🐴 Il cavallo"],c:1,e:"L'éléphant significa l'elefante."},
  {q:"Quale animale è “le chien”?",h:"È l’animale che abbaia.",a:["🐶 Cane","🐱 Gatto","🐰 Coniglio","🐭 Topo"],c:0,e:"Le chien significa il cane."}]},
 {id:"school",title:"Lo zaino di scuola",sub:"À l'école",digit:4,bg:"school.webp",icon:"🎒",questions:[
  {q:"Cosa significa “le livre”?",h:"Serve per leggere e studiare.",a:["📕 Il libro","✏️ La matita","📏 Il righello","🎒 Lo zaino"],c:0,e:"Le livre significa il libro."},
  {q:"Quale oggetto è “le crayon”?",h:"Serve per scrivere o disegnare.",a:["La colla","La matita","Il quaderno","Le forbici"],c:1,e:"Le crayon significa la matita."},
  {q:"Qual è “la règle”?",h:"Serve per tracciare linee dritte.",a:["📓 Quaderno","🖊️ Penna","📏 Righello","🧽 Gomma"],c:2,e:"La règle significa il righello."},
  {q:"Cosa significa “la gomme”?",h:"Serve per cancellare ciò che scrivi a matita.",a:["📕 Il libro","📏 Il righello","✂️ Le forbici","🧽 La gomma"],c:3,e:"La gomme significa la gomma."}]}
];
const state={name:"",done:[],active:0,q:0}; let audio,bgMusic,musicOn=false,speechOn=true,availableVoices=[],answerTimer=null,launchTimer=null,unlockTimer=null;
function show(n){clearTimeout(answerTimer);clearTimeout(launchTimer);clearTimeout(unlockTimer);answerTimer=launchTimer=unlockTimer=null;delete $('#answers').dataset.locked;$$('.screen').forEach(x=>x.classList.toggle('active',x.dataset.screen===n));document.body.classList.toggle('final-screen',n==='victory');scrollTo(0,0)}
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('show');setTimeout(()=>e.classList.remove('show'),1800)}
function loadVoices(){if('speechSynthesis'in window)availableVoices=speechSynthesis.getVoices()}
loadVoices();if('speechSynthesis'in window)speechSynthesis.addEventListener('voiceschanged',loadVoices);
function speak(text){if(!speechOn||!('speechSynthesis'in window))return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text),voices=availableVoices.length?availableVoices:speechSynthesis.getVoices(),dialog=$('.dialog'),bubble=$('#voiceAvatar');u.lang='it-IT';u.rate=.98;u.pitch=1.14;u.volume=.96;const italian=voices.filter(v=>v.lang.toLowerCase().startsWith('it'));u.voice=italian.find(v=>/elsa|alice|isabella|federica|paola|bianca|carla|cosima|luciana|female|femmina|donna/i.test(v.name))||italian.find(v=>/google.*ital/i.test(v.name))||italian[0]||null;dialog?.classList.add('speaking');bubble?.classList.add('talking');if(bgMusic&&musicOn)bgMusic.volume=.07;const stop=()=>{dialog?.classList.remove('speaking');bubble?.classList.remove('talking');if(bgMusic&&musicOn)bgMusic.volume=.22};u.onend=u.onerror=stop;speechSynthesis.speak(u)}
function tone(freq=660,d=.12){if(!audio)return;const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=freq;o.type='sine';g.gain.setValueAtTime(.08,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d);o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+d)}
function playApplause(){if(!audio)return;if(bgMusic&&!bgMusic.paused){const original=bgMusic.volume;let step=0;const fade=setInterval(()=>{step++;bgMusic.volume=Math.max(.001,original*(1-step/8));if(step>=8){clearInterval(fade);bgMusic.pause();bgMusic.currentTime=0;bgMusic.volume=.22}},50)}musicOn=false;$('#music').classList.remove('on');$('#music span').textContent='Applausi finali';const start=audio.currentTime,master=audio.createGain(),filter=audio.createBiquadFilter();filter.type='bandpass';filter.frequency.value=1450;filter.Q.value=.5;master.gain.setValueAtTime(.0001,start);master.gain.exponentialRampToValueAtTime(.46,start+.22);master.gain.setValueAtTime(.38,start+4.8);master.gain.exponentialRampToValueAtTime(.0001,start+6.6);filter.connect(master).connect(audio.destination);for(let i=0;i<62;i++){const length=Math.floor(audio.sampleRate*(.055+Math.random()*.075)),buffer=audio.createBuffer(1,length,audio.sampleRate),data=buffer.getChannelData(0);for(let j=0;j<length;j++)data[j]=(Math.random()*2-1)*Math.pow(1-j/length,2);const src=audio.createBufferSource(),gain=audio.createGain(),t=start+i*.09+Math.random()*.11;src.buffer=buffer;gain.gain.value=.2+Math.random()*.28;src.connect(gain).connect(filter);src.start(t)}}
function musicStart(){if(!audio)audio=new(window.AudioContext||window.webkitAudioContext)();audio.resume();if(!bgMusic){bgMusic=new Audio('assets/valse-musette.mp3');bgMusic.loop=true;bgMusic.volume=.22}bgMusic.play().catch(()=>toast('Tocca di nuovo Musica per avviare il sottofondo'));musicOn=true;$('#music').classList.add('on');$('#music span').textContent='Musica on'}
function musicStop(){musicOn=false;bgMusic?.pause();$('#music').classList.remove('on');$('#music span').textContent='Musica'}
function save(){try{localStorage.setItem('valiseState',JSON.stringify(state))}catch{}}
function renderHub(){
 $('#hello').textContent=`${state.name}, apri le quattro buste in ordine e raccogli le cifre segrete.`;
 const n=state.done.length;
 $('#hubProgress').textContent=`${n} / 4 missioni completate`;
 $('#hubNotebook').innerHTML=missions.map((m,i)=>`<span class="notebook-digit ${state.done.includes(i)?'earned':''}" aria-label="Cifra ${i+1}: ${state.done.includes(i)?m.digit:'da scoprire'}">${state.done.includes(i)?m.digit:'?'}</span>`).join('');
 $('#missionGrid').innerHTML=missions.map((m,i)=>{
  const done=state.done.includes(i),unlocked=i===0||state.done.includes(i-1);
  return `<button class="mission-card dossier-card ${done?'done':''} ${unlocked?'':'locked'}" data-i="${i}" ${unlocked?'':'disabled'} style="--dossier-i:${i}" aria-label="${m.title}: ${done?'completata, cifra '+m.digit:unlocked?'apri la missione':'bloccata'}"><span class="dossier-tape">MISSIONE ${i+1}</span><span class="dossier-photo"><img src="assets/${m.bg}" alt=""><span class="dossier-icon" aria-hidden="true">${m.icon}</span></span><span class="dossier-envelope"><i class="dossier-flap"></i><span class="dossier-seal" aria-hidden="true">${done?m.digit:unlocked?'✦':'🔒'}</span><span class="dossier-copy"><b>${m.title}</b><small>${done?'Cifra conquistata':unlocked?m.sub:'Completa la precedente'}</small></span></span></button>`
 }).join('');
 let opening=false;
 $$('.mission-card:not(:disabled)').forEach(b=>b.onclick=()=>{
  if(opening)return;opening=true;b.classList.add('opening');tone(490,.12);
  const i=+b.dataset.i;launchTimer=setTimeout(()=>openMission(i),360)
 });
 const all=missions.every((_,i)=>state.done.includes(i));$('#finalMission').disabled=!all;
 $('#finalMission').innerHTML=all?'🔓 Apri la valigia':'🔒 Completa le quattro missioni';
}
function openMission(i){
 if(i>0&&!state.done.includes(i-1)){toast('Completa prima la missione precedente');return}
 state.active=i;state.q=0;show('mission');renderQuestion();
 const intros=['Prima missione: scopri Parigi.','Seconda missione: giochiamo con i colori.','Terza missione: riconosci gli animali.','Ultima missione: prepariamo lo zaino.'];
 launchTimer=setTimeout(()=>speak(intros[i]),350)
}
const colorPalette={'blu':'#1769bf','rosso':'#db3d4d','verde':'#209753','giallo':'#f3c839','viola':'#7552af','arancio':'#ee922e','nero':'#202b39','bianco':'#f7f1df','rosa':'#ee83aa','marrone':'#93603d'};
function answerVisual(a,m){
 let clean=a.replace(/^[^\p{L}\p{N}]+/u,'').trim();
 if(m.id==='colors'){const color=colorPalette[clean.toLowerCase()];return color?`<span class="paint-swatch" style="--paint:${color}" aria-hidden="true"></span><span class="answer-word">${clean}</span>`:`<span class="answer-word">${a}</span>`}
 // Preserve the pictorial hints already included in the original options.
 const pictogram=a.match(/^([^\p{L}\p{N}]+)\s+/u);
 if(pictogram&&m.id!=='paris')return `<span class="clue-pictogram" aria-hidden="true">${pictogram[1].trim()}</span><span class="answer-word">${clean}</span>`;
 return `<span class="answer-word">${a}</span>`;
}
function renderQuestion(){
 const m=missions[state.active],q=m.questions[state.q];
 delete $('#answers').dataset.locked;
 $('.mission').dataset.theme=m.id;
 $('#missionBg').style.backgroundImage=`url(assets/${m.bg})`;
 $('#missionLabel').textContent=`${m.icon} ${m.title}`;
 $('#progressDots').innerHTML=m.questions.map((_,i)=>`<i class="${i<state.q?'finished':i===state.q?'on':''}" aria-hidden="true"></i>`).join('');
 $('#progressDots').setAttribute('aria-label',`Sfida ${state.q+1} di ${m.questions.length}`);
 $('#questionCount').textContent=`INDIZIO ${state.q+1} DI ${m.questions.length}`;
 $('#questionText').textContent=q.q;$('#questionHint').textContent=q.h;
 $('#answers').innerHTML=q.a.map((a,i)=>`<button data-i="${i}" aria-label="${a}" style="--clue-i:${i}"><span class="answer-letter" aria-hidden="true">${'ABCD'[i]}</span>${answerVisual(a,m)}<span class="answer-mark" aria-hidden="true">✓</span></button>`).join('');
 $('#feedback').textContent='';$('#feedback').className='';
 const card=$('#quizCard');card.classList.remove('clue-enter');void card.offsetWidth;card.classList.add('clue-enter');
 $$('#answers button').forEach(b=>b.onclick=()=>answer(+b.dataset.i,b));
}
function answer(i,b){
 const missionIndex=state.active,questionIndex=state.q,m=missions[missionIndex],q=m.questions[questionIndex];
 if($('#answers').dataset.locked)return;
 if(i!==q.c){
  b.classList.remove('bad');void b.offsetWidth;b.classList.add('bad');
  $('#feedback').textContent='Pas encore! Non ancora: prova un’altra risposta.';
  $('#feedback').className='try-again';tone(180,.18);setTimeout(()=>b.classList.remove('bad'),650);return
 }
 $('#answers').dataset.locked='1';b.classList.add('good');$('#feedback').className='success';
 $('#feedback').textContent=`Bravo! ${q.e}`;tone(880,.2);
 answerTimer=setTimeout(()=>{
  if(!$('.mission').classList.contains('active')||state.active!==missionIndex||state.q!==questionIndex)return;
  delete $('#answers').dataset.locked;
  if(state.q<m.questions.length-1){state.q++;renderQuestion()}else completeMission()
 },1350)
}
function completeMission(){if(!state.done.includes(state.active))state.done.push(state.active);state.done.sort((a,b)=>a-b);save();const digit=missions[state.active].digit;$('#earnedDigit').textContent=digit;show('digit');const lines=[`Prima cifra: ${digit}.`,`Ottimo. Seconda cifra: ${digit}.`,`Ci siamo. Terza cifra: ${digit}.`,`Ultima cifra: ${digit}. Ora apri la valigia.`];speak(lines[state.active])}
function code(){return missions.map(m=>m.digit).join('')}
async function certificate(){
 const c=$('#certificate'),x=c.getContext('2d'),img=new Image(),playerName=(state.name||'Esploratore').slice(0,18);
 c.width=1400;c.height=933;img.src='assets/passport-open-real-v2.webp';await img.decode();x.drawImage(img,0,0,c.width,c.height);x.textAlign='center';
 const initials=playerName.split(/\s+/).map(v=>v[0]).join('').slice(0,2).toUpperCase();
 x.fillStyle='#eef1f1cc';x.beginPath();x.roundRect(904,267,166,190,14);x.fill();x.strokeStyle='#b69245';x.lineWidth=3;x.stroke();
 x.fillStyle='#17385f';x.beginPath();x.arc(987,330,38,0,Math.PI*2);x.fill();x.fillStyle='#f4e3b2';x.font='800 34px DM Sans';x.fillText(initials,987,342);
 x.fillStyle='#665324';x.font='700 16px DM Sans';x.fillText('EXPLORATEUR',987,408);x.font='600 13px DM Sans';x.fillText('PARIS · FRANCE',987,432);
 x.fillStyle='#17385f';x.font='700 13px DM Sans';x.fillText('NOM DE L’EXPLORATEUR',991,492);x.font=`800 ${playerName.length>13?32:38}px Playfair Display`;x.fillText(playerName,991,526);
 const seals=[['7','#b44b45'],['3','#ad8738'],['9','#477c55'],['4','#315e98']],sealX=[816,937,1057,1179];seals.forEach(([n,color],i)=>{const cx=sealX[i];x.strokeStyle=color;x.lineWidth=4;x.beginPath();x.arc(cx,600,38,0,Math.PI*2);x.stroke();x.fillStyle=color;x.font='900 27px DM Sans';x.fillText(n,cx,609)});
 x.fillStyle='#17385f';x.font='800 16px DM Sans';x.fillText('MISSION ACCOMPLIE · 4 SCEAUX VALIDÉS',997,676);
}
async function win(){show('victory');$('#winner').textContent=state.name;const reveal=$('#caseReveal');reveal.classList.remove('play');await certificate();const passportUrl=`${location.origin}${location.pathname}?passport=${encodeURIComponent(state.name)}`;$('#qr').src=`https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=8&data=${encodeURIComponent(passportUrl)}`;void reveal.offsetWidth;reveal.classList.add('play');tone(784,.18);setTimeout(()=>tone(988,.22),240);setTimeout(()=>tone(1175,.34),520);setTimeout(playApplause,7000);setTimeout(()=>speak('Félicitations! Missione compiuta.'),7900)}
function showPassportOnly(name){state.name=name;state.done=[0,1,2,3];document.body.classList.add('passport-mode');show('victory');$('#winner').textContent=name;$('.reveal-message .tag').textContent='PASSEPORT PERSONNEL';$('.reveal-message h2').innerHTML=`Il passaporto di <span id="winner"></span>`;$('#winner').textContent=name;$('.reveal-message p').textContent='Documento pronto: scaricalo sul telefono.';$('#caseReveal').classList.remove('play');const dl=$('#download');dl.disabled=true;dl.textContent='Preparazione del passaporto…';certificate().then(()=>{dl.disabled=false;dl.textContent='⬇ Scarica il passaporto'})}

$$('[data-go]').forEach(b=>b.onclick=()=>{musicStart();show(b.dataset.go);if(b.dataset.go==='intro')speak('Bonjour! Sono Élise. Scrivi il tuo nome e partiamo.')});$('#player').oninput=e=>{$('#start').disabled=e.target.value.trim().length<2};$('#player').onkeydown=e=>{if(e.key==='Enter'&&!$('#start').disabled)$('#start').click()};$('#start').onclick=()=>{state.name=$('#player').value.trim();state.done=[];state.active=0;state.q=0;save();renderHub();show('hub')};$('#backHub').onclick=()=>{renderHub();show('hub')};$('#digitContinue').onclick=()=>{renderHub();show('hub')};$('#finalMission').onclick=()=>{
 if(!missions.every((_,i)=>state.done.includes(i)))return;
 $('#codeFeedback').textContent='';$('#codeFeedback').className='';
 $('.combination-lock').classList.remove('unlocked','wrong-code');
 $('#unlock').disabled=false;
 boxes.forEach(b=>b.value='0');show('final');
};
$('#lockBack').onclick=()=>{renderHub();show('hub')};
const boxes=$$('#codeBoxes input');
function rotateCode(i,delta){
 const b=boxes[i],n=Number(b.value||0);
 b.value=String((n+delta+10)%10);
 b.classList.remove('wheel-turn');void b.offsetWidth;b.classList.add('wheel-turn');
 $('#codeFeedback').textContent='';
 if($('#codeFeedback').className)$('#codeFeedback').className='';
 tone(380+i*75,.05)
}
$$('[data-wheel]').forEach(b=>b.onclick=()=>rotateCode(+b.dataset.wheel,+b.dataset.step));
boxes.forEach((b,i)=>{
 b.onfocus=()=>b.select();
 b.oninput=()=>{b.value=b.value.replace(/\D/g,'').slice(-1);if(b.value&&i<3)boxes[i+1].focus()};
 b.onkeydown=e=>{
  if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();rotateCode(i,e.key==='ArrowUp'?1:-1)}
  if(e.key==='ArrowRight'&&i<3){e.preventDefault();boxes[i+1].focus()}
  if(e.key==='ArrowLeft'&&i>0){e.preventDefault();boxes[i-1].focus()}
  if(e.key==='Enter')$('#unlock').click();
 }
});
$('#unlock').onclick=()=>{
 const v=boxes.map(b=>b.value).join(''),lock=$('.combination-lock'),feedback=$('#codeFeedback');
 if(v===code()&&missions.every((_,i)=>state.done.includes(i))){
  $('#unlock').disabled=true;lock.classList.add('unlocked');feedback.className='success';
  feedback.textContent='Codice corretto! La serratura si apre…';
  tone(650,.12);setTimeout(()=>tone(900,.18),160);unlockTimer=setTimeout(win,950)
 }else{
  feedback.className='try-again';feedback.textContent='Codice errato. Controlla l’ordine delle cifre sulla mappa.';
  tone(150,.3);lock.classList.remove('wrong-code');void lock.offsetWidth;lock.classList.add('wrong-code')
 }
};

$('#voice').onclick=()=>{speechOn=!speechOn;$('#voice').setAttribute('aria-pressed',String(speechOn));$('#voice span').textContent=speechOn?'Voce on':'Voce off';if(!speechOn)window.speechSynthesis?.cancel();else speak('Voce attiva.')};$('#music').onclick=()=>musicOn?musicStop():musicStart();$('#full').onclick=async()=>{try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen()}catch{toast('Schermo intero non disponibile')}};$('#download').onclick=()=>{const a=document.createElement('a'),safeName=(state.name||'esploratore').toLowerCase().replace(/[^a-z0-9à-ÿ]+/gi,'-').replace(/^-|-$/g,'');a.download=`passaporto-${safeName}.png`;a.href=$('#certificate').toDataURL('image/png');a.click();toast(`Passaporto di ${state.name} scaricato!`)};$('#restart').onclick=()=>{localStorage.removeItem('valiseState');location.href=location.pathname};$('#logo').onclick=e=>{e.preventDefault();document.body.classList.remove('passport-mode');show('home')};
const passportName=new URLSearchParams(location.search).get('passport');
if(passportName){setTimeout(()=>showPassportOnly(passportName.trim().slice(0,18)||'Esploratore'),100)}else{try{const old=JSON.parse(localStorage.getItem('valiseState'));if(old?.name){state.name=old.name;$('#player').value=state.name;$('#start').disabled=state.name.trim().length<2}show('home')}catch{show('home')}}
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
