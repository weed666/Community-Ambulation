const terrainData = {
  level: [{name:"Level walking",desc:"−10.2% weighted muscle activation vs. Assist-off",file:"flat"}],
  stairs: [{name:"Stair ascent",desc:"−7.1% weighted muscle activation",file:"stair_up"},{name:"Stair descent",desc:"−4.2% weighted muscle activation",file:"stair_down"}],
  ramps: [{name:"Ramp ascent (9°)",desc:"−6.8% weighted muscle activation",file:"ramp_up"},{name:"Ramp descent (9°)",desc:"−2.6% weighted muscle activation",file:"ramp_down"}]
};
const tabs = [...document.querySelectorAll('[data-terrain]')];
const panel = document.querySelector('#terrain-panel');
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const videoObserver=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{if(!isIntersecting){target.pause();}else if(!reducedMotion && !target.dataset.paused){target.play().catch(()=>{});}}),{threshold:0.35});
function selectTerrain(terrain, focus=false, direction=0) {
  const active=tabs.find(tab=>tab.dataset.terrain===terrain);
  tabs.forEach(tab=>{const selected=tab===active;tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1;});
  panel.setAttribute('aria-labelledby',active.id);
  panel.querySelectorAll('video').forEach(v=>{videoObserver.unobserve(v);v.pause()});
  panel.innerHTML=('<img class="sim-legend" width="1736" height="84" src="assets/legend.png" alt="Legend: commanded torque, mechanical power, Assist-off and Assist-on.">')+terrainData[terrain].map(item=>'<article class="sim-item"><div class="sim-heading"><h4>'+item.name+'</h4><span>'+item.desc+'</span></div><video class="sim-video" width="'+(item.file==='flat'?'1370':'1736')+'" height="'+(item.file==='flat'?'590':'336')+'" muted loop playsinline preload="metadata" poster="assets/'+item.file+'.png" aria-label="'+item.name+' simulation video"><source src="assets/'+item.file+'.mp4" type="video/mp4">Video playback is unavailable.</video><div class="play-row"><button class="play-button" type="button">Play</button></div></article>').join('');
  if(terrain==='level') panel.querySelector('.sim-legend').style.visibility='hidden';
  panel.querySelectorAll('.sim-item').forEach(item=>{const video=item.querySelector('video'),button=item.querySelector('.play-button');button.addEventListener('click',()=>{if(video.paused){delete video.dataset.paused;video.play().catch(()=>{});}else{video.dataset.paused='true';video.pause();}});video.addEventListener('play',()=>button.textContent='Pause');video.addEventListener('pause',()=>button.textContent='Play');videoObserver.observe(video);});
  if(focus) active.focus();
}
tabs.forEach((tab,i)=>{
  tab.addEventListener('click',()=>selectTerrain(tab.dataset.terrain));
  tab.addEventListener('keydown',e=>{let next;if(e.key==='ArrowRight')next=(i+1)%tabs.length;else if(e.key==='ArrowLeft')next=(i+tabs.length-1)%tabs.length;else if(e.key==='Home')next=0;else if(e.key==='End')next=tabs.length-1;else return;e.preventDefault();selectTerrain(tabs[next].dataset.terrain,true);});
});
selectTerrain('level');
const dialog=document.querySelector('#image-dialog');
document.querySelectorAll('[data-zoom]').forEach(button=>button.addEventListener('click',()=>{const img=button.querySelector('img');dialog.querySelector('img').src=button.dataset.zoom;dialog.querySelector('img').alt=img.alt;dialog.showModal();}));
dialog.querySelector('button').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
const navLinks=[...document.querySelectorAll('.navlinks a')];
const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){navLinks.forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+entry.target.id));}});},{rootMargin:'-70px 0px -65% 0px'});
document.querySelectorAll('main section[id]').forEach(section=>observer.observe(section));

// Independent result galleries
document.querySelectorAll('.gallery').forEach(g=>{const buttons=[...g.querySelectorAll('[role=tab]')];function select(i){buttons.forEach((b,j)=>{b.setAttribute('aria-selected',String(i===j));b.tabIndex=i===j?0:-1;const pane=document.getElementById(b.getAttribute('aria-controls'));pane.hidden=i!==j;if(pane.hidden)pane.querySelectorAll('video').forEach(v=>v.pause());});}buttons.forEach((b,i)=>{b.onclick=()=>select(i);b.onkeydown=e=>{let j=e.key==='ArrowRight'?(i+1)%buttons.length:e.key==='ArrowLeft'?(i+buttons.length-1)%buttons.length:e.key==='Home'?0:e.key==='End'?buttons.length-1:-1;if(j>=0){e.preventDefault();select(j);buttons[j].focus();}};});});
