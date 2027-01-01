// ---- QSO Ready 3D · engine: WebGL2, no libraries. Units are millimetres, y up, the desk top is y=0. ----
const V={add:(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 crs:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len:a=>Math.hypot(a[0],a[1],a[2]),nrm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},mix:(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]};
const MT={I:()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],mul(a,b){const r=new Array(16);for(let c=0;c<4;c++)for(let i=0;i<4;i++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+i]*b[c*4+k];r[c*4+i]=s}return r},
 tr:(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1],ry:a=>{const c=Math.cos(a),s=Math.sin(a);return[c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1]},rx:a=>{const c=Math.cos(a),s=Math.sin(a);return[1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]},rz:a=>{const c=Math.cos(a),s=Math.sin(a);return[c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1]},
 sc:k=>[k,0,0,0,0,k,0,0,0,0,k,0,0,0,0,1],
 // frame whose +z is n and whose +y is close to up
 fr(p,n,up=[0,1,0]){n=V.nrm(n);let x=V.crs(up,n);if(V.len(x)<1e-3)x=V.crs([0,0,1],n);x=V.nrm(x);const y=V.crs(n,x);return[...x,0,...y,0,...n,0,...p,1]},
 pt:(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]],
 dir:(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2],m[1]*p[0]+m[5]*p[1]+m[9]*p[2],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]],
 persp:(f,a,n,r)=>{const t=1/Math.tan(f/2);return[t/a,0,0,0,0,t,0,0,0,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0]},
 ortho:(w,h,n,r)=>[1/w,0,0,0,0,1/h,0,0,0,0,-2/(r-n),0,0,0,-(r+n)/(r-n),1],
 view(e,r,u,b){return[r[0],u[0],b[0],0,r[1],u[1],b[1],0,r[2],u[2],b[2],0,-V.dot(r,e),-V.dot(u,e),-V.dot(b,e),1]}};
const hexC=h=>[1,3,5].map(i=>Math.pow(parseInt(h.substr(i,2),16)/255,2.2));
// material kinds: 0 plain · 1 powder coat (fine bumps, printed ink on faces) · 2 screen · 3 wood · 4 lamp · 5 brushed metal · 6 wall · 7 picture (own texture, lit by itself)
const MATS={body:{c:'#26282c',r:.62,m:0,k:1},face:{c:'#1b1d20',r:.48,m:0,k:1},case:{c:'#9aa0a6',r:.5,m:.25,k:1},dark:{c:'#050607',r:.7,m:0,k:0},key:{c:'#3a3d42',r:.45,m:0,k:1},knob:{c:'#17181b',r:.38,m:0,k:0},rub:{c:'#101114',r:.75,m:0,k:0},
 nickel:{c:'#d5d8dc',r:.24,m:1,k:0},steel:{c:'#a9adb3',r:.36,m:1,k:5},gold:{c:'#e9b04e',r:.25,m:1,k:0},tef:{c:'#eeeae0',r:.55,m:0,k:0},nylon:{c:'#e6dfcf',r:.5,m:0,k:0},red:{c:'#c8141c',r:.35,m:0,k:0},blk:{c:'#141517',r:.35,m:0,k:0},white:{c:'#eceef0',r:.45,m:0,k:0},
 glass:{c:'#05070a',r:.08,m:0,k:0},copper:{c:'#e08a52',r:.3,m:1,k:0},blue:{c:'#2468c8',r:.4,m:0,k:0},yel:{c:'#f0b91c',r:.45,m:0,k:0},green:{c:'#2f8f5b',r:.45,m:0,k:0},alu:{c:'#c3c7cc',r:.34,m:1,k:5},shrink:{c:'#1b1b1e',r:.6,m:0,k:0},print:{c:'#dfe2e6',r:.5,m:0,k:0},lens:{c:'#8d9096',r:.15,m:0,k:0}};
