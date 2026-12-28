const NOISE = /* glsl */`
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=0.,b=.5; for(int i=0;i<4;i++){ a+=b*noise(p); p=p*2.03+7.1; b*=.5; } return a; }
`
// Uniform bersama: matahari, kabut, denyut, dan waktu.
const ENV = /* glsl */`
uniform vec3 uSunDir; uniform vec3 uSunCol; uniform vec3 uAmb; uniform vec3 uFog; uniform float uFogFar;
uniform float uNight; uniform float uTime; uniform vec4 uPulse; uniform vec3 uPulseCol;
vec3 finish(vec3 col, vec3 w){
  float d=length(w.xz-uPulse.xy);
  float ring=exp(-abs(d-uPulse.z)*.09)*uPulse.w;
  col+=uPulseCol*ring;
  float f=1.-exp(-pow(length(w-cameraPosition)/uFogFar,1.6));
  return mix(col,uFog,clamp(f,0.,1.));
}
`

export const building = {
  vertexShader: /* glsl */`
    attribute vec3 info; varying vec3 vW; varying vec3 vInfo; uniform float uGrow;
    void main(){
      vec4 w=modelMatrix*vec4(position,1.);
      float d=length(w.xz)/900.;
      float g=smoothstep(d*.75, d*.75+.25, uGrow);
      w.y*=g; vW=w.xyz; vInfo=info; vInfo.y*=max(g,.001);
      gl_Position=projectionMatrix*viewMatrix*w;
    }`,
  fragmentShader: /* glsl */`
    ${NOISE}${ENV}
    uniform vec3 uWall; uniform vec3 uRoof; varying vec3 vW; varying vec3 vInfo;
    void main(){
      vec3 n=normalize(cross(dFdx(vW),dFdy(vW)));
      if(dot(n,cameraPosition-vW)<0.) n=-n;
      bool roof=vInfo.x<0.;
      float seed=vInfo.z;
      vec3 base=(roof?uRoof:uWall)*(.7+seed*.6);
      float ao=roof?1.:mix(.5,1.,clamp(vW.y/max(vInfo.y,.01),0.,1.));
      vec3 col=base*(uAmb*ao+uSunCol*max(dot(n,uSunDir),0.));
      if(!roof){
        vec2 g=vec2(vInfo.x/.34, vW.y/.36);
        vec2 fw=fwidth(g); float lod=1.-smoothstep(.35,.9,max(fw.x,fw.y));
        vec2 c=fract(g); vec2 id=floor(g);
        float win=smoothstep(.16,.26,c.x)*smoothstep(.84,.74,c.x)*smoothstep(.22,.32,c.y)*smoothstep(.82,.72,c.y);
        float on=step(.66,hash(id+seed*91.));
        vec3 warm=mix(vec3(1.,.78,.36),vec3(1.,.95,.86),step(.72,hash(id.yx+seed*37.)));
        // Dari jauh jendela melebur jadi pendar rata-rata.
        col+=uNight*warm*mix(.05+.34*seed*seed*seed,win*on*2.1,lod);
      }
      float rim=roof?0.:smoothstep(.16,.0,vInfo.y-vW.y);
      col+=vec3(1.,.76,.42)*rim*(.04+.3*uNight)*step(1.1,vInfo.y);
      // Sebagian atap memantulkan lampu kota di sekitarnya.
      if(roof) col+=uNight*vec3(1.,.62,.26)*(.004+.05*pow(noise(vW.xz*.035),2.)*(.4+seed));
      gl_FragColor=vec4(finish(col,vW),1.);
      #include <colorspace_fragment>
    }`,
}

