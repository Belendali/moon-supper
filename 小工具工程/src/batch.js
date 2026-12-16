// Consolidate rigid pieces without losing local coordinates for the matte glaze.
const mergedMaterial=new T.ShaderMaterial({
 side:T.DoubleSide,
 uniforms:coat('#fff').uniforms,
 vertexShader:'attribute vec3 sourcePos; attribute vec4 ink; varying vec3 pigment; flat out float surfaceId;'+vtx.replace('vP=position;', 'pigment=ink.rgb;surfaceId=ink.a;vP=sourcePos;'),
 fragmentShader:'varying vec3 pigment; flat in float surfaceId;'+surface.replace('vec3 base=hue;','vec3 base=pigment;').replace('vec3 n=normalize(vN);','float k=surfaceId;vec3 n=normalize(vN);').replace(/kind==/g,'k==')
});
function batch(parent){
 const pieces=[];
 parent.updateWorldMatrix(true,true);
 const inverse=parent.matrixWorld.clone().invert();
 function get(obj){
  if(obj.isCamera||obj.userData.moving)return;
  const u=obj.material && obj.material.uniforms;
  if(obj.isMesh&&u&&u.kind&&![4,5,7].includes(u.kind.value))pieces.push(obj);
  obj.children.forEach(get);
 }
 get(parent);
 let nr=0,count=0;
 for(const piece of pieces){
  const geom=piece.geometry;
  nr+=geom.attributes.position.count;
  count+=geom.index?geom.index.count:geom.attributes.position.count;
 }
 const positions=new Float32Array(nr*3),rest=new Float32Array(nr*3),normals=new Float32Array(nr*3),uv=new Float32Array(nr*2);
 const ink=new Float32Array(nr*4),indices=nr>65535?new Uint32Array(count):new Uint16Array(count);
 const vec=V(),normalMatrix=new T.Matrix3(),mat=new T.Matrix4();
 let pt=0,idx=0;
 for(const piece of pieces){
  const geom=piece.geometry,a=geom.attributes,tint=piece.material.uniforms.hue.value;
  mat.multiplyMatrices(inverse,piece.matrixWorld);
  normalMatrix.getNormalMatrix(mat);
  const n=a.position.count;
  rest.set(a.position.array,pt*3);if(a.uv)uv.set(a.uv.array,pt*2);
  for(let j=0;j<n;j++){
   vec.fromBufferAttribute(a.position,j).applyMatrix4(mat).toArray(positions,(pt+j)*3);
   vec.fromBufferAttribute(a.normal,j).applyNormalMatrix(normalMatrix).toArray(normals,(pt+j)*3);
   const s=(pt+j)*4;ink[s]=tint.r;ink[s+1]=tint.g;ink[s+2]=tint.b;ink[s+3]=piece.material.uniforms.kind.value;
  }
  const ix=geom.index,len=ix?ix.count:n;
  for(let j=0;j<len;j++)indices[idx+j]=pt+(ix?ix.array[j]:j);
  piece.removeFromParent();pt+=n;idx+=len;
 }
 const g=new T.BufferGeometry();
 for(const [key,attr,k] of [['position',positions,3],['normal',normals,3],['sourcePos',rest,3],['uv',uv,2],['ink',ink,4]])g.setAttribute(key,new T.BufferAttribute(attr,k));
 g.setIndex(new T.BufferAttribute(indices,1));
 const result=mesh(parent,g,mergedMaterial);
 return result;
}
for(const {stem,tip} of incenseModels){
 batch(stem);batch(tip);
 stem.userData.moving=tip.userData.moving=true;
 stem.visible=tip.visible=false;
}
batch(wBowl);batch(card);
wBowl.userData.moving=card.userData.moving=true;
batch(scene);
