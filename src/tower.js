import * as THREE from 'three'

export function create(view,buttons,angle){
 const gl=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})
 gl.setPixelRatio(Math.min(window.devicePixelRatio,1.7))
 view.append(gl.domElement)
 const scene=new THREE.Scene()
 const camera=new THREE.OrthographicCamera(-5,5,5,-5,.1,100)
 const tower=new THREE.Group()
 scene.add(tower)
 const stone=new THREE.MeshStandardMaterial({color:0xe5ded0,roughness:.56})
 const frame=new THREE.MeshStandardMaterial({color:0x918467,metalness:.3})
 const glass=new THREE.MeshPhongMaterial({color:0x254347,shininess:65,specular:0xc6d7c8})
 const light=new THREE.MeshBasicMaterial({color:0xffdf98})
 const line=new THREE.LineBasicMaterial({color:0xd2ff98,transparent:true,opacity:.78})
 const ambient=new THREE.HemisphereLight(0xe1f4ff,0xa69373,1.5)
 const sun=new THREE.DirectionalLight(0xffedd1,2.6)
 sun.position.set(-5,8,5)
 const rim=new THREE.DirectionalLight(0xc2e8ff,2.1)
 rim.position.set(3,3,-6)
 scene.add(ambient,sun,rim)
 const groups=[],solids=[],outlines=[]
 const n=13,h=.45
 const shape=new THREE.Shape()
 const coord=a=>{
  const r=1.96+.19*Math.sin(3*a+.4)+.11*Math.cos(2*a)
  return new THREE.Vector2(r*Math.cos(a),r*.72*Math.sin(a))
 }
 const outline=Array.from({length:96},(_,i)=>coord(i*Math.PI/48))
 shape.setFromPoints(outline)
 const slab=new THREE.ExtrudeGeometry(shape,{depth:.085,bevelThickness:.012,bevelSize:.012,bevelSegments:2})
 slab.rotateX(-Math.PI/2)
 const loop=new THREE.BufferGeometry().setFromPoints(outline.map(p=>new THREE.Vector3(p.x,.09,-p.y)))
 const pillar=new THREE.BoxGeometry(.023,h,.023)
 const core=new THREE.CylinderGeometry(.46,.46,h,32)
 const slabMesh=(geo,mat,group,x,y,z)=>{
  const obj=new THREE.Mesh(geo,mat)
  obj.position.set(x,y,z)
  group.add(obj)
  solids.push(obj)
  return obj
 }
 for(let i=0;i<=n;i++){
  const floor=new THREE.Group()
  const scale=.99+.085*Math.cos(i*.48)
  floor.rotation.y=i*.125
  floor.scale.set(scale,1,scale)
  tower.add(floor)
  groups.push(floor)
  slabMesh(slab,stone,floor,0,0,0)
  const border=new THREE.LineLoop(loop,line)
  floor.add(border)
  outlines.push(border)
  if(i===n)continue
  slabMesh(core,frame,floor,0,h/2,0)
  const wall=slabMesh(slab,glass,floor,0,.08,0)
  wall.scale.set(.75,4,.75)
  const edge=[]
  for(let j=0;j<48;j++){
   const p=outline[j*2]
   const x=p.x*.76,z=-p.y*.76
   edge.push(new THREE.Vector3(x,0,z),new THREE.Vector3(x,h,z))
   slabMesh(pillar,frame,floor,x,h/2,z)
   if((j+3*i)%11<3){
    const q=outline[(j*2+2)%96]
    const s=slabMesh(pillar,light,floor,(x+q.x*.76)*.5,.252,(z-q.y*.76)*.5)
    s.scale.set(p.distanceTo(q)*29,.58,1)
    s.rotation.y=Math.atan2(q.y-p.y,q.x-p.x)
   }
  }
  // Combine the repeated mullions and window lights on each floor.
  for(const mat of [frame,light]){
   const parts=floor.children.filter(obj=>obj.geometry===pillar&&obj.material===mat)
   const batch=new THREE.InstancedMesh(pillar,mat,parts.length)
   parts.forEach((obj,index)=>{
    obj.updateMatrix()
    batch.setMatrixAt(index,obj.matrix)
    floor.remove(obj)
    solids.splice(solids.indexOf(obj),1)
   })
   solids.push(batch)
   floor.add(batch)
  }
  const structure=new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(edge),line)
  floor.add(structure)
  outlines.push(structure)
 }
 const base=new THREE.GridHelper(36,72,0x859c92,0x859c92)
 base.material.transparent=true
 base.material.opacity=.13
 scene.add(base)
 scene.fog=new THREE.Fog(0x192121,16,27)
 const slice=document.querySelector('#slice')
 const level=document.querySelector('.floor-control output')
 const cap=new THREE.Mesh(slab,new THREE.MeshStandardMaterial({color:0xbdff63}))
 tower.add(cap)
 let progress=0,yaw=-.62,drag=null
 function render(){
  const ratio=view.clientWidth/Math.max(1,view.clientHeight)
  const size=Math.max(4.2+progress*2.1,3.15/ratio)
  camera.left=-size*ratio;camera.right=size*ratio
  camera.top=size;camera.bottom=-size
  camera.position.set(0,(Number(slice.value)<=n?12:8-progress*5.5),17)
  camera.lookAt(0,0,0)
  camera.updateProjectionMatrix()
  tower.rotation.y=yaw+progress*2.9
  const limit=Number(slice.value)
  groups.forEach((floor,i)=>{
   floor.visible=i<limit
   floor.position.y=(i-n/2)*(h+.31*progress)
  })
  cap.visible=limit<=n
  const selected=groups[limit-1]
  cap.position.copy(selected.position)
  cap.scale.copy(selected.scale)
  cap.rotation.copy(selected.rotation)
  cap.position.y+=.003
  base.position.y=groups[0].position.y-.025
  angle.textContent=String(Math.round((tower.rotation.y*180/Math.PI%360+360)%360)).padStart(3,'0')+'°'
  gl.render(scene,camera)
 }
 function mode(i){
  solids.forEach(obj=>obj.visible=i===0)
  outlines.forEach(obj=>obj.visible=i===1)
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
  render()
 }
 buttons.forEach((btn,i)=>btn.onclick=()=>mode(i))
 slice.oninput=()=>{
  const en=document.documentElement.lang==='en'
  level.textContent=Number(slice.value)>n?(en?'Full tower':'Torre completa'):(en?'Floor ':'Planta ')+slice.value.padStart(2,'0')
  slice.setAttribute('aria-valuetext',level.textContent)
  render()
 }
 slice.oninput()
 mode(0)
 new ResizeObserver(()=>{
  gl.setSize(view.clientWidth,view.clientHeight,false)
  render()
 }).observe(view)
 view.onpointerdown=e=>{drag=e.clientX;view.setPointerCapture(e.pointerId)}
 view.onpointermove=e=>{
  if(drag===null)return
  yaw+=(e.clientX-drag)*.012
  drag=e.clientX
  render()
 }
 view.onlostpointercapture=()=>drag=null
 view.onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault()
   yaw+=e.key==='ArrowLeft'?-.23:.23
   render()
  }
 }
 return value=>{if(value!==progress){progress=value;render()}}
}