export const road = {
  vertexShader: /* glsl */`
    attribute vec3 flow; varying vec3 vF; varying vec3 vW;
    void main(){ vF=flow; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: /* glsl */`
    ${NOISE}${ENV}
    uniform vec3 uRoad; varying vec3 vF; varying vec3 vW;
    float cars(float u,float t,float s){ float k=u/9.-t; float id=floor(k); float f=fract(k); return step(.45,hash(vec2(id,s)))*exp(-pow((f-.5)*7.,2.)); }
    void main(){
      float side=sign(vF.y); float lane=abs(vF.y);
      float body=smoothstep(.38,.0,abs(lane-.5));
      float dir=side;
      float c=cars(vF.x*dir, uTime*.55, 3.+side)*body;
      vec3 light=side>0.?vec3(1.,.9,.66):vec3(1.,.24,.2);
      float far=smoothstep(900.,250.,length(vW-cameraPosition));
      vec3 col=uRoad*(uAmb+uSunCol*max(uSunDir.y,0.))+vec3(1.,.5,.13)*uNight*(.14+.95*smoothstep(.66,1.,lane));
      col+=light*c*far*(.3+1.8*uNight);
      gl_FragColor=vec4(finish(col,vW),1.);
      #include <colorspace_fragment>
    }`,
}

// Cahaya lampu jalan yang tumpah ke tanah di kiri kanan jalan utama.
export const halo = {
  vertexShader: road.vertexShader,
  fragmentShader: /* glsl */`
    ${NOISE}${ENV}
    varying vec3 vF; varying vec3 vW;
    void main(){
      float a=pow(max(0.,1.-abs(vF.y)),2.2);
      a*=.72+.28*sin(vF.x*.7);
      float d=length(vW-cameraPosition);
      gl_FragColor=vec4(vec3(1.,.5,.14),a*(.12+.62*uNight)*exp(-pow(d/1100.,2.)));
    }`,
}

// Titik cahaya di sebagian atap.
export const lamp = {
  vertexShader: /* glsl */`
    uniform float uPx; uniform float uGrow; uniform float uNight; uniform float uTime; varying float vA; varying float vS;
    void main(){
      vec4 m=modelViewMatrix*vec4(position,1.);
      vS=fract(position.x*7.31+position.z*3.17);
      float d=-m.z; float raw=uPx*(2.6+3.6*vS)/d;
      gl_PointSize=clamp(raw,2.5,64.);
      vA=smoothstep(.85,1.,uGrow)*uNight*min(1.,raw/3.)*exp(-pow(d/800.,1.4))*(.82+.18*sin(uTime*1.3+vS*40.));
      gl_Position=projectionMatrix*m;
    }`,
  fragmentShader: /* glsl */`
    varying float vA; varying float vS;
    void main(){ float r=length(gl_PointCoord-.5)*2.; float g=pow(max(0.,1.-r),2.)*.34+smoothstep(.26,.0,r)*.9; vec3 c=mix(vec3(1.,.62,.24),vec3(1.,.93,.8),step(.7,vS)); gl_FragColor=vec4(c,g*vA); }`,
}

export const flat = {
  vertexShader: /* glsl */`
    varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: /* glsl */`
    ${NOISE}${ENV}
    uniform vec3 uBase; uniform float uGlow; uniform float uWater; varying vec3 vW;
    void main(){
      vec3 col=uBase*(uAmb+uSunCol*max(uSunDir.y,0.));
      col*=.86+.28*noise(vW.xz*.05);
      if(uWater>.5){ float r=noise(vW.xz*.6+uTime*.25)*noise(vW.zx*.45-uTime*.2); col+=uFog*.35+vec3(.8,.72,.6)*r*(.12+.2*uNight); }
      col+=uBase*uGlow*(.8+.2*sin(uTime*1.5));
      gl_FragColor=vec4(finish(col,vW),1.);
      #include <colorspace_fragment>
    }`,
}

export const terrain = {
  vertexShader: flat.vertexShader,
  fragmentShader: /* glsl */`
    ${NOISE}${ENV}
    uniform vec3 uBase; uniform vec3 uPeak; varying vec3 vW;
    void main(){
      vec3 n=normalize(cross(dFdx(vW),dFdy(vW))); if(n.y<0.) n=-n;
      vec3 base=mix(uBase,uPeak,smoothstep(20.,190.,vW.y));
      vec3 col=base*(uAmb+uSunCol*max(dot(n,uSunDir),0.));
      // Garis kontur ketinggian setiap 100 meter.
      float h=vW.y/10.; float l=abs(fract(h-.5)-.5)/max(fwidth(h),.0001);
      float near=smoothstep(3200.,900.,length(vW-cameraPosition));
      col+=vec3(.62,.5,.32)*(1.-smoothstep(.0,1.4,l))*step(12.,vW.y)*(.05+.13*uNight)*near;
      // Siluet gunung tetap terbaca di balik kabut.
      gl_FragColor=vec4(mix(col,finish(col,vW),mix(1.,.74,smoothstep(24.,120.,vW.y))),1.);
      #include <colorspace_fragment>
    }`,
}

