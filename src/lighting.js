import './lighting.css'

const clamp=(v,min=0,max=1)=>Math.min(max,Math.max(min,v))
const smooth=(value,start,end)=>{
  const x=clamp((value-start)/(end-start))
  return x*x*(3-2*x)
}
const hour=minutes=>Math.floor(minutes/60)+':'+String(minutes%60).padStart(2,'0')

export function lightingStudy(motion){
  const root=document.querySelector('#luz')
  const find=s=>root.querySelector(s)
  const scene=find('.sunset'), compare=find('.compare'), split=find('.split')
  const range=find('#light-time'), divider=find('#split-control')
  const play=find('.light-run'), output=find('output'), phase=find('.phase')
  const presets=[...root.querySelectorAll('.presets button')]
  const ticks=Array.from({length:97},()=>document.createElement('i'))
  find('.graduations').append(...ticks)
  let en=false,comparing=false,playing=false,override=null
  let frame, time=960,visible=false
  const t=(es,eng)=>en?eng:es
  const atmosphere=motion?reflections(find('.glints')):null

  function show(value){
    time=clamp(value,960,1200)
    const fraction=(time-960)/240
    const dusk=smooth(fraction,.17,.48)*(1-smooth(fraction,.48,.7))
    const night=smooth(fraction,.34,.86)
    scene.style.setProperty('--night',night)
    scene.style.setProperty('--sunset',dusk)
    scene.style.setProperty('--brightness',1-.32*smooth(fraction,.3,.71))
    scene.style.setProperty('--saturation',1+.29*dusk)
    scene.style.setProperty('--position',fraction*100+'%')
    ticks.forEach((tick,i)=>tick.classList.toggle('lit',i<=fraction*96))
    const minute=Math.round(time)
    const label=minute<1020?t('Luz de tarde','Afternoon'):minute<1065?t('Hora dorada','Golden hour'):
      minute<1100?t('Atardecer','Sunset'):minute<1140?t('Hora azul','Blue hour'):t('Noche','Night')
    range.value=minute
    range.setAttribute('aria-valuetext',hour(minute)+' · '+label)
    output.value=hour(minute)
    phase.textContent=label
    for(const b of presets)b.setAttribute('aria-pressed',Number(b.value)===minute)
    if(atmosphere)atmosphere.set(fraction)
  }

  function controls(){
    play.setAttribute('aria-label',playing?t('Pausar transición','Pause transition'):t('Reproducir transición','Play transition'))
    play.innerHTML=playing?'<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14" stroke-width="3"/></svg>':'<svg><use href="#play"/></svg>'
    compare.querySelector('span').textContent=comparing?t('Volver','Back'):t('Comparar','Compare')
    compare.setAttribute('aria-pressed',comparing)
  }

  function stop(){
    cancelAnimationFrame(frame)
    playing=false
    controls()
  }

  function playTo(end,duration){
    stop()
    override={y:scrollY,time}
    if(!duration){show(end);return}
    const start=time,begin=performance.now()
    playing=duration>1000
    controls()
    const tick=now=>{
      const progress=clamp((now-begin)/duration)
      show(start+(end-start)*(playing?progress:smooth(progress,0,1)))
      if(progress<1)frame=requestAnimationFrame(tick)
      else stop()
    }
    frame=requestAnimationFrame(tick)
  }

  play.onclick=()=>{
    if(playing){stop();return}
    if(time>=1199)show(960)
    playTo(1200,Math.max(1600,(1200-time)*40))
  }
  range.oninput=()=>playTo(Number(range.value),0)
  for(const b of presets)b.onclick=()=>playTo(Number(b.value),motion?650:0)
  divider.oninput=()=>{
    const cut=Number(divider.value)
    scene.style.setProperty('--cut',cut+'%')
    divider.setAttribute('aria-valuetext',cut+'% '+t('tarde','afternoon')+', '+(100-cut)+'% '+t('noche','night'))
  }
  function toggleCompare(on){
    stop()
    comparing=on
    scene.classList.toggle('comparing',on)
    split.hidden=!on
    if(on){divider.value=50;divider.oninput()}
    else scroll()
    atmosphere?.active(visible&&!on)
    controls()
  }
  compare.onclick=()=>toggleCompare(!comparing)
  root.addEventListener('keydown',e=>{
    if(comparing&&e.key==='Escape'){toggleCompare(false);compare.focus({preventScroll:true})}
  })
  function scroll(){
    if(!motion||comparing)return
    const bounds=root.getBoundingClientRect()
    const travel=bounds.height-scene.offsetHeight
    if(travel<1)return
    const p=clamp(-bounds.top/travel)
    let value=960+240*p
    // Keep a manual selection until the next deliberate scroll. Then blend
    // back into the light sequence over a short distance without a jump.
    if(override){
      const distance=Math.abs(scrollY-override.y)
      if(distance<6)return
      if(frame){stop();frame=0}
      if(!override.resuming){override.time=time;override.resuming=true}
      const weight=smooth(distance,6,travel*.34)
      value=override.time+(value-override.time)*weight
      if(weight>=1)override=null
    }
    if(Math.abs(value-time)>.01)show(value)
  }
  function layout(){
    root.classList.toggle('pinned',motion&&innerHeight>=540)
    scroll()
  }
  window.addEventListener('resize',layout)
  layout()
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting
    if(!visible){
      stop()
      override=null
      if(comparing)toggleCompare(false)
    }
    atmosphere?.active(visible&&!comparing)
    scroll()
  }).observe(scene)

  function language(english){
    en=english
    range.setAttribute('aria-label',t('Hora del día','Time of day'))
    divider.setAttribute('aria-label',t('Comparar tarde y noche','Compare afternoon and night'))
    find('.afternoon').alt=t('Casa de dos plantas con ventanales y terraza frente a la piscina','Two-storey house with floor-to-ceiling windows and a poolside terrace')
    divider.oninput()
    controls()
    show(time)
  }
  return {language,scroll}
}