class Mesh{
 constructor(){this.v=[];this.st=[MT.I()];this.M=this.st[0];this.ink=null;this.mat('body')}
 mat(n){const a=typeof n==='string'?MATS[n]:n;this.q=[...hexC(a.c),a.r,a.m,a.k,a.e||0];return this}
 push(m){this.st.push(this.M);this.M=MT.mul(this.M,m);return this}pop(){this.M=this.st.pop();return this}
 at(x,y,z,f){this.push(MT.tr(x,y,z));f();return this.pop()}
 vt(p,n,u,w){const P=MT.pt(this.M,p),N=V.nrm(MT.dir(this.M,n));if(this.ink&&this.q[5]===1){const a=this.ink(P,N);u=a[0];w=a[1]}this.v.push(P[0],P[1],P[2],N[0],N[1],N[2],u||0,w||0,...this.q,0)}
 quad(a,b,c,d,n,uv){const U=uv||[[0,0],[0,0],[0,0],[0,0]];[[a,0],[b,1],[c,2],[a,0],[c,2],[d,3]].forEach(([p,i])=>this.vt(p,Array.isArray(n[0])?n[i]:n,U[i][0],U[i][1]))}
 // rounded box centred on the origin
 box(w,h,d,r=1,s=3){r=Math.min(r,w/2-.01,h/2-.01,d/2-.01);const H=[w/2,h/2,d/2];
  for(let ax=0;ax<3;ax++)for(const sg of[1,-1]){const a=(ax+1)%3,b=(ax+2)%3,L=X=>{const o=[];for(let i=0;i<=s;i++)o.push([-(X-r),-Math.tan((1-i/s)*Math.PI/4)]);for(let i=0;i<=s;i++)o.push([X-r,Math.tan(i/s*Math.PI/4)]);return o},A=L(H[a]),Bb=L(H[b]),
   P=(i,j)=>{const n=[0,0,0];n[ax]=sg;n[a]=A[i][1];n[b]=Bb[j][1];const N=V.nrm(n),p=[0,0,0];p[ax]=sg*(H[ax]-r);p[a]=A[i][0];p[b]=Bb[j][0];return[V.add(p,N,r),N]};
   for(let i=0;i<A.length-1;i++)for(let j=0;j<Bb.length-1;j++){let q=[P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)];if(sg<0)q=[q[0],q[3],q[2],q[1]];this.quad(q[0][0],q[1][0],q[2][0],q[3][0],[q[0][1],q[1][1],q[2][1],q[3][1]])}}return this}
 bx(x,y,z,w,h,d,r,s){return this.at(x,y,z,()=>this.box(w,h,d,r,s))}
 // turned part along +z: profile [[z,r],…]; kn = number of knurls
 lathe(pr,sg=36,kn=0,dp=0){const R=(r,i)=>kn&&r>0?r-dp*(.5+.5*Math.cos(i/sg*Math.PI*2*kn)):r;
  for(let j=0;j<pr.length-1;j++){const[z0,r0,k0]=pr[j],[z1,r1]=pr[j+1],dz=z1-z0,dr=r1-r0,l=Math.hypot(dz,dr);if(l<1e-6)continue;const nz=-dr/l,nr=dz/l;
   for(let i=0;i<sg;i++){const a0=i/sg*Math.PI*2,a1=(i+1)/sg*Math.PI*2,K=k0?1:0,f=(r,i)=>K?R(r,i):r,C=(a,r,z)=>[Math.cos(a)*r,Math.sin(a)*r,z],N=a=>[Math.cos(a)*nr,Math.sin(a)*nr,nz];
    const kt=K&&dp?[Math.sin(i/sg*Math.PI*2*kn)*.7,Math.sin((i+1)/sg*Math.PI*2*kn)*.7]:[0,0],NN=(a,k)=>V.nrm(V.add(N(a),[-Math.sin(a),Math.cos(a),0],k));
    this.quad(C(a0,f(r0,i),z0),C(a1,f(r0,i+1),z0),C(a1,f(r1,i+1),z1),C(a0,f(r1,i),z1),[NN(a0,kt[0]),NN(a1,kt[1]),NN(a1,kt[1]),NN(a0,kt[0])])}}return this}
 rect(w,h,z=0){this.quad([-w/2,-h/2,z],[w/2,-h/2,z],[w/2,h/2,z],[-w/2,h/2,z],[0,0,1],[[0,1],[1,1],[1,0],[0,0]]);return this}
 // rectangular socket opening: rim, dark inside
 hole(w,h,rim='nickel',t=1,d=1.2){this.mat('dark').rect(w,h,.15).mat(rim);this.bx(0,h/2+t/2,d/2,w+2*t,t,d,.3,1).bx(0,-h/2-t/2,d/2,w+2*t,t,d,.3,1).bx(w/2+t/2,0,d/2,t,h,d,.3,1).bx(-w/2-t/2,0,d/2,t,h,d,.3,1);return this}
 up(){const b=gl.createBuffer(),a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(this.v),gl.STATIC_DRAW);attrs();this.n=this.v.length/16;this.v=null;this.a=a;this.b=b;return this}}
