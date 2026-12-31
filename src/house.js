import * as T from 'three'

// Coordinates in the 900 × 504 reference view. The front rails follow the
// roofline of the render. The depth and the rear elevation are conceptual.
const roof = [
 [128,415],[115,362],[118,326],[141,295],[212,294],[271,257],
 [360,253],[419,239],[553,169],[672,130],[767,115],[823,125],
 [861,165],[866,220],[846,268],[800,298],[727,316]
]
const soffit = [
 [148,391],[132,360],[142,328],[160,313],[222,314],[286,271],
 [365,273],[431,253],[558,184],[679,145],[765,129],[817,140],
 [846,176],[853,218],[833,263],[795,289],[723,309]
]
const floor = [[148,391],[184,374],[252,367],[363,354],[443,336],[520,323],[624,320],[727,313],[798,289]]
const under = [[128,415],[184,389],[254,379],[365,366],[447,348],[520,337],[626,335],[726,327],[798,300]]
const terrace = [[144,424],[210,426],[310,423],[450,418],[555,425],[714,435],[739,442]]
const v=(x,y,depth=0)=>new T.Vector3(x-462,280-y,102+Math.sin(x*.009)*29+(x-450)*.19-depth)
const rail=(coords,depth=0,samples=100)=>new T.CatmullRomCurve3(coords.map(([x,y])=>v(x,y,depth))).getPoints(samples)

