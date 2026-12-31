import * as T from 'three'
import { buildHouse } from './house.js'
import markURL from './assets/mondriam-m.png?inline'

const clamp=T.MathUtils.clamp
const blend=T.MathUtils.lerp
const smooth=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)
const $=s=>document.querySelector(s)

function renderer(element){
 const gl=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})
 gl.setPixelRatio(Math.min(devicePixelRatio,1.65))
 element.append(gl.domElement)
 return gl
}

function orbit(el,state){
 let drag
 el.addEventListener('pointerdown',e=>{
  if(e.button!==0)return
  drag=e.clientX
  el.setPointerCapture(e.pointerId)
 })
 el.addEventListener('pointermove',e=>{
  if(drag===undefined)return
  state.yaw+=(e.clientX-drag)*.009
  drag=e.clientX
 })
 el.onlostpointercapture=()=>{drag=undefined}
}

// Each scene rests completely when it is outside the viewport.
function run(host,gl,paint){
 let frame=0,visible=false,last=0
 const state={x:0,y:0,yaw:0,time:0,moved:-10}
 const target={x:0,y:0,yaw:0}
 function tick(t){
  frame=0
  if(!visible||document.hidden)return
  const dt=Math.min(.05,(t-last)/1000)
  last=t
  state.time+=dt
  for(const k of ['x','y','yaw'])state[k]=blend(state[k],target[k],1-Math.exp(-dt*7))
  paint(state,host.clientWidth,host.clientHeight)
  frame=requestAnimationFrame(tick)
 }
 function start(){
  if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(tick)
 }
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;start()}).observe(host)
 new ResizeObserver(()=>gl.setSize(host.clientWidth,host.clientHeight,false)).observe(host)
 document.addEventListener('visibilitychange',start)
 host.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch')return
  state.moved=state.time
  const r=host.getBoundingClientRect()
  target.x=((e.clientX-r.left)/r.width-.5)*2
  target.y=((e.clientY-r.top)/r.height-.5)*2
 })
 host.addEventListener('pointerleave',()=>{target.x=target.y=0;state.moved=-10})
 return target
}

export function entrance(){
 const holder=$('.architect'),hero=$('.hero'),entry=$('.entry')
 const draft=$('.draft'),pano=$('.panorama')
 const gl=renderer(holder)
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-450,450,252,-252,1,4800)
 cam.position.z=1550
 scene.fog=new T.FogExp2(0x0a1717,.00013)
 const b=buildHouse(scene)
 gl.localClippingEnabled=true
 const scan=new T.Plane(new T.Vector3(-1,0,0),0)
 const parts=[b.shell,b.glazing,b.garden,b.deck]
 for(const part of parts)part.traverse(o=>{
  if(o.material)o.material.clippingPlanes=[scan]
 })
 const grains=new Float32Array(600*3)
 for(let i=0;i<grains.length;i++)grains[i]=(Math.random()-.5)*1680
 const stars=new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(grains,3)),
  new T.PointsMaterial({color:0xfff4c8,size:1.75,opacity:.53,transparent:true,sizeAttenuation:false}))
 scene.add(stars)
 entry.classList.add('immersive')
 let prev=-1,wasActive=false
 const target=run(hero,gl,({time,x,y,yaw,moved},w,h)=>{
  const pos=entry.getBoundingClientRect().top
  const p=clamp(-pos/Math.max(1,entry.offsetHeight-h),0,1)
  const active=p>.44
  if(p!==prev){
   const fade=smooth(p,.03,.27)
   hero.style.setProperty('--fade',1-fade)
   hero.style.setProperty('--image',1-smooth(p,.12,.43))
   hero.style.setProperty('--draft',smooth(p,.38,.57))
   hero.style.setProperty('--rise',(fade*-75)+'px')
   if(wasActive!==active||prev<0){
    draft.hidden=!active
    hero.classList.toggle('show-model',active)
    for(const item of hero.querySelectorAll('.hero-body,.hero-base,.spot'))item.inert=active
    wasActive=active
   }
   prev=p
  }
  const reveal=smooth(p,.30,.69)
  const explode=smooth(p,.58,1)
  const focus=w<=760?.86:.70
  const zoom=1.035+.06*smooth(p,0,.42)
  const cover=Math.max(w/900,h/504)*zoom
  const fit=Math.min(w/1000,h/770)
  const scale=blend(cover,fit,smooth(p,.30,.62))
  const halfX=w/(2*scale),halfY=h/(2*scale)
  cam.left=-halfX;cam.right=halfX;cam.top=halfY;cam.bottom=-halfY
  cam.updateProjectionMatrix()
  const dx=-x*9,dy=-y*6
  pano.style.transform='translate3d('+dx+'px,'+dy+'px,0) scale('+zoom+')'
  const crop=(.5-focus)*Math.max(0,900-w*zoom/cover)
  b.house.position.set((12+crop+dx/cover)*(1-reveal),blend(-28-dy/cover,-12,reveal),0)
  b.house.rotation.y=reveal*(-.61+x*.16+Math.sin(time*.42)*.08+yaw+explode*.91)
  b.house.rotation.x=reveal*(.28+y*.07+explode*.09)
  b.house.rotation.z=-.055*reveal
  b.shell.position.y=94*explode
  b.deck.position.y=3*explode
  b.garden.position.y=-40*explode
  const primary=hero.dataset.slide==='0'
  b.trace.visible=p<.47&&primary
  const hover=$('.spot').matches(':hover,:focus-visible')
  const u=b.filament.uniforms
  const cursor=1-smooth(time-moved,.1,1.25)
  const beam=((time+.9)%12)*255-650
  const station=(w*.5*x-dx)/cover-crop-12+(.5*h*-y+dy)/cover*.22
  u.sweep.value=p>.03?blend(-470,480,smooth(p,.03,.42)):cursor>0?station:beam
  u.strength.value=p>.03?.97:cursor>0?.62*cursor:.72
  u.alpha.value=hover?.58:.9*smooth(p,.01,.19)*(1-smooth(p,.29,.43))
  const appear=smooth(p,.245,.455)
  for(const part of parts)part.visible=appear>0
  scan.constant=blend(-620,620,appear)
  holder.style.opacity=primary?1:Math.max(.12,appear)
  stars.rotation.z=.02*time
  stars.position.set(30*x,14*y+Math.sin(time*.3)*12,0)
  stars.material.opacity=.44+.14*Math.cos(time)
  gl.render(scene,cam)
 })
 orbit(holder,target)
 $('.spin').onclick=()=>target.yaw+=Math.PI*.5
}