function attrs(){[[0,3,0],[1,3,12],[2,2,24],[3,4,32],[4,4,48]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,64,o)})}
const cv3=document.createElement('canvas');cv3.id='gl3';cv3.setAttribute('aria-hidden','true');
const gl=cv3.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
const GLOK=!!gl&&!!gl.getExtension('EXT_color_buffer_float');
const ANI=GLOK&&gl.getExtension('EXT_texture_filter_anisotropic');
const VS=`#version 300 es
layout(location=0) in vec3 a;layout(location=1) in vec3 n;layout(location=2) in vec2 u;layout(location=3) in vec4 c;layout(location=4) in vec4 m;
uniform mat4 uVP,uM,uLV;out vec3 P,N,O;out vec2 T;out vec4 C,K;out vec4 L;
void main(){vec4 p=uM*vec4(a,1.);P=p.xyz;N=mat3(uM)*n;O=a;T=u;C=c;K=m;L=uLV*p;gl_Position=uVP*p;}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2DShadow;in vec3 P,N,O;in vec2 T;in vec4 C,K,L;out vec4 o;
uniform vec3 uE;uniform sampler2D uA,uS,uW;uniform sampler2DShadow uH;uniform float uLed[10],uOn,uBurn,uDay,uGh,uTm;uniform vec3 uTint;
const vec3 KD=normalize(vec3(.42,1.,.62));const vec3 WD=normalize(vec3(-.62,.42,-.66));
float bx(float x,float w,float s){return smoothstep(w+s,w-s,abs(x));}
vec3 env(vec3 d,float r){float s=.04+r*.75;vec3 g=mix(vec3(.085,.060,.042),vec3(.20,.18,.165),smoothstep(-.35-r*.4,.12+r*.4,d.y));g=mix(g,vec3(.34,.325,.31),smoothstep(.1-r*.3,.9,d.y))*mix(.62,1.,uDay);
 vec3 wc=mix(vec3(.55,.75,1.35),vec3(1.7,1.95,2.3),uDay);if(d.z<.15){float q=max(-d.z,.08);g+=wc*1.5*bx(d.x/q+.95,.55,s)*bx(d.y/q-.62,.42,s)/(1.+r*2.2)*smoothstep(.15,-.1,d.z);}
 if(d.y>.0){float q=max(d.y,.08);vec2 e=d.xz/q-vec2(.42,.62);g+=vec3(3.4,2.9,2.3)*bx(e.x,.62,s)*bx(e.y,.17,s)/(1.+r*3.);g+=vec3(1.5,1.35,1.2)*bx(d.x/q+.5,.10,s)*bx(d.z/q-.2,.8,s)/(1.+r*3.);}
 return g;}
float shadow(vec3 n){vec3 q=L.xyz*.5+.5;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.||q.z>1.)return 1.;float s=0.,a=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;
 q.z-=.0009+.0016*(1.-max(dot(n,KD),0.));for(int i=0;i<14;i++){float f=sqrt((float(i)+.5)/14.),t=a+float(i)*2.4;s+=texture(uH,vec3(q.xy+vec2(cos(t),sin(t))*f*.0042,q.z));}return s/14.;}
void main(){vec3 n=normalize(N),v=normalize(uE-P),al=C.rgb;float ro=C.a,me=K.x;int k=int(K.y+.5);vec3 em=vec3(0.);if(dot(n,v)<0.&&k!=6)n=-n;
 if(k==1){vec4 t=texture(uW,(abs(n.y)>.6?O.xz:abs(n.x)>.6?O.zy:O.xy)*.031);vec3 b=vec3(t.g-.5,t.b-.5,t.a-.5);n=normalize(n+b*.16);ro=clamp(ro+(t.g-.5)*.22,.2,1.);al*=.92+.16*t.b;vec4 i=texture(uA,T);al=al*(1.-i.a)+i.rgb;ro=mix(ro,.5,i.a);me*=1.-i.a;}
 else if(k==2){vec3 s=texture(uS,T).rgb;em=s*s*uOn*1.55;al=mix(vec3(.012,.014,.017),vec3(.01),uOn);ro=.09;}
 else if(k==3){vec2 w=P.xz*vec2(.00052,.0042);float pl=floor(P.z/118.);w+=vec2(pl*.37,pl*.13);vec4 t=texture(uW,w),f=texture(uW,P.xz*vec2(.004,.034)+pl*.21);float g=t.r*.62+f.r*.38;
  al=mix(vec3(.060,.028,.015),vec3(.235,.120,.062),smoothstep(.18,.85,g));al*=.86+.28*fract(sin(pl*12.9)*43.7);float e=abs(fract(P.z/118.)-.5)*118.;float fw=fwidth(P.z)+.01;float gap=clamp((e-58.6+fw*.5)/fw,0.,1.)*min(1.,.9/fw);al*=1.-.75*gap;ro=.36+.25*(1.-g)+gap*.4;n=normalize(n+vec3((f.g-.5)*.05,0.,(f.r-.5)*.10));}
 else if(k==4){float l=uLed[int(K.z+.5)];em=C.rgb*l*5.5;al=C.rgb*.22+.02;ro=.16;}
 else if(k==5){vec4 t=texture(uW,O.xy*vec2(.5,.012)+O.z*.01);n=normalize(n+vec3(0.,(t.g-.5)*.10,0.));ro+=(t.b-.5)*.12;}
 else if(k==6){vec4 t=texture(uW,P.xy*.0016+P.z*.0007);al*=.95+.10*t.r;n=normalize(n+vec3(t.g-.5,t.b-.5,0.)*.05);}
 else if(k==7){vec3 s=texture(uS,T).rgb;if(K.z>.5){em=s*s*mix(.55,1.25,uDay);al=vec3(0.);}else al=s*s;}
 al=mix(al,al*.10,uBurn);al=mix(al,uTint,uGh*.5);ro=clamp(ro,.05,1.);
 float nv=max(dot(n,v),.02);vec3 f0=mix(vec3(.04),al,me),df=al*(1.-me);vec3 R=reflect(-v,n);
 vec4 c0=vec4(-1.,-.0275,-.572,.022),c1=vec4(1.,.0425,1.04,-.04),rr=ro*c0+c1;float a4=min(rr.x*rr.x,exp2(-9.28*nv))*rr.x+rr.y;vec2 ab=vec2(-1.04,1.04)*a4+rr.zw;
 vec3 col=df*env(n,1.)*1.05+env(R,ro)*(f0*ab.x+ab.y);
 float nl=max(dot(n,KD),0.);if(nl>0.){float s=shadow(n);vec3 h=normalize(KD+v);float nh=max(dot(n,h),0.),a2=max(ro*ro*ro*ro,.0012),d=nh*nh*(a2-1.)+1.;float D=a2/(3.1416*d*d),kk=(ro+1.)*(ro+1.)/8.,G=1./((nv*(1.-kk)+kk)*(nl*(1.-kk)+kk)*4.);
  vec3 F=f0+(1.-f0)*pow(1.-max(dot(h,v),0.),5.);col+=(df/3.1416*(1.-F)+min(D,40.)*G*F)*nl*s*vec3(3.5,3.02,2.45)*mix(.9,1.12,uDay);}
 float wl=max(dot(n,WD),0.);col+=df*wl*mix(vec3(.10,.16,.34),vec3(.55,.62,.72),uDay);
 if(k==2)col=col*.8+em;else col+=em;
 if(uGh>0.)col+=uTint*uGh*(.10+.5*pow(1.-nv,3.));
 o=vec4(col,1.);}`;
