// The one basic shape everything is built from.
import * as THREE from 'three';
/** box with bevelled, softly shaded edges */
export const cbox=(sx,sy,sz,b=.008)=>{b=Math.min(b,sx*.3,sy*.3,sz*.3);const H=[sx/2,sy/2,sz/2],P=[],N=[],I=[],id={};
 for(let a=0;a<3;a++)for(const s of[-1,1])for(const u of[-1,1])for(const v of[-1,1]){const p=[0,0,0],n=[0,0,0],b1=(a+1)%3,c1=(a+2)%3;p[a]=s*H[a];p[b1]=u*(H[b1]-b);p[c1]=v*(H[c1]-b);n[a]=s;id[[a,s,u,v]]=P.length/3;P.push(...p);N.push(...n)}
 const V=i=>new THREE.Vector3(P[i*3],P[i*3+1],P[i*3+2]),tri=(a,b,c)=>{const A=V(a),n=V(b).sub(A).cross(V(c).sub(A));if(n.dot(A.add(V(b)).add(V(c)))<0)I.push(a,c,b);else I.push(a,b,c)},quad=(a,b,c,d)=>{tri(a,b,c);tri(a,c,d)};
 for(let a=0;a<3;a++)for(const s of[-1,1])quad(id[[a,s,-1,-1]],id[[a,s,1,-1]],id[[a,s,1,1]],id[[a,s,-1,1]]);
 for(let a=0;a<3;a++){const b1=(a+1)%3;for(const s of[-1,1])for(const t of[-1,1])quad(id[[a,s,t,-1]],id[[a,s,t,1]],id[[b1,t,1,s]],id[[b1,t,-1,s]])}
 for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1])tri(id[[0,x,y,z]],id[[1,y,z,x]],id[[2,z,x,y]]);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setIndex(I);return g};
