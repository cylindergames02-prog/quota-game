// Path traces the level's bounced light. Build: g++ -O3 -march=native -ffast-math -pthread tools/bake.cpp -o bake
// Run: bake <dump dir> <assets dir> [lightmap samples] [probe samples]
// Shadowed real-time lamps (rt) are left out of the direct part; everything they bounce is included.
#include <cstdio>
#include <cstdlib>
#include <cmath>
#include <vector>
#include <string>
#include <thread>
#include <atomic>
#include <algorithm>
#include <cstdint>
#include <cstring>
using namespace std;
struct V{float x,y,z;V(float a=0,float b=0,float c=0):x(a),y(b),z(c){}V operator+(V o)const{return{x+o.x,y+o.y,z+o.z};}V operator-(V o)const{return{x-o.x,y-o.y,z-o.z};}V operator*(float k)const{return{x*k,y*k,z*k};}V operator*(V o)const{return{x*o.x,y*o.y,z*o.z};}float&operator[](int i){return(&x)[i];}float operator[](int i)const{return(&x)[i];}};
// with -ffast-math the root of exactly 0 is not a number, and one such sample would spoil a whole probe
static float root(float x){return sqrtf(max(x,1e-12f));}
static float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}static V cross(V a,V b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}static V norm(V a){return a*(1/sqrtf(dot(a,a)));}
struct Tri{V a,e1,e2,n;int m;};struct Mat{V alb,emit;int sky,two;};struct Light{int sun;V p,c;float I;V t;float ang,pen,dist;int rt;V dir;float cc,pc;};
struct Chart{int ua;float u0,u1;int va;float v0,v1;int fa;float f,nrm;int x,y,w,h;};
struct Node{V lo,hi;int l,n;}; // n>0: leaf
vector<Tri>T;vector<Mat>M;vector<Light>L;vector<Chart>C;vector<Node>N;
struct Rng{uint64_t s;Rng(uint64_t k):s(k*0x9E3779B97F4A7C15ull+0x1234567){}float f(){s^=s<<13;s^=s>>7;s^=s<<17;return(s>>40)*(1.f/16777216.f);}};
static void build(int id,int b,int e,vector<V>&ce){V lo(1e9,1e9,1e9),hi(-1e9,-1e9,-1e9),cl=lo,ch=hi;for(int i=b;i<e;i++){V p[3]={T[i].a,T[i].a+T[i].e1,T[i].a+T[i].e2};for(auto&q:p)for(int k=0;k<3;k++){lo[k]=min(lo[k],q[k]);hi[k]=max(hi[k],q[k]);}V c=(p[0]+p[1]+p[2])*(1/3.f);for(int k=0;k<3;k++){cl[k]=min(cl[k],c[k]);ch[k]=max(ch[k],c[k]);}}
 N[id].lo=lo;N[id].hi=hi;int n=e-b;if(n<=4){N[id].l=b;N[id].n=n;return;}
 float best=1e30;int ba=-1,bs=0;const int B=16;for(int a=0;a<3;a++){float w=ch[a]-cl[a];if(w<1e-6)continue;struct Q{V lo{1e9,1e9,1e9},hi{-1e9,-1e9,-1e9};int n=0;}q[B];for(int i=b;i<e;i++){V p[3]={T[i].a,T[i].a+T[i].e1,T[i].a+T[i].e2};float c=(p[0][a]+p[1][a]+p[2][a])/3;int k=min(B-1,int((c-cl[a])/w*B));q[k].n++;for(auto&s:p)for(int d=0;d<3;d++){q[k].lo[d]=min(q[k].lo[d],s[d]);q[k].hi[d]=max(q[k].hi[d],s[d]);}}
  auto ar=[](V l,V h){V d=h-l;return d.x<0?0.f:d.x*d.y+d.y*d.z+d.z*d.x;};float R[B];V l(1e9,1e9,1e9),h(-1e9,-1e9,-1e9);int c=0;for(int k=B-1;k>0;k--){for(int d=0;d<3;d++){l[d]=min(l[d],q[k].lo[d]);h[d]=max(h[d],q[k].hi[d]);}c+=q[k].n;R[k]=ar(l,h)*c;}l=V(1e9,1e9,1e9);h=V(-1e9,-1e9,-1e9);c=0;for(int k=0;k<B-1;k++){for(int d=0;d<3;d++){l[d]=min(l[d],q[k].lo[d]);h[d]=max(h[d],q[k].hi[d]);}c+=q[k].n;float s=ar(l,h)*c+R[k+1];if(c&&c<n&&s<best){best=s;ba=a;bs=k;}}}
 int m;if(ba<0)m=(b+e)/2;else{float w=ch[ba]-cl[ba];m=partition(T.begin()+b,T.begin()+e,[&](const Tri&t){float c=(t.a[ba]*3+t.e1[ba]+t.e2[ba])/3;return min(B-1,int((c-cl[ba])/w*B))<=bs;})-T.begin();if(m==b||m==e)m=(b+e)/2;}
 int l=N.size();N.push_back({});N.push_back({});N[id].l=l;N[id].n=0;build(l,b,m,ce);build(l+1,m,e,ce);}