const QV=`#version 300 es
out vec2 u;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);u=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const F_AO=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D uD;uniform vec2 uF,uP;uniform vec2 uN;
float lz(vec2 q){float d=textureLod(uD,q,0.).r*2.-1.;return 2.*uN.x*uN.y/(uN.y+uN.x-d*(uN.y-uN.x));}
vec3 vp(vec2 q){float z=lz(q);return vec3((q*2.-1.)*uF*z,-z);}
void main(){vec3 p=vp(u);if(-p.z>uN.y*.9){o=vec4(1.);return;}vec3 a=vp(u+vec2(uP.x,0.))-p,b=p-vp(u-vec2(uP.x,0.)),c=vp(u+vec2(0.,uP.y))-p,d=p-vp(u-vec2(0.,uP.y));
 vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));float s=0.,g=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;
 for(int i=0;i<16;i++){float f=(float(i)+.5)/16.,t=g+float(i)*2.4,R=70.*f*f+2.;vec2 q=u+vec2(cos(t),sin(t))*R/(-p.z)/uF*.5;vec3 w=vp(q)-p;float l=length(w);s+=max(0.,dot(w/l,n)-.10)*smoothstep(95.,20.,l);}
 o=vec4(pow(clamp(1.-s/16.*2.3,0.,1.),1.25));}`;