export const sky = {
  vertexShader: /* glsl */`
    varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }`,
  fragmentShader: /* glsl */`
    ${NOISE}
    uniform vec3 uZenith; uniform vec3 uFog; uniform vec3 uSunDir; uniform vec3 uSunCol; uniform float uNight; uniform float uTime; uniform float uCloud; varying vec3 vD;
    void main(){
      vec3 d=normalize(vD); float y=max(d.y,0.);
      vec3 col=mix(uFog,uZenith,pow(smoothstep(0.,.55,y),.6));
      float s=max(dot(d,uSunDir),0.);
      col+=uSunCol*(pow(s,6.)*.16+pow(s,260.)*1.4)*(1.-uCloud*.7)*(1.-uNight*.86);
      vec2 g=d.xz/(d.y+.25)*70.; vec2 id=floor(g); float r=hash(id);
      col+=vec3(1.,.97,.9)*step(.985,r)*smoothstep(.45,.0,length(fract(g)-.5))*uNight*(1.-uCloud*.8)*smoothstep(.05,.3,y)*(.6+.4*sin(uTime*2.+r*60.));
      float c=fbm(d.xz/(d.y+.18)*1.7+uTime*.006);
      c=smoothstep(.62-uCloud*.32,.95,c)*smoothstep(.03,.22,y);
      col=mix(col,mix(uFog*1.18+uSunCol*.1,uFog*.7,uNight*.5),c*(.25+.55*uCloud));
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`,
}

// Hujan dan angin memakai garis yang sama, hanya beda arah dan kecepatan.
export const streak = {
  vertexShader: /* glsl */`
    attribute vec4 seed; uniform vec3 uVel; uniform float uTime; uniform float uLen; uniform vec3 uCenter; uniform vec3 uBox; varying float vA;
    void main(){
      vec3 p=mod(seed.xyz*uBox+uVel*uTime*(.75+seed.w*.5)-uCenter,uBox)-uBox*.5+uCenter;
      vec3 q=p-normalize(uVel)*uLen*position.x*(.6+seed.w*.8);
      vA=1.-position.x;
      gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);
    }`,
  fragmentShader: /* glsl */`
    uniform vec3 uCol; uniform float uOpacity; varying float vA; void main(){ gl_FragColor=vec4(uCol,vA*uOpacity); }`,
}

export const line = {
  vertexShader: road.vertexShader,
  fragmentShader: /* glsl */`
    uniform float uTime; uniform vec3 uCol; uniform float uHead; varying vec3 vF; varying vec3 vW;
    void main(){
      if(vF.x>uHead) discard;
      float core=smoothstep(1.,.2,abs(vF.y));
      float run=smoothstep(.0,.9,fract(vF.x/38.-uTime*.7));
      gl_FragColor=vec4(uCol*(.75+run*.9),core*(.55+.45*run));
    }`,
}

export const beam = {
  vertexShader: /* glsl */`varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: /* glsl */`
    uniform vec3 uCol; uniform float uTime; uniform float uOn; varying vec2 vU;
    void main(){ float a=pow(1.-vU.y,1.5); a*=.55+.45*step(.5,fract(vU.y*7.-uTime*.8)); gl_FragColor=vec4(uCol,a*(.55+.45*uOn)); }`,
}

export const ripple = {
  vertexShader: beam.vertexShader,
  fragmentShader: /* glsl */`
    uniform vec3 uCol; uniform float uTime; uniform float uOn; varying vec2 vU;
    void main(){ float r=length(vU-.5)*2.; float t=fract(uTime*.35);
      float a=smoothstep(.07,.0,abs(r-t))*(1.-t)+smoothstep(.2,.14,r)*.9+smoothstep(.05,.0,abs(r-.32))*.6;
      gl_FragColor=vec4(uCol,a*(.7+.3*uOn)); }`,
}

export const dome = {
  vertexShader: /* glsl */`
    varying vec3 vN; varying vec3 vP; varying vec3 vV; void main(){ vN=normalize(normalMatrix*normal); vP=position; vec4 m=modelViewMatrix*vec4(position,1.); vV=normalize(-m.xyz); gl_Position=projectionMatrix*m; }`,
  fragmentShader: /* glsl */`
    uniform vec3 uCol; uniform float uTime; uniform float uShow; varying vec3 vN; varying vec3 vP; varying vec3 vV;
    void main(){
      float fres=pow(1.-abs(dot(vN,vV)),2.6);
      float lat=abs(fract(vP.y*9.)-.5); float lon=abs(fract(atan(vP.z,vP.x)*7.64)-.5);
      float grid=smoothstep(.46,.5,lat)+smoothstep(.47,.5,lon);
      float sweep=smoothstep(.12,.0,abs(vP.y-fract(uTime*.16)));
      gl_FragColor=vec4(uCol,(fres*.55+grid*.12+sweep*.3)*uShow*smoothstep(0.,.05,vP.y));
    }`,
}