static bool hitB(const Node&n,V o,V inv,float t,float&tn){float a=(n.lo.x-o.x)*inv.x,b=(n.hi.x-o.x)*inv.x,lo=min(a,b),hi=max(a,b);a=(n.lo.y-o.y)*inv.y;b=(n.hi.y-o.y)*inv.y;lo=max(lo,min(a,b));hi=min(hi,max(a,b));a=(n.lo.z-o.z)*inv.z;b=(n.hi.z-o.z)*inv.z;lo=max(lo,min(a,b));hi=min(hi,max(a,b));tn=lo;return hi>=max(lo,0.f)&&lo<t;}
static V invd(V d){auto f=[](float a){return 1/(fabsf(a)<1e-9f?(a<0?-1e-9f:1e-9f):a);};return{f(d.x),f(d.y),f(d.z)};}
template<bool ANY>static int trace(V o,V d,float&t,bool sun=false){V iv=invd(d);int st[96],sp=0,h=-1;st[sp++]=0;while(sp){const Node&n=N[st[--sp]];float tn;if(!hitB(n,o,iv,t,tn))continue;if(n.n){for(int i=n.l;i<n.l+n.n;i++){const Tri&q=T[i];V p=cross(d,q.e2);float de=dot(q.e1,p);if(fabsf(de)<1e-12f)continue;float k=1/de;V s=o-q.a;float u=dot(s,p)*k;if(u<0||u>1)continue;V r=cross(s,q.e1);float v=dot(d,r)*k;if(v<0||u+v>1)continue;float w=dot(q.e2,r)*k;if(w<=1e-4f||w>=t)continue;if(ANY){if(M[q.m].sky)continue;return i;}t=w;h=i;}}
  else{float a,b;bool ha=hitB(N[n.l],o,iv,t,a),hb=hitB(N[n.l+1],o,iv,t,b);if(ha&&hb){if(a<b){st[sp++]=n.l+1;st[sp++]=n.l;}else{st[sp++]=n.l;st[sp++]=n.l+1;}}else if(ha)st[sp++]=n.l;else if(hb)st[sp++]=n.l+1;}}return h;}