const F_DN=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D uA;uniform vec2 uP;uniform float uT;
void main(){vec3 c=vec3(0.);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++)c+=min(texture(uA,u+vec2(x,y)*uP*1.3).rgb,vec3(9.))*(x==0?2.:1.)*(y==0?2.:1.);c/=16.;if(uT>0.){float m=max(c.r,max(c.g,c.b));c*=smoothstep(uT,uT*2.2,m);}o=vec4(c,1.);}`;
const F_OUT=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D uA,uB0,uB1,uB2,uO;uniform vec2 uP;uniform float uG;
void main(){vec3 c=texture(uA,u).rgb;float a=0.;for(int y=0;y<4;y++)for(int x=0;x<4;x++)a+=texture(uO,u+(vec2(x,y)-1.5)*uP).r;c*=mix(1.,a/16.,.85);
 c+=texture(uB0,u).rgb*.10+texture(uB1,u).rgb*.10+texture(uB2,u).rgb*.10;vec2 q=u-.5;c*=1.-dot(q,q)*.55;c*=1.12;
 c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5)-.5)/255.*1.5;o=vec4(c,1.);}`;
const PR={};function prog(n,v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw new Error(n+': '+gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(n+': '+gl.getProgramInfoLog(p));
 const u={},c=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<c;i++){const a=gl.getActiveUniform(p,i).name;u[a.replace('[0]','')]=gl.getUniformLocation(p,a)}PR[n]={p,u}}
function tex(w,h,fi,f,t,lin,data){const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,fi,w,h,0,f,t,data||null);const l=lin?gl.LINEAR:gl.NEAREST;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,l);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,l);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return x}
// a canvas as a texture; cvUp() sends it again after a change
function cvTex(c,o){const x=o||gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
 gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);if(ANI)gl.texParameterf(gl.TEXTURE_2D,ANI.TEXTURE_MAX_ANISOTROPY_EXT,8);return x}