export function buildHouse(scene) {
 const house=new T.Group()
 scene.add(house)
 const shell=new T.Group(), deck=new T.Group(), glazing=new T.Group(), garden=new T.Group()
 house.add(shell,deck,glazing,garden)
 const trace=new T.Group()
 house.add(trace)
 const white=new T.MeshStandardMaterial({color:0xf2ecdc,side:T.DoubleSide,roughness:.34,metalness:.24})
 const bronze=new T.MeshStandardMaterial({color:0xb78450,side:T.DoubleSide,roughness:.54,metalness:.32})
 const slate=new T.MeshStandardMaterial({color:0x354846,side:T.DoubleSide})
 const glass=new T.MeshPhongMaterial({color:0x517278,shininess:60,side:T.DoubleSide,transparent:true,opacity:.46,depthWrite:false})
 const filament=new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  uniforms:{sweep:{value:-650},alpha:{value:0},strength:{value:0}},
  vertexShader:`
   varying float station;
   void main(){
    station=position.x+position.y*.22;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   uniform float sweep,alpha,strength;
   varying float station;
   void main(){
    float d=abs(station-sweep);
    float halo=1.-smoothstep(0.,150.,d);
    gl_FragColor=vec4(mix(vec3(.85,.95,.87),vec3(.74,1.,.38),halo),
                      max(alpha,strength*halo));
   }`
 })
 const ivory=new T.LineBasicMaterial({color:0xfbf6d7,transparent:true,opacity:.74})
 const graphite=new T.LineBasicMaterial({color:0x373c30,transparent:true,opacity:.68})
 const led=new T.LineBasicMaterial({color:0xc4ff68})
 const mesh=(parent,g,m)=>{
  const o=new T.Mesh(g,m)
  parent.add(o)
  return o
 }
 const stroke=(parent,points,m=ivory)=>{
  const l=new T.Line(new T.BufferGeometry().setFromPoints(points),m)
  parent.add(l)
  return l
 }
 function panel(group,a,b,m){
  const points=[],indices=[]
  for(let j=0;j<a.length;j++){
   points.push(a[j],b[j])
   const k=j*2
   if(j)indices.push(k-2,k-1,k,k,k-1,k+1)
  }
  const g=new T.BufferGeometry().setFromPoints(points)
  g.setIndex(indices)
  g.computeVertexNormals()
  return mesh(group,g,m)
 }
 function band(group,top,underside,depth,mat){
  const front=rail(top), back=rail(top,depth)
  const low=rail(underside), rear=rail(underside,depth)
  panel(group,front,low,mat)
  panel(group,back,rear,mat)
  panel(group,front,back,mat)
  panel(group,low,rear,bronze)
  for(const r of [front,low,back])stroke(group,r)
  for(const r of [front,low])stroke(trace,r,filament)
  for(let j=0;j<=100;j+=4)stroke(group,[front[j],back[j]],graphite)
 }
 band(shell,roof,soffit,256,white)
 band(deck,floor,under,250,white)
 band(garden,terrace,terrace.map(([x,y])=>[x,y+8]),264,slate)
 const sill=rail(floor,20)
 const head=rail(soffit.slice(3,12),20)
 function atX(path,x){
  const idx=path.findIndex(p=>p.x>=x)
  if(idx<0)return path.at(-1).clone()
  if(!idx)return path[0].clone()
  const a=path[idx-1],b=path[idx]
  return a.clone().lerp(b,(x-a.x)/(b.x-a.x))
 }
 function frames(top,base,spacing){
  const points=[],hi=[],lo=[]
  const left=Math.max(top[0].x,base[0].x),right=Math.min(top.at(-1).x,base.at(-1).x)
  for(let x=left;x<=right;x+=spacing){
   const a=atX(top,x),b=atX(base,x)
   points.push(a,b)
   hi.push(a);lo.push(b)
  }
  for(const depth of [0,190]){
   const shift=p=>p.clone().add(new T.Vector3(0,0,-depth))
   panel(glazing,hi.map(shift),lo.map(shift),glass)
   const lines=new T.LineSegments(new T.BufferGeometry().setFromPoints(points.map(shift)),ivory)
   glazing.add(lines)
   if(!depth)trace.add(new T.LineSegments(lines.geometry,filament))
   stroke(glazing,hi.map(shift))
   stroke(glazing,lo.map(shift))
   stroke(glazing,hi.map((p,i)=>shift(p).lerp(shift(lo[i]),.81)),graphite)
  }
  for(let i=0;i<hi.length;i+=4){
   const d=hi[i].y-lo[i].y
   const post=mesh(glazing,new T.BoxGeometry(3,d,4),bronze)
   post.position.copy(hi[i]).lerp(lo[i],.5)
   post.position.z-=6
  }
  for(let i=2;i<hi.length-1;i+=7){
   const far=p=>p.clone().add(new T.Vector3(0,0,-137))
   const inset=p=>p.clone().add(new T.Vector3(0,0,-45))
   panel(glazing,[inset(hi[i]),far(hi[i])],[inset(lo[i]),far(lo[i])],bronze)
  }
 }
 frames(head,sill,18)
 frames(rail(under.slice(2,8),30),rail([[256,423],[450,419],[720,434]],30),34)
 stroke(shell,rail(soffit,8),led)
 stroke(deck,rail(floor,6),led)
 stroke(garden,rail(terrace),led)
 // A rhythmic timber screen around the central service core.
 for(let i=0;i<24;i++){
  const x=405+i*4.6-462
  const foot=atX(sill,x),top=atX(head,x)
  const batten=mesh(glazing,new T.BoxGeometry(1.9,top.y-foot.y,8),bronze)
  batten.position.copy(foot).lerp(top,.5)
  batten.position.z-=20
 }
 for(const x of [199,227,397,674]){
  const p=atX(rail(under),x-462)
  const bottom=atX(rail(terrace),p.x)
  for(const inset of [20,190]){
   const column=mesh(glazing,new T.CylinderGeometry(3.7,3.7,p.y-bottom.y,14),white)
   column.position.copy(p).lerp(bottom,.5)
   column.position.z-=inset
  }
 }
 for(let i=0;i<7;i++){
  const step=mesh(garden,new T.BoxGeometry(102,4,14),white)
  step.position.set(-252,-148-i*4,91+i*12)
 }
 const grid=new T.GridHelper(2600,52,0x8d9c88,0x749589)
 grid.position.y=-192
 grid.material.transparent=true
 grid.material.opacity=.19
 garden.add(grid)
 const sun=new T.DirectionalLight(0xfff1d5,3.7)
 sun.position.set(-4,7,3)
 const rim=new T.DirectionalLight(0xc2fcff,3.1)
 rim.position.set(3,4,-5)
 scene.add(new T.HemisphereLight(0xddf5ff,0x856447,1.6),sun,rim)
 return {house,trace,shell,deck,glazing,garden,filament}
}