static float sm(float a,float b,float x){x=min(1.f,max(0.f,(x-a)/(b-a)));return x*x*(3-2*x);}
// light arriving at p from light l (irradiance at normal incidence) and the direction towards it
static V arrive(const Light&l,V p,V&w,float&dist,Rng&r){if(l.sun){V j(r.f()-.5f,r.f()-.5f,r.f()-.5f);w=norm(l.dir*-1+j*.02f);dist=1e4;return l.c*l.I;}V q=l.p+V(r.f()-.5f,0,r.f()-.5f)*.3f,d=q-p;dist=sqrtf(dot(d,d));w=d*(1/dist);float a=-dot(w,l.dir);float s=sm(l.cc,l.pc,a);if(s<=0)return{};float k=max(0.f,1-powf(dist/l.dist,4));return l.c*(l.I*s*powf(max(dist,.01f),-1.35f)*k*k);}
static V direct(V p,V n,Rng&r,bool bounce){V E;for(auto&l:L){if(!bounce&&l.rt)continue;if(l.sun&&p.x>0)continue;V w;float d;V e=arrive(l,p,w,d,r);float c=dot(w,n);if(c<=0||e.x+e.y+e.z<=1e-4f)continue;float t=d-.02f;if(trace<true>(p,w,t)<0)E=E+e*c;}return E;}
// one light only, picked by its unshadowed contribution: much cheaper for bounces
static V direct1(V p,V n,Rng&r){float cdf[96],s=0;V es[96],ws[96];float ds[96];int k=L.size();for(int i=0;i<k;i++){auto&l=L[i];float g=0;if(!(l.sun&&p.x>0)){es[i]=arrive(l,p,ws[i],ds[i],r);float c=dot(ws[i],n);if(c>0){es[i]=es[i]*c;g=es[i].x+es[i].y+es[i].z;}}s+=g;cdf[i]=s;}if(s<=1e-5f)return{};float u=r.f()*s;int i=0;while(i<k-1&&cdf[i]<=u)i++;float g=cdf[i]-(i?cdf[i-1]:0);if(g<=0)return{};float t=ds[i]-.02f;if(trace<true>(p,ws[i],t)>=0)return{};return es[i]*(s/g);}
static V cosDir(V n,Rng&r){float a=6.2831853f*r.f(),u=r.f(),q=root(u);V t=fabsf(n.y)<.9f?norm(cross(n,V(0,1,0))):norm(cross(n,V(1,0,0))),b=cross(n,t);return norm(t*(q*cosf(a))+b*(q*sinf(a))+n*root(1-u));}
static const float SKY=1.5f;
static V radiance(V o,V d,Rng&r,int&back){V thr(1,1,1),L0;for(int b=0;b<5;b++){float t=1e9;int h=trace<false>(o,d,t);if(h<0)return L0;const Tri&q=T[h];const Mat&m=M[q.m];if(m.sky){V s=V(.50,.72,1.f)*SKY;return L0+thr*s;}V n=q.n;if(dot(n,d)>0){if(!m.two){if(b==0)back=1;return L0;}n=n*-1;}L0=L0+thr*m.emit;V p=o+d*t+n*.004f;thr=thr*m.alb;V e=direct1(p,n,r);float mx=max(e.x,max(e.y,e.z));if(mx>14)e=e*(14/mx);L0=L0+thr*e*(1/3.14159265f);
  if(b>=2){float k=min(.95f,max(thr.x,max(thr.y,thr.z)));if(r.f()>=k)return L0;thr=thr*(1/k);}o=p;d=cosDir(n,r);}return L0;}