// Anchor points use the original camera framing. Reflections follow a wave
// field on the pool surface, while lamps and stars stay fixed in world space.
function reflections(canvas){
  const ctx=canvas.getContext('2d')
  const lamps=[[.172,.275],[.385,.275],[.218,.5],[.301,.5],[.773,.323],[.898,.323],[.724,.382],[.774,.382],[.835,.382],[.745,.696],[.815,.696],[.868,.67]]
  const pools=[.574,.739,.918]
  const stars=[[.264,.057],[.321,.021],[.355,.133],[.39,.055],[.53,.094],[.585,.13],[.641,.057],[.686,.034],[.335,.173],[.604,.04],[.543,.16]]
  const disc=document.createElement('canvas')
  disc.width=disc.height=96
  const brush=disc.getContext('2d'),gradient=brush.createRadialGradient(48,48,0,48,48,48)
  for(const [offset,alpha] of [[0,1],[.07,.7],[.28,.25],[.6,.07],[1,0]])gradient.addColorStop(offset,'rgba(255,220,158,'+alpha+')')
  brush.fillStyle=gradient;brush.fillRect(0,0,96,96)
  let visible=false,frame=0,last=0,phase=0,w=0,h=0
  function resize(){
    w=canvas.clientWidth;h=canvas.clientHeight
    const dpr=Math.min(window.devicePixelRatio,1.5)
    canvas.width=w*dpr;canvas.height=h*dpr
    const width=Math.max(w,h*2200/1228),height=width*1228/2200
    const mobile=matchMedia('(max-width:760px)').matches
    ctx.setTransform(dpr*width/2200,0,0,dpr*height/1228,(w-width)*(mobile ? .67 : .60)*dpr,(h-height)*(mobile ? .5 : .53)*dpr)
  }
  new ResizeObserver(resize).observe(canvas)
  function light(x,y,size,power){
    ctx.globalAlpha=clamp(power)
    ctx.drawImage(disc,x-size,y-size,size*2,size*2)
  }
  function draw(now){
    frame=0
    if(!visible||document.hidden)return
    frame=requestAnimationFrame(draw)
    if(now-last<32||!w||!h)return
    last=now
    const t=now/1000
    const night=smooth(phase,.4,.85)
    const sunset=smooth(phase,.06,.34)*(1-smooth(phase,.34,.63))
    ctx.clearRect(0,0,2200,1228)
    light(2080+phase*190,440+phase*590,585,.32*sunset)
    for(let i=0;i<lamps.length;i++){
      const [x,y]=lamps[i]
      const power=smooth(phase,.4+(i%4)*.07,.56+(i%4)*.07)
      light(x*2200,y*1228,i>=9?119:55,power*.47)
    }
    if(night>0){
      stars.forEach(([x,y],i)=>light(x*2200,y*1228,5+(i%3),night*(.6+.35*Math.cos(t*1.4+i*12))))
      light(2020,897,80,night*(.35+.1*Math.sin(t*13)+.05*Math.sin(t*23)))
    }
    for(const x of pools){
      light(x*2200,1075,70,.58*night)
      for(let j=0;j<32;j++){
        const depth=j/32
        const wave=Math.sin(t*2.6+depth*24+x*48)+Math.cos(t*1.7+depth*15)
        const center=x*2200+wave*(5+14*depth)
        const length=10+depth*21+8*Math.sin(wave*2)
        ctx.globalAlpha=(.07+.28*night)*(.5+.5*Math.cos(3*wave+depth*18))*(1-.5*depth)
        ctx.fillStyle='#b7fffb'
        ctx.fillRect(center-length/2,1078+depth*151+Math.sin(t+j)*2,length,1.8+depth)
      }
    }
  }
  function active(value){
    visible=value
    if(!value){cancelAnimationFrame(frame);frame=0}
    else if(!frame&&!document.hidden)frame=requestAnimationFrame(draw)
  }
  document.addEventListener('visibilitychange',()=>active(visible))
  return {active,set:value=>{phase=value}}
}