export function sculpture(){
 const host=$('#contacto'),container=$('.sculpture')
 const gl=renderer(container)
 const scene=new T.Scene()
 const camera=new T.PerspectiveCamera(32,1,.1,100)
 camera.position.z=9.6
 const emblem=new T.Group()
 scene.add(emblem)
 // Trace the original 804 × 620 transparent PNG in its own coordinates.
 // Keep the front and back unlit to preserve the brand colors.
 const points=[[14,606],[14,13],[208,13],[402,275],[595,13],[789,13],
  [789,606],[596,606],[596,340],[402,606],[207,340],[207,606]]
 const unit=4.2/776
 const shape=new T.Shape(points.map(([x,y])=>new T.Vector2((x-401.5)*unit,(309.5-y)*unit)))
 const face=new T.ExtrudeGeometry(shape,{depth:.07,bevelEnabled:true,bevelSegments:4,bevelThickness:.012,bevelSize:.009})
 const {position,uv}=face.attributes
 for(let i=0;i<position.count;i++){
  uv.setXY(i,(position.getX(i)/unit+401.5)/804,1-(309.5-position.getY(i)/unit)/620)
 }
 // Inline the source for WebGL textures when opened from the filesystem.
 const texture=new T.TextureLoader().load(markURL,()=>container.classList.add('ready'))
 texture.colorSpace=T.SRGBColorSpace
 texture.anisotropy=Math.min(8,gl.capabilities.getMaxAnisotropy())
 const logo=new T.MeshBasicMaterial({map:texture,alphaTest:.25})
 const metal=new T.ShaderMaterial({
  vertexShader:`
   varying vec3 n; varying vec3 v; varying vec3 p;
   void main(){
    vec4 cameraPos=modelViewMatrix*vec4(position,1.);
    v=-cameraPos.xyz;n=normalMatrix*normal;p=position;
    gl_Position=projectionMatrix*cameraPos;
   }`,
  fragmentShader:`
   varying vec3 n; varying vec3 v; varying vec3 p;
   void main(){
    vec3 N=normalize(n),V=normalize(v);
    vec3 r=reflect(-V,N);
    float f=pow(1.-max(dot(N,V),0.),2.);
    float z=r.y+r.x*.42+p.x*.24+p.y*.08;
    float edge=smoothstep(.62,.95,f);
    vec3 col=mix(vec3(.022,.044,.039),vec3(.48,.57,.58),smoothstep(-1.1,1.,z));
    col+=vec3(.75,.84,.8)*exp(-pow(abs(z-.43)*4.,2.));
    col+=vec3(.8,.86,.78)*exp(-pow(abs(z+.46)*14.,2.));
    col*=1.-.89*smoothstep(.48,.54,z);
    col+=vec3(.28,.39,.47)*smoothstep(.82,.95,z);
    col+=vec3(.52,1.,.15)*(edge+.36*max(r.x,0.)*f);
    col+=vec3(.43,.48,.46)*pow(abs(sin(r.x*7.+r.y*3.)),20.)*f;
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`
 })
 const core=new T.MeshBasicMaterial({color:0x00aabc})
 const layers=[]
 for(let i=0;i<11;i++){
  const sheet=new T.Mesh(face,[logo,i===4||i===8?core:metal])
  emblem.add(sheet)
  layers.push(sheet)
 }
 const target=run(container,gl,({time,x,y,yaw},w,h)=>{
  const rect=host.getBoundingClientRect()
  const p=smooth((innerHeight-rect.top)/Math.min(rect.height,innerHeight),0,1)
  camera.aspect=w/h
  camera.updateProjectionMatrix()
  emblem.scale.setScalar(Math.min(.96,camera.aspect*.9))
  emblem.rotation.set(.09+Math.sin(time*.62)*.08+y*.25,-.28+Math.sin(time*.44)*.23+x*.56+(1-p)*1.85+yaw,.025-.1*x)
  emblem.position.y=.09*Math.sin(time*1.12)
  layers.forEach((part,i)=>{
   const amount=1-smooth(p,.05+i*.027,.70+i*.028)
   part.position.z=(i-5)*(.135+amount*.33)
   part.rotation.z=amount*(i-5)*.17
   part.position.y=amount*(i-5)*.16
   part.position.x=amount*(i-5)*.35
  })
  gl.render(scene,camera)
 })
 orbit(container,target)
 host.classList.add('sculpted')
}