const SHN=2048,RT3={w:0,h:0},LVW=MT.mul(MT.ortho(1500,900,200,4200),(()=>{const b=V.nrm([.42,1,.62]),r=V.nrm(V.crs([0,1,0],b)),u=V.crs(b,r);return MT.view(V.add([100,0,-40],b,2200),r,u,b)})());
let TW=null,T0=null;
function glInit(){prog('main',VS,FS);prog('dep',VS,`#version 300 es
precision mediump float;void main(){}`);prog('ao',QV,F_AO);prog('dn',QV,F_DN);prog('out',QV,F_OUT);
 // tiling noise: r = wood-like streaks at large scale, g b a = fine grain
 const n=256,d=new Uint8Array(n*n*4);let s=9;const rn=()=>(s=s*16807%2147483647)/2147483647,g={};const vn=(x,y,p)=>{const k=p,G=g[p]||(g[p]=Float32Array.from({length:p*p},rn)),xi=Math.floor(x),yi=Math.floor(y),a=x-xi,b=y-yi,u=a*a*(3-2*a),v=b*b*(3-2*b),q=(i,j)=>G[((yi+j)%k)*k+(xi+i)%k];return(q(0,0)*(1-u)+q(1,0)*u)*(1-v)+(q(0,1)*(1-u)+q(1,1)*u)*v};
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const f=q=>vn(x/n*q,y/n*q,q),i=(y*n+x)*4;const w=f(4)*.45+f(8)*.25+f(16)*.15+f(32)*.1+f(64)*.05;d[i]=255*w;d[i+1]=255*(f(128)*.7+rn()*.3);d[i+2]=255*(f(96)*.6+f(32)*.4);d[i+3]=255*(f(112)*.7+rn()*.3)}
 TW=tex(n,n,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,true,d);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);if(ANI)gl.texParameterf(gl.TEXTURE_2D,ANI.TEXTURE_MAX_ANISOTROPY_EXT,8);
 T0=tex(1,1,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,true,new Uint8Array(4));
 RT3.sh=tex(SHN,SHN,gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,true);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);RT3.shf=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,RT3.shf);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,RT3.sh,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)}
function glSize(w,h){if(RT3.w===w&&RT3.h===h)return;for(const k of['col','dep','ao','b0','b1','b2'])if(RT3[k])gl.deleteTexture(RT3[k]);for(const k of['rc','rd'])if(RT3[k])gl.deleteRenderbuffer(RT3[k]);
 RT3.w=w;RT3.h=h;const fb=(n,f)=>{RT3[n]=RT3[n]||gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,RT3[n]);f()},ta=x=>gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,x,0);
 RT3.rc=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,RT3.rc);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,4,gl.RGBA16F,w,h);RT3.rd=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,RT3.rd);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,4,gl.DEPTH_COMPONENT24,w,h);
 fb('ms',()=>{gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,RT3.rc);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,RT3.rd)});
 RT3.col=tex(w,h,gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT,true);RT3.dep=tex(w,h,gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,false);fb('rs',()=>{ta(RT3.col);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,RT3.dep,0)});
 RT3.aw=Math.ceil(w/2);RT3.ah=Math.ceil(h/2);RT3.ao=tex(RT3.aw,RT3.ah,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,true);fb('aof',()=>ta(RT3.ao));
 [4,10,26].forEach((q,i)=>{const x=Math.max(2,Math.ceil(w/q)),y=Math.max(2,Math.ceil(h/q));RT3['b'+i]=tex(x,y,gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT,true);RT3['s'+i]=[x,y];fb('f'+i,()=>ta(RT3['b'+i]))})}
