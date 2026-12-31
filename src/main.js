import * as tower from './tower.js'
import { digitalPortfolio } from './digital.js'
import { entrance, sculpture } from './experience.js'
import { projectPlayer } from './video-links.js'
import { lightingStudy } from './lighting.js'
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches
const lighting=lightingStudy(motion)
let en=false,index=0,concept=false,service=0
const t=(es,eng)=>en?eng:es
const digital=digitalPortfolio(t)
const projects=[
 ['royale','Park Royale','Uso mixto','Mixed use','Un recorrido entre la torre, los espacios comerciales y las áreas de encuentro muestra cómo conviven distintos usos en una ladera.','A journey through the tower, retail spaces and gathering areas shows how different uses coexist on a hillside.'],
 ['porto','Porto Cedros','Turismo','Tourism','Un vuelo sobre la costa permite entender la escala del plan maestro y la relación de la marina con los alojamientos.','A coastal flyover reveals the scale of the master plan and the relationship between the marina and guest accommodation.'],
 ['jaco','Jacó Village','Residencial','Residential','La cámara pasa de la piscina compartida a una vista aérea para situar cada vivienda dentro del conjunto.','The camera moves from the communal pool to an aerial view, placing each home within the development.'],
 ['erc','Nuevo ERC','Deportivo','Sports','Desde la gradería hasta los palcos, la animación compara las perspectivas del campo y revela la fachada iluminada del estadio.','From the stands to the boxes, the animation compares views of the pitch and reveals the illuminated stadium façade.'],
 ['expectativa','Expectativa','Cortometraje','Short film','Del tráfico de la ciudad a la corriente del río, el recorrido culmina con una vista aérea de las viviendas entre los árboles.','From city traffic to the flowing river, the journey culminates in an aerial view of homes among the trees.'],
 ['respiro','El Respiro','Espacio público','Public space','El recorrido sigue los senderos junto al río y descubre espacios de encuentro bajo la sombra de los árboles.','The route follows riverside trails and reveals gathering places in the shade of the trees.']
]
const ideas=[
 ['niebla','Casa Niebla','Concepto residencial','Residential concept','Una envolvente continua recorre dos niveles entre los árboles. Al caer la tarde, la luz interior dibuja la curva del vidrio frente al agua.','A continuous shell spans two levels between the trees. At dusk, light from inside traces the curved glass above the water.'],
 ['orbita','Torre Órbita','Concepto urbano','Urban concept','Una segunda piel perforada enmarca vistas sobre la ciudad. El estudio de fachada explora cómo cambia la profundidad de los vanos con la luz.','A perforated second skin frames views of the city. This façade study explores how light changes the perceived depth of each opening.'],
 ['palma','Villa Palma','Concepto tropical','Tropical concept','Dos planos inclinados se abren hacia el jardín. La visualización al atardecer destaca el recorrido desde los peldaños de acceso hasta la sala.','Two sloping planes open onto the garden. The twilight rendering highlights the path from the entrance steps to the living room.'],
 ['foro','Foro Central','Concepto cultural','Cultural concept','Un vestíbulo acristalado abre el edificio a la plaza. La escena nocturna estudia el acceso a escala peatonal.','A glass lobby opens the building onto the square. This evening scene studies the entrance at pedestrian scale.']
]
const skills=[
 ['plan','Diseño arquitectónico','Architectural design','Desarrollamos conceptos, anteproyectos y planes maestros. Estudiamos el terreno, los usos y la viabilidad financiera desde los primeros trazos.','We develop concepts, preliminary designs and master plans, considering site conditions, uses and financial feasibility from the first sketch.'],
 ['interior','Render y animación','Rendering and animation','Creamos imágenes interiores y exteriores, vuelos virtuales y películas para presentar un proyecto a compradores e inversionistas.','We produce interior and exterior images, virtual flyovers and films to present developments to buyers and investors.'],
 ['realidad','Experiencias interactivas','Interactive experiences','Diseñamos recorridos de realidad virtual y modelos 3D para explorar espacios, comparar vistas y comprender las plantas antes de construir.','We create virtual reality tours and 3D models to explore spaces, compare views and understand floor plans before construction.'],
 ['web','Desarrollo web e IA','Web development and AI','Integramos sitios inmobiliarios, bases de datos y asistentes de inteligencia artificial para responder consultas y dar seguimiento a posibles compradores.','We integrate property websites, databases and AI assistants to answer questions and follow up with potential buyers.']
]
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>'
const base=import.meta.env.BASE_URL
const file=(name,ext='.webp')=>base+name+ext
const cover=(key,small=false)=>['expectativa','respiro'].includes(key) ? file(key,'.jpg') : file(key+(small?'-sm':''))
const modal=$('dialog')
function open(item,film=false){
 const [key,name,es,eng,desc,description]=item
 const video=film||projects.includes(item)
 const items=video?projects:ideas
 const next=items[(items.indexOf(item)+1)%items.length]
 const stills={
  royale:[t('Vestíbulo','Lobby'),t('Vista aérea','Aerial view')],
  porto:[t('Marina','Marina'),t('Plan maestro','Master plan')],
  jaco:[t('Jardines','Gardens'),t('Comercio','Retail')],
  erc:[t('Palcos','Boxes'),t('Fachada','Façade')]
 }
 const player=()=>projectPlayer(key,name,file(key,'.mp4'),cover(key),en)
 const switcher=video&&!film&&stills[key]?'<div class="media-switch">'+[t('Video completo','Full video'),...stills[key]].map((label,i)=>
  '<button aria-pressed="'+(i===0)+'">'+label+'</button>').join('')+'</div>':''
 const media=video?'':'<img src="'+file(key)+'" alt="'+name+'">'
 const article='<article><div><div class="type">'+t(es,eng)+'</div><h2 id="modal-title">'+name+'</h2></div><p>'+t(desc,description)+'</p></article>'
 const tools='<div class="case-actions"><a href="mailto:info@mondriam.com?subject='+encodeURIComponent(t('Consulta sobre ','Question about ')+name)+'">'+t('Consultar al estudio','Ask the studio')+icon('upRight')+'</a><button class="case-next">'+t('Siguiente','Next')+' · '+next[1]+icon('arrow')+'</button></div>'
 $('.detail').innerHTML=film?'<video playsinline controls autoplay class="film" src="'+file(key,'.mp4')+'"></video><h2 class="sr-only" id="modal-title">Showreel Mondriam</h2>':
  '<div class="media">'+media+'</div>'+switcher+article+tools
 if(!film){
  if(video)$('.media').replaceChildren(player())
  let position=0
  $('.case-next').onclick=()=>open(next)
  all('.media-switch button').forEach((btn,i)=>btn.onclick=()=>{
   if(btn.getAttribute('aria-pressed')==='true')return
   all('.media-switch button').forEach((button,j)=>button.setAttribute('aria-pressed',i===j))
   if(i){
    const current=$('.media video')
    if(current)position=current.ended?0:current.currentTime
    $('.media').innerHTML='<img src="'+file(key+'-'+i)+'" alt="'+name+' · '+btn.textContent+'">'
   }else{
    $('.media').replaceChildren(player())
    const current=$('.media video')
    if(current&&position)current.currentTime=position
   }
   animate($('.media'),[{opacity:.5},{opacity:1}],360)
  })
 }
 if(!modal.open)modal.showModal()
 else $('.close').focus({preventScroll:true})
 modal.scrollTop=0
}
modal.onclose=()=>$('.detail').replaceChildren()
$('.close').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal)modal.close()}
$('.reel').onclick=()=>open(['mondriam'],true)
$('.spot').onclick=()=>open(ideas[index])
const animate=(el,frames,duration=700)=>motion&&el.animate(frames,{duration,easing:'cubic-bezier(.2,.7,.18,1)'})
function slide(delta){
 index=(index+delta+4)%4
 hero.dataset.slide=index
 const [key,name]=ideas[index]
 const el=new Image()
 el.className='scene'
 el.alt=name
 el.src=file(key)
 el.style.setProperty('--mobile',['86%','79%','53%','55%'][index])
 const frame=$('.panorama')
 const target=index
 el.onload=()=>{
  if(index!==target)return
  const old=frame.lastElementChild
  frame.append(el)
  const a=animate(el,[{clipPath:'inset(0 0 0 100%)',transform:'scale(1.13)'},{clipPath:'inset(0 0 0 0)',transform:'scale(1)'}],1050)
  if(a)a.onfinish=()=>old.remove()
  else old.remove()
 }
 $('#current').textContent='0'+(index+1)
 $('.measure').style.setProperty('--step',index*100+'%')
 $('.spot b').textContent=name
 $('.spot').style.left=[75,78,72,64][index]+'%'
 $('.spot').style.top=[46,42,56,43][index]+'%'
}
$('.prev').onclick=()=>slide(-1)
$('.next').onclick=()=>slide(1)
let touch
$('.hero').addEventListener('touchstart',e=>touch=e.touches[0],{passive:true})
$('.hero').addEventListener('touchend',e=>{
 const d=touch.clientX-e.changedTouches[0].clientX
 if(Math.abs(d)>65&&Math.abs(touch.clientY-e.changedTouches[0].clientY)<55)slide(Math.sign(d))
})
function gallery(){
 const items=concept?ideas:projects
 all('#proyectos .filter button').forEach((btn,i)=>{
  btn.setAttribute('aria-pressed',i===Number(concept))
  btn.onclick=()=>{concept=!!i;gallery()}
 })
 $('.gallery').innerHTML=items.map(([key,name,es,eng])=>'<button class="card"><span class="card-image"><img loading="lazy" src="'+cover(key,true)+'" alt=""><span class="round">'+icon(concept?'upRight':'play')+'</span></span><span class="card-info"><span class="card-title">'+name+'</span><span class="type">'+t(es,eng)+'</span></span></button>').join('')
 all('.card').forEach((btn,i)=>btn.onclick=()=>open(items[i]))
 animate($('.gallery'),[{opacity:.3,translate:'0 16px'},{opacity:1,translate:'0 0'}])
}
function services(){
 $('.services-list').innerHTML=skills.map(([key,es,eng,desc,description],i)=>'<div class="service"><button aria-expanded="'+(i===service)+'">'+t(es,eng)+icon('plus')+'</button><p '+(i===service?'':'hidden')+'>'+t(desc,description)+digital.examples(key)+'</p></div>').join('')
 all('.service button').forEach((btn,i)=>btn.onclick=()=>{
  service=service===i?-1:i
  all('.service button').forEach((b,j)=>{b.setAttribute('aria-expanded',service===j);b.nextElementSibling.hidden=service!==j})
  if(service>=0){
   const photo=$('.service-photo img')
   photo.src=file(skills[i][0]+'-sm')
   animate(photo,[{opacity:.4,scale:1.08},{opacity:1,scale:1}])
  }
 })
}
const menu=$('#hamburger'),header=$('#topbar')
function toggle(value){
 menu.setAttribute('aria-expanded',value)
 header.classList.toggle('open',value)
}
menu.onclick=()=>toggle(!header.classList.contains('open'))
document.addEventListener('click',e=>{if(!e.target.closest('#hamburger'))toggle(false)})
document.onkeydown=e=>{
 if(e.key==='Escape')toggle(false)
 if(!modal.open&&scrollY<innerHeight/2&&['ArrowLeft','ArrowRight'].includes(e.key))slide(e.key==='ArrowLeft'?-1:1)
}
all('[data-en]').forEach(el=>el.dataset.es=el.innerHTML)
function language(){
 document.documentElement.lang=en?'en':'es'
 all('[data-en]').forEach(el=>el.innerHTML=el.dataset[en?'en':'es'])
 $('#lang').innerHTML=t('ES <span>/</span> <b>EN</b>','EN <span>/</span> <b>ES</b>')
 for(const [s,es,eng] of [['#lang','Switch to English','Cambiar a español'],['.next','Siguiente','Next'],['.prev','Anterior','Previous'],['.close','Cerrar','Close'],['#copy-mail','Copiar correo','Copy email'],['#hamburger','Menú','Menu'],['.viewer','Maqueta 3D','3D model'],['.spin','Girar modelo','Rotate model']])$(s).setAttribute('aria-label',t(es,eng))
 $('#slice').dispatchEvent(new Event('input'))
 lighting.language(en)
 gallery();services();digital.render()
}
$('#lang').onclick=()=>{en=!en;language()}
language()
$('#copy-mail').onclick=async()=>{
 try{await navigator.clipboard.writeText('info@mondriam.com');$('#status').textContent=t('Correo copiado','Email copied')}
 catch{$('#status').textContent='info@mondriam.com'}
 setTimeout(()=>$('#status').textContent='',2500)
}
let last=0,pending=false,model
const hero=$('.hero'),lab=$('#laboratorio')
hero.dataset.slide='0'
if(motion&&innerHeight>550){
 try{
  entrance()
  $('.explore').href='#modelo'
  Object.assign($('.explore span').dataset,{es:'Explorar en 3D',en:'Explore in 3D'})
  $('.explore span').textContent=t('Explorar en 3D','Explore in 3D')
 }catch(error){console.warn('Portada 3D',error)}
}
$('#contacto').classList.add('sculpted')
if(motion){
 const end=new IntersectionObserver(entries=>{
  if(!entries.some(e=>e.isIntersecting))return
  end.disconnect()
  try{sculpture()}catch(error){
   console.warn('Escultura 3D',error)
  }
 },{rootMargin:'700px'})
 end.observe($('#contacto'))
}
const clamp=x=>Math.min(1,Math.max(0,x))
function scroll(){
 pending=false
 const y=scrollY
 header.classList.toggle('solid',y>65)
 if(Math.abs(last-y)>4||y<90){
  header.classList.toggle('away',y>90&&y>last)
  last=y
 }
 lighting.scroll()
 const r=lab.getBoundingClientRect()
 model?.(motion?clamp((innerHeight*.46-r.top)/Math.max(1,r.height-innerHeight*.1)):0)
}
addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(scroll)}},{passive:true})
addEventListener('resize',scroll)
scroll()
if(motion){
 const obs=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
  if(isIntersecting){animate(target,[{opacity:.05,translate:'0 40px'},{opacity:1,translate:'0 0'}],900);obs.unobserve(target)}
 }))
 all('.paper h2,.services-content,.story p,.talk').forEach(el=>obs.observe(el))
}
const trigger=new IntersectionObserver(entries=>{
 if(!entries.some(e=>e.isIntersecting))return
 trigger.disconnect()
 try{
  model=tower.create($('.viewer'),all('#mode button'),$('#degrees'))
  scroll()
 }catch(err){
  console.warn('3D',err)
  $('.viewer').style.background='url('+file('orbita')+') center / cover'
  $('#mode').hidden=true
  $('#mode').style.display='none'
  $('.floor-control').hidden=true
  $('.demo-hint').dataset.es='Estudio conceptual de fachada y volumen.'
  $('.demo-hint').dataset.en='Concept study of façade and volume.'
  $('.demo-hint').textContent=t($('.demo-hint').dataset.es,$('.demo-hint').dataset.en)
  lab.style.height='auto'
 }
},{rootMargin:'650px'})
trigger.observe(lab)


