(() => {
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const navLinks=[...document.querySelectorAll('nav a')];
 if('IntersectionObserver' in window){
  const navObserver=new IntersectionObserver(entries=>{
   const active=entries.filter(e=>e.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];
   if(active)navLinks.forEach(a=>{if(a.hash==='#'+active.target.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
  },{rootMargin:'-15% 0px -50% 0px',threshold:0});
  document.querySelectorAll('#home,#about,#skills,#work,#experience,#contact').forEach(el=>navObserver.observe(el));
 }
 const canvas=document.querySelector('#orb'), hero=document.querySelector('.hero'); if(!canvas||!hero)return; const ctx=canvas.getContext('2d');if(!ctx){document.querySelector('.orb-fallback').style.display='block';return}
 let w,h,ratio,px=0,py=0,tx=0,ty=0,visible=true,paused=reduced,frame=0,last=0,elapsed=0,previous=null;const points=[];const N=1250;
 for(let i=0;i<N;i++){const y=1-2*i/(N-1),r=Math.sqrt(1-y*y),a=i*Math.PI*(3-Math.sqrt(5));points.push([r*Math.cos(a),y,r*Math.sin(a),a])}
 function resize(){const b=canvas.getBoundingClientRect();ratio=Math.min(devicePixelRatio||1,2);w=b.width;h=b.height;canvas.width=Math.max(1,w*ratio);canvas.height=Math.max(1,h*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);draw(elapsed)}if("ResizeObserver" in window)new ResizeObserver(resize).observe(canvas);else window.addEventListener("resize",resize);
 hero.addEventListener('pointermove',e=>{const b=hero.getBoundingClientRect();tx=(e.clientX-b.left)/b.width-.5;ty=(e.clientY-b.top)/b.height-.5});hero.addEventListener('pointerleave',()=>{tx=ty=0});
 if('IntersectionObserver' in window)new IntersectionObserver(es=>{visible=es[0].isIntersecting;syncMotion()}).observe(hero);
 const toggle=document.querySelector('#motion-toggle');
 if(toggle){toggle.hidden=false;toggle.textContent=paused?'Play animation':'Pause animation';toggle.setAttribute('aria-pressed',String(paused));toggle.addEventListener('click',()=>{paused=!paused;toggle.textContent=paused?'Play animation':'Pause animation';toggle.setAttribute('aria-pressed',String(paused));syncMotion()});}
 document.addEventListener('visibilitychange',syncMotion);
 function syncMotion(){if(frame){cancelAnimationFrame(frame);frame=0;}previous=null;if(!paused&&visible&&!document.hidden)frame=requestAnimationFrame(loop)}
 function loop(t){if(paused||!visible||document.hidden){frame=0;return}if(previous!==null)elapsed+=Math.min(t-previous,70);previous=t;if(t-last>30){draw(elapsed);last=t}frame=requestAnimationFrame(loop)}

 const atom=[0,60,120].map(a=>`<ellipse cx="16" cy="16" rx="15" ry="5.6" transform="rotate(${a} 16 16)"/>`).join('')+'<circle cx="16" cy="16" r="2" fill="currentColor"/>';
 const letters=(s,n=17)=>`<text x="16" y="22" font-family="Arial" font-weight="bold" font-size="${n}" text-anchor="middle" stroke="none" fill="currentColor">${s}</text>`;
 const tracks=[
  {speed:.106, tilt:-.38, radius:.303, items:[
   ['React',atom],['JavaScript',letters('JS',20)],['Node.js','<path d="M16 1 29 9V23L16 31 3 23V9Z"/>'+letters('N')],
   ['TypeScript',letters('TS',20)],
   ['PostgreSQL','<path d="M10 21Q6 28 3 16T9 4Q16 1 23 4Q33 3 27 17L24 20L30 21Q28 25 21 23Q21 31 16 30Q13 30 14 20Q9 19 9 11Q9 4 17 4Q24 5 24 12L21 17V23M12 12h1m6 0h1M14 20Q12 26 6 24"/>']
  ]},
  {speed:-.068,tilt:.46,radius:.431,items:[
   ['Vercel','<path fill="currentColor" d="M16 5 30 27H2Z"/>'],
   ['Express.js',letters('ex',21)],['Prisma','<path d="M19 2 30 24 9 30 2 21Z"/><path fill="currentColor" d="M19 2 9 30 22 26Z"/>'],
   ['React Native','<rect x="7" y="1" width="18" height="30" rx="4"/><g transform="translate(5 5) scale(.69)">'+atom+'</g>'],
   ['Git & GitHub','<path d="M16 1 31 16 16 31 1 16Z M9 8 22 21M15 14V23"/><circle cx="15" cy="14" r="2"/><circle cx="15" cy="23" r="2"/><circle cx="22" cy="21" r="2"/>'],
   ['Render','<path fill="currentColor" d="M4 29V5H15Q30 0 29 12Q28 21 18 19Q10 18 10 29Z"/>'],
   ['Next.js','<circle cx="16" cy="16" r="14"/><path stroke-width="2.5" d="M10 23V9L24 28M22 9V19"/>'],
   ['Neon','<path stroke-width="4" d="M5 26V6Q5 4 8 4H25Q27 4 27 7V26L15 14V26Z"/>']
  ]}
 ];
 const icons=new Map(tracks.flatMap(track=>track.items));
 icons.set('HTML',letters('&lt;/&gt;',16));
 icons.set('CSS',letters('#',26));
 icons.set('REST APIs',letters('API',15));
 document.querySelectorAll('.tech li').forEach(item=>{
  const shape=icons.get(item.textContent);
  if(shape)item.insertAdjacentHTML('afterbegin',`<svg aria-hidden="true" viewBox="0 0 32 32" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linejoin="round">${shape}</svg>`);
 });
 const scene=canvas.parentElement;
 let selected,hovered,focused,orbitTime=0,stamp=0;
 function highlight(){
  const current=hovered||focused||selected;
  for(const b of scene.querySelectorAll('button')){
   b.classList.toggle('active',current===b);
   b.setAttribute('aria-pressed',String(b===selected));
  }
 }
 for(const track of tracks)track.nodes=track.items.map(([name,icon])=>{
  const b=document.createElement('button');
  b.type='button'; b.className='skill'; b.setAttribute('aria-label',name);
  b.innerHTML=`<i><svg aria-hidden="true" viewBox="0 0 32 32" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linejoin="round">${icon}</svg></i><span aria-hidden="true">${name}</span>`;
  b.onpointerenter=e=>{if(e.pointerType==='mouse'){hovered=b;highlight()}};
  b.onpointerleave=()=>{hovered=null;highlight()};
  b.onfocus=()=>{if(b.matches(':focus-visible')){focused=b;highlight()}};
  b.onblur=()=>{focused=selected=null;highlight()};
  b.onclick=()=>{selected=selected===b?null:b;highlight()};
  scene.append(b);return b;
 });
 highlight();
 function clearSkill(){selected=hovered=focused=null;highlight()}
 document.addEventListener('pointerdown',e=>{if(!scene.contains(e.target))clearSkill()});
 scene.addEventListener('keydown',e=>{if(e.key==='Escape')clearSkill()});
 function orbits(ms,d){
  if(!hovered&&!focused&&!selected)orbitTime+=(ms-stamp)/1000;
  stamp=ms;
  for(const track of tracks){
   const {nodes,tilt,speed,radius}=track, r=d*radius, minor=r*(speed>0?.84:.95);
   ctx.save();ctx.translate(w/2,h/2);ctx.rotate(tilt);
   ctx.beginPath();ctx.ellipse(0,0,r,minor,0,0,Math.PI*2);
   ctx.strokeStyle='#74ccff55';ctx.lineWidth=1;ctx.stroke();
   nodes.forEach((b,i)=>{
    const a=orbitTime*speed+i*Math.PI*2/nodes.length+.15;
    const z=Math.sin(a),u=r*Math.cos(a),v=minor*z;
    const x=w/2+u*Math.cos(tilt)-v*Math.sin(tilt);
    const y=h/2+v*Math.cos(tilt)+u*Math.sin(tilt)+d*.005*Math.sin(orbitTime*1.4+i);
    b.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%)`;
    b.style.setProperty('--size',(speed>0?.9:.78)+z*.092);
    b.style.setProperty('--shift',Math.max(65-x,Math.min(0,w-x-65))+'px');
    b.classList.toggle('upper',y>h/2);
    ctx.beginPath();ctx.arc(r*Math.cos(a+.22),minor*Math.sin(a+.22),1.5,0,Math.PI*2);ctx.fillStyle='#96faff';ctx.fill();
   });
   ctx.restore();
  }
 }
 matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',e=>{if(e.matches&&!paused)toggle.click()});
 function draw(ms){if(!w||!h)return;ctx.clearRect(0,0,w,h);px+=(tx-px)*.04;py+=(ty-py)*.04;const t=ms*.00025, ang=t+px*.65, ax=.24+py*.5, cy=Math.cos(ang),sy=Math.sin(ang),cx=Math.cos(ax),sx=Math.sin(ax),rad=Math.min(w,h)*.165,centerX=w/2,centerY=h/2;
 const glow=ctx.createRadialGradient(centerX,centerY,rad*.1,centerX,centerY,rad*1.25);glow.addColorStop(0,'rgba(35,98,255,.31)');glow.addColorStop(.65,'rgba(24,86,240,.14)');glow.addColorStop(1,'rgba(12,42,110,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
 const projected=points.map(([x,y,z])=>{const X=x*cy-z*sy,Z=x*sy+z*cy,Y=y*cx-Z*sx,D=y*sx+Z*cx,k=2.8/(2.8-D);return [centerX+X*rad*k,centerY+Y*rad*k,D,k]});
 projected.sort((a,b)=>a[2]-b[2]);for(const [x,y,z,k] of projected){let bright=(z+1)/2;ctx.beginPath();ctx.fillStyle='rgba('+Math.round(53+bright*145)+','+Math.round(104+bright*126)+',255,'+(.15+bright*.82)+')';ctx.arc(x,y,(.65+bright*1.5)*k*Math.min(1,rad/97),0,Math.PI*2);ctx.fill()}
 // Clip only the far half to the projected sphere silhouette.
 ctx.save();
 ctx.translate(centerX,centerY);
 ctx.rotate(-.38+py*.08);
 for(const back of [true,false]){
  ctx.save();
  if(back){
   ctx.beginPath();
   ctx.rect(-2*rad,-2*rad,4*rad,4*rad);
   ctx.moveTo(rad*1.075,0);
   ctx.arc(0,0,rad*1.075,0,2*Math.PI);
   ctx.clip('evenodd');
   ctx.globalAlpha=.62;
  }
  ctx.scale(rad,rad*.23);
  for(const [radius,width,color] of [[1.31,.29,'#071c4da8'],[1.24,.09,'#51acffb0'],[1.33,.075,'#9eefff'],[1.42,.035,'#80ceff']]){
   ctx.beginPath();
   ctx.arc(0,0,radius,back?Math.PI:0,back?2*Math.PI:Math.PI);
   ctx.lineWidth=width;
   ctx.strokeStyle=color;
   ctx.stroke();
  }
  ctx.restore();
 }
 ctx.restore();
  orbits(ms,Math.min(w,h));
 }
 resize();syncMotion();
})();

document.getElementById('draft').addEventListener('submit',event=>{
 event.preventDefault();
 const form=event.currentTarget;
 const data=new FormData(form);
 const subject='Portfolio inquiry from '+data.get('name').trim();
 const body=data.get('message').trim()+'\n\n'+data.get('name')+'\n'+data.get('email');
 location.href=form.action+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
});