const bind=(u,i,x)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x);if(u)gl.uniform1i(u,i)};
// list: [{m:mesh,M:matrix,atlas,scr,led,on,burn,gh,tint,ns:no shadow}]
function drawList(pr,list,sh){const U=pr.u;for(const d of list){if(sh&&(d.ns||d.gh))continue;gl.uniformMatrix4fv(U.uM,false,d.M);if(!sh){bind(U.uA,0,d.atlas||T0);bind(U.uS,1,d.scr||T0);gl.uniform1fv(U.uLed,d.led||LED0);gl.uniform1f(U.uOn,d.on||0);gl.uniform1f(U.uBurn,d.burn||0);gl.uniform1f(U.uGh,d.gh||0);gl.uniform3fv(U.uTint,d.tint||[1,1,1])}gl.bindVertexArray(d.m.a);gl.drawArrays(gl.TRIANGLES,0,d.m.n)}}
const LED0=new Float32Array(10);
function frame3(C,list,w,h,out,day){glSize(w,h);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
 gl.bindFramebuffer(gl.FRAMEBUFFER,RT3.shf);gl.viewport(0,0,SHN,SHN);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(PR.dep.p);gl.uniformMatrix4fv(PR.dep.u.uVP,false,LVW);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);drawList(PR.dep,list,true);gl.disable(gl.POLYGON_OFFSET_FILL);
 gl.bindFramebuffer(gl.FRAMEBUFFER,RT3.ms);gl.viewport(0,0,w,h);const bg=day?.16:.055;gl.clearColor(bg,bg*.92,bg*.84,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);const P=PR.main,U=P.u;gl.useProgram(P.p);gl.uniformMatrix4fv(U.uVP,false,C.vp);gl.uniformMatrix4fv(U.uLV,false,LVW);gl.uniform3fv(U.uE,C.e);gl.uniform1f(U.uDay,day);bind(U.uW,2,TW);bind(U.uH,3,RT3.sh);drawList(P,list,false);
 gl.bindFramebuffer(gl.READ_FRAMEBUFFER,RT3.ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,RT3.rs);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST);gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(null);
 const pass=(n,f,x,y,s)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.viewport(0,0,x,y);gl.useProgram(PR[n].p);s(PR[n].u);gl.drawArrays(gl.TRIANGLES,0,3)};
 pass('ao',RT3.aof,RT3.aw,RT3.ah,u=>{bind(u.uD,0,RT3.dep);gl.uniform2f(u.uF,C.tx,C.ty);gl.uniform2f(u.uP,1/w,1/h);gl.uniform2f(u.uN,C.n,C.f)});
 let src=RT3.col,sz=[w,h];for(let i=0;i<3;i++){const z=RT3['s'+i];pass('dn',RT3['f'+i],z[0],z[1],u=>{bind(u.uA,0,src);gl.uniform2f(u.uP,1/z[0],1/z[1]);gl.uniform1f(u.uT,i?0:1.25)});src=RT3['b'+i];sz=z}
 pass('out',out||null,w,h,u=>{bind(u.uA,0,RT3.col);bind(u.uB0,1,RT3.b0);bind(u.uB1,2,RT3.b1);bind(u.uB2,3,RT3.b2);bind(u.uO,4,RT3.ao);gl.uniform2f(u.uP,1/RT3.aw,1/RT3.ah)})}
// tube through points: a cable jacket
function tube(out,pts,r,c,ro,sg=10){const n=pts.length;if(n<2)return;let up=[0,1,0],prev=null;for(let i=0;i<n;i++){const t=V.nrm(V.sub(pts[Math.min(n-1,i+1)],pts[Math.max(0,i-1)]));let x=V.crs(up,t);if(V.len(x)<.05)x=V.crs([1,0,.3],t);x=V.nrm(x);const y=V.crs(t,x);up=y;const ring=[];for(let j=0;j<=sg;j++){const a=j/sg*Math.PI*2,N=[x[0]*Math.cos(a)+y[0]*Math.sin(a),x[1]*Math.cos(a)+y[1]*Math.sin(a),x[2]*Math.cos(a)+y[2]*Math.sin(a)];ring.push([V.add(pts[i],N,r),N])}
  if(prev)for(let j=0;j<sg;j++)for(const q of[prev[j],prev[j+1],ring[j+1],prev[j],ring[j+1],ring[j]])out.push(...q[0],...q[1],0,0,c[0],c[1],c[2],ro,0,0,0,0);prev=ring}}
// smooth curve through nodes
function crom(p,k=4){const o=[];for(let i=0;i<p.length-1;i++){const a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(p.length-1,i+2)];for(let j=0;j<k;j++){const t=j/k,t2=t*t,t3=t2*t;o.push([0,1,2].map(q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t2+(3*b[q]-a[q]-3*c[q]+d[q])*t3)))}}o.push(p[p.length-1]);return o}