static uint16_t half(float f){uint32_t x;memcpy(&x,&f,4);uint32_t s=(x>>16)&0x8000;int e=int((x>>23)&255)-112;uint32_t m=x&0x7fffff;if(e<=0){if(e<-10)return s;m|=0x800000;return s|(m>>(14-e));}if(e>=31)return s|0x7bff;return s|(e<<10)|(m>>13);}
static uint32_t rgb9e5(V c){float m=max(c.x,max(c.y,c.z));if(!(m>1e-6f))return 0;int e=max(-16,int(floorf(log2f(m))))+16;float d=powf(2,e-24);if(floorf(m/d+.5f)==512){d*=2;e++;}auto q=[&](float v){return uint32_t(min(511.f,max(0.f,floorf(v/d+.5f))));};return q(c.x)|(q(c.y)<<9)|(q(c.z)<<18)|(uint32_t(e)<<27);}
template<class F>static void par(int n,F f){atomic<int>k{0};vector<thread>v;for(unsigned i=0;i<max(1u,thread::hardware_concurrency());i++)v.emplace_back([&]{for(int j;(j=k++)<n;)f(j);});for(auto&t:v)t.join();}
int main(int c,char**a){string d=a[1],out=a[2];int spp=c>3?atoi(a[3]):128,ps=c>4?atoi(a[4]):1500;FILE*f=fopen((d+"/scene.txt").c_str(),"r");int nt,nm,nl,nc,W,H;if(fscanf(f,"%d %d %d %d %d %d",&nt,&nm,&nl,&nc,&W,&H)!=6)return 1;M.resize(nm);for(auto&m:M)if(fscanf(f,"%f %f %f %f %f %f %d %d",&m.alb.x,&m.alb.y,&m.alb.z,&m.emit.x,&m.emit.y,&m.emit.z,&m.sky,&m.two)!=8)return 2;
 L.resize(nl);for(auto&l:L){if(fscanf(f,"%d %f %f %f %f %f %f %f %f %f %f %f %f %f %d",&l.sun,&l.p.x,&l.p.y,&l.p.z,&l.c.x,&l.c.y,&l.c.z,&l.I,&l.t.x,&l.t.y,&l.t.z,&l.ang,&l.pen,&l.dist,&l.rt)!=15)return 3;l.dir=l.sun?norm(l.p):norm(l.t-l.p);l.cc=cosf(l.ang);l.pc=cosf(l.ang*(1-l.pen));}
 C.resize(nc);for(auto&q:C)if(fscanf(f,"%d %f %f %d %f %f %d %f %f %d %d %d %d",&q.ua,&q.u0,&q.u1,&q.va,&q.v0,&q.v1,&q.fa,&q.f,&q.nrm,&q.x,&q.y,&q.w,&q.h)!=13)return 4;fclose(f);
 vector<float>P(nt*9);vector<int>I(nt);f=fopen((d+"/tri.bin").c_str(),"rb");if(fread(P.data(),4,P.size(),f)!=P.size())return 5;fclose(f);f=fopen((d+"/mid.bin").c_str(),"rb");if(fread(I.data(),4,nt,f)!=(size_t)nt)return 6;fclose(f);
 for(int i=0;i<nt;i++){float*p=&P[i*9];V A(p[0],p[1],p[2]),e1=V(p[3],p[4],p[5])-A,e2=V(p[6],p[7],p[8])-A,n=cross(e1,e2);float l=sqrtf(dot(n,n));if(l<1e-10f)continue;T.push_back({A,e1,e2,n*(1/l),I[i]});}
 vector<V>ce;N.reserve(T.size()*2);N.push_back({});build(0,0,T.size(),ce);fprintf(stderr,"%zu triangles, %zu nodes, lightmap %dx%d\n",T.size(),N.size(),W,H);
 // --- lightmap: direct and bounced parts are kept apart so that only the noisy one is blurred
 vector<V>D(W*H),G(W*H);vector<float>ok(W*H,0),nv(W*H,0);
 struct Row{int c,y;};vector<Row>rows;for(int i=0;i<nc;i++)for(int y=0;y<C[i].h;y++)rows.push_back({i,y});
 par(rows.size(),[&](int k){const Chart&q=C[rows[k].c];int y=rows[k].y;Rng r(k+77);for(int x=0;x<q.w;x++){V dd,g;int bk=0;float wt=0;for(int s=0;s<spp;s++){float su=min(1.f,max(0.f,(x-1+r.f())/(q.w-2))),sv=min(1.f,max(0.f,(y-1+r.f())/(q.h-2)));V p,n;p[q.ua]=q.u0+su*(q.u1-q.u0);p[q.va]=q.v0+sv*(q.v1-q.v0);p[q.fa]=q.f+q.nrm*.012f;n[q.fa]=q.nrm;for(int e:{q.ua,q.va}){float lo=e==q.ua?q.u0:q.v0,hi=e==q.ua?q.u1:q.v1;p[e]=min(hi-.004f,max(lo+.004f,p[e]));}
   int b=0;V l=radiance(p,cosDir(n,r),r,b);bk+=b;float m=max(l.x,max(l.y,l.z));if(m>12)l=l*(12/m);g=g+l*3.14159265f;if(s<24&&!b){dd=dd+direct(p,n,r,false);wt++;}}
   int i=(q.y+y)*W+q.x+x;float good=spp-bk;ok[i]=good>spp*.45f;if(good>0)G[i]=g*(1/good);if(wt>0)D[i]=dd*(1/wt);}});
 fprintf(stderr,"lightmap traced\n");
 // pull single bright specks down to what surrounds them
 {auto S=G;auto lum=[](V v){return v.x+v.y+v.z;};for(auto&q:C)for(int y=0;y<q.h;y++)for(int x=0;x<q.w;x++){int i=(q.y+y)*W+q.x+x;if(!ok[i])continue;vector<float>m;for(int v=max(0,y-2);v<=min(q.h-1,y+2);v++)for(int u=max(0,x-2);u<=min(q.w-1,x+2);u++){int j=(q.y+v)*W+q.x+u;if(ok[j]&&j!=i)m.push_back(lum(S[j]));}if(m.size()<4)continue;sort(m.begin(),m.end());float hi=m[m.size()*6/10]*1.15f,lo=m[m.size()*3/10]*.85f,l=lum(S[i]);if(l>hi)G[i]=S[i]*(hi/l);else if(l<lo)G[i]=S[i]*(lo/max(l,1e-5f));}}
 for(auto&q:C){vector<V>s(q.w*q.h);auto blur=[&](int R,float sg,float ed){par(q.h,[&](int y){for(int x=0;x<q.w;x++){int i=(q.y+y)*W+q.x+x;if(!ok[i])continue;V a;float w=0,c0=G[i].x+G[i].y+G[i].z+.05f;for(int v=max(0,y-R);v<=min(q.h-1,y+R);v++)for(int u=max(0,x-R);u<=min(q.w-1,x+R);u++){int j=(q.y+v)*W+q.x+u;if(!ok[j])continue;float c1=G[j].x+G[j].y+G[j].z+.05f,t=log2f(c1/c0)/ed;float k=expf(-((u-x)*(u-x)+(v-y)*(v-y))/(2*sg*sg)-t*t);a=a+G[j]*k;w+=k;}s[y*q.w+x]=a*(1/w);}});for(int y=0;y<q.h;y++)for(int x=0;x<q.w;x++){int i=(q.y+y)*W+q.x+x;if(ok[i])G[i]=s[y*q.w+x];}};blur(2,1.2f,1.2f);blur(4,2.2f,.6f);blur(5,2.6f,.35f);
  // spread good values under things that cover the surface
  vector<V>F(q.w*q.h);vector<char>o(q.w*q.h);for(int y=0;y<q.h;y++)for(int x=0;x<q.w;x++){int i=(q.y+y)*W+q.x+x;F[y*q.w+x]=G[i]+D[i];o[y*q.w+x]=ok[i]>0;}for(int it=0;it<60;it++){auto F2=F;auto o2=o;bool ch=false;for(int y=0;y<q.h;y++)for(int x=0;x<q.w;x++)if(!o[y*q.w+x]){V s;float n=0;for(int v=-1;v<=1;v++)for(int u=-1;u<=1;u++){int X=x+u,Y=y+v;if(X<0||Y<0||X>=q.w||Y>=q.h||!o[Y*q.w+X])continue;s=s+F[Y*q.w+X];n++;}if(n){F2[y*q.w+x]=s*(1/n);o2[y*q.w+x]=1;ch=true;}}F=F2;o=o2;if(!ch)break;}
  for(int y=0;y<q.h;y++)for(int x=0;x<q.w;x++)G[(q.y+y)*W+q.x+x]=F[y*q.w+x];}
 // --- probes: one grid for the hall, a finer one for the sluice room
 struct Pb{V c0,c[3];float ok=0;};struct Grid{V mn;float cell;int nx,ny,nz;V lo,hi;};vector<Grid>gr={{V(-66,-1,-22),1.f,67,13,45,V(-65.9f,.08f,-21.9f),V(-.3f,10.9f,21.9f)},{V(0,-5,-9),.5f,31,41,37,V(.28f,-5,-8.93f),V(14.93f,15.0f,8.93f)}};
 vector<uint16_t>vol;vector<long>offs;V avg;float an=0;
 for(auto&g:gr){int nx=g.nx,ny=g.ny,nz=g.nz;vector<Pb>pb(nx*ny*nz);
 par(ny*nz,[&](int k){int y=k%ny,z=k/ny;Rng r(k+900001);for(int x=0;x<nx;x++){Pb&q=pb[(z*ny+y)*nx+x];V p=g.mn+V(x,y,z)*g.cell;for(int a=0;a<3;a++)p[a]=min(g.hi[a],max(g.lo[a],p[a]));if(g.cell<.9f&&y==10)p.y=.06f;int bk=0;float m0=1.f/ps;for(int s=0;s<ps;s++){float u=1-2*(s+r.f())/ps,ph=6.2831853f*(s*.6180339887f+r.f()*.02f),t=root(1-u*u);V w(t*cosf(ph),u,t*sinf(ph));int b=0;V l=radiance(p,w,r,b);bk+=b;float m=max(l.x,max(l.y,l.z));if(m>12)l=l*(12/m);q.c0=q.c0+l*(3.14159265f*m0);for(int j=0;j<3;j++)q.c[j]=q.c[j]+l*(6.2831853f*m0*w[j]);}
   for(int s=0;s<16;s++)for(auto&l:L){if(l.rt)continue;V w;float dd;V e=arrive(l,p,w,dd,r);if(e.x+e.y+e.z<=1e-4f)continue;float t=dd-.02f;if(trace<true>(p,w,t)>=0)continue;q.c0=q.c0+e*(.25f/16);for(int j=0;j<3;j++)q.c[j]=q.c[j]+e*(.5f/16*w[j]);}
   q.ok=bk<ps*.25f;}});
 fprintf(stderr,"probes traced\n");for(auto&q:pb)if(q.ok&&g.cell<.9f){avg=avg+q.c0;an++;}
 for(int it=0;it<14;it++){auto p2=pb;for(int z=0;z<nz;z++)for(int y=0;y<ny;y++)for(int x=0;x<nx;x++){Pb&q=pb[(z*ny+y)*nx+x];if(q.ok)continue;Pb s;float n=0;for(int c1=-1;c1<=1;c1++)for(int b=-1;b<=1;b++)for(int a1=-1;a1<=1;a1++){int X=x+a1,Y=y+b,Z=z+c1;if(X<0||Y<0||Z<0||X>=nx||Y>=ny||Z>=nz)continue;Pb&o=pb[(Z*ny+Y)*nx+X];if(!o.ok)continue;float k=1.f/(a1*a1+b*b+c1*c1);s.c0=s.c0+o.c0*k;for(int j=0;j<3;j++)s.c[j]=s.c[j]+o.c[j]*k;n+=k;}if(n>0){Pb&o=p2[(z*ny+y)*nx+x];o.c0=s.c0*(1/n);for(int j=0;j<3;j++)o.c[j]=s.c[j]*(1/n);o.ok=1;}}pb=p2;}
 offs.push_back(vol.size()*2);size_t v0=vol.size();vol.resize(v0+nx*ny*nz*12);for(int ch=0;ch<3;ch++)for(int z=0;z<nz;z++)for(int y=0;y<ny;y++)for(int x=0;x<nx;x++){Pb&q=pb[(z*ny+y)*nx+x];uint16_t*o=&vol[v0+(((ch*nz+z)*ny+y)*nx+x)*4];for(int j=0;j<3;j++)o[j]=half(q.c[j][ch]*.9f);o[3]=half(q.c0[ch]);}}
 vector<uint32_t>lm(W*H);for(int i=0;i<W*H;i++)lm[i]=rgb9e5(G[i]);f=fopen((out+"/bake.bin").c_str(),"wb");fwrite(vol.data(),2,vol.size(),f);long off=ftell(f);while(off%4){fputc(0,f);off++;}fwrite(lm.data(),4,lm.size(),f);fclose(f);
 avg=avg*(1/an);float er=avg.x*.3f+avg.y*.5f+avg.z*.2f;f=fopen((out+"/bake.json").c_str(),"w");fprintf(f,"{\"vol\":[");for(size_t i=0;i<gr.size();i++)fprintf(f,"%s{\"off\":%ld,\"n\":[%d,%d,%d],\"min\":[%g,%g,%g],\"cell\":%g}",i?",":"",offs[i],gr[i].nx,gr[i].ny,gr[i].nz,gr[i].mn.x,gr[i].mn.y,gr[i].mn.z,gr[i].cell);fprintf(f,"],\"lm\":{\"off\":%ld,\"w\":%d,\"h\":%d},\"eref\":%.4f}\n",off,W,H,er);fclose(f);fprintf(stderr,"done, mean irradiance %.3f %.3f %.3f\n",avg.x,avg.y,avg.z);}
