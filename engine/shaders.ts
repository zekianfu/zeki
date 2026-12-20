/* Moves the points of his picture: head turn, brows, smile, breathing, squash. */
export const VERTEX = `#version 300 es
precision highp float;
in vec2 a; out vec2 p;
uniform vec2 view; uniform vec3 place; uniform vec3 rot; uniform vec4 mood; uniform float head;
float g(vec2 q, vec2 c, vec2 s){ q=(q-c)/s; return exp(-dot(q,q)); }
void main(){
  p = a; vec2 v = a;
  v.y -= mood.x*9.0*(g(a,vec2(643.,525.),vec2(95.,38.))+g(a,vec2(884.,525.),vec2(95.,38.)));       // brows
  float sm = mood.y;                                                                               // smile
  v += sm*vec2(-5.,-9.)*g(a,vec2(688.,757.),vec2(42.,34.)) + sm*vec2(5.,-9.)*g(a,vec2(846.,751.),vec2(42.,34.));
  v.y -= sm*5.0*(g(a,vec2(610.,715.),vec2(70.,45.))+g(a,vec2(915.,715.),vec2(70.,45.)));
  vec2 q = (a-vec2(763.,546.))/vec2(352.,432.);
  float z = 235.*max(0.,1.-dot(q,q));
  z += 42.*g(a,vec2(763.,672.),vec2(62.,56.)) + 26.*smoothstep(400.,250.,a.y)*max(0.,1.-dot(q,q));
  float w = 1.-smoothstep(893.,985.,a.y);
  vec3 c = vec3(v-vec2(763.,905.), z-40.);
  float sy=sin(rot.x), cy=cos(rot.x), sx=sin(rot.y), cx=cos(rot.y), sr=sin(rot.z), cr=cos(rot.z);
  c = vec3(c.x*cy+c.z*sy, c.y, c.z*cy-c.x*sy);
  c = vec3(c.x, c.y*cx+c.z*sx, c.z*cx-c.y*sx);
  c.xy = vec2(c.x*cr-c.y*sr, c.x*sr+c.y*cr);
  float k = 2600./(2600.-c.z);
  vec2 h = c.xy*k/ (2600./2640.) + vec2(763.,905.) + vec2(0.,-head);
  float low = smoothstep(900.,1250.,a.y);
  vec2 b = v + vec2(sy*-14.*low + sr*10.*(1.-low), -mood.z*5.*(1.-low*.7));
  h.y -= mood.z*6.;
  v = mix(b,h,w);
  v.y = 1240. + (v.y-1240.)*mood.w; v.x = 763. + (v.x-763.)/sqrt(mood.w);                          // squash and stretch
  vec2 s = place.xy + (v-vec2(763.,123.))*place.z;
  gl_Position = vec4(s/view*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
}`;

/* Paints him: the eyes move inside the sockets and the lids close over them. */
export const FRAGMENT = `#version 300 es
precision highp float;
in vec2 p; out vec4 o;
uniform sampler2D skin, eyes; uniform vec4 box; uniform vec3 iris[2]; uniform vec4 white[2];
uniform vec2 gaze; uniform vec2 lids; uniform float smile, cut, lod, fade;
vec3 strip(vec2 q, float n){ q=clamp((q-box.xy)/box.zw,vec2(.003),vec2(.997)); return textureLod(eyes,vec2(q.x,(q.y+n)*.25),lod).rgb; }
void main(){
  o = texture(skin,p/1536.);
  if(p.y>cut) discard;
  float gone = 1.-smoothstep(fade-130.,fade,p.y);
  if(all(greaterThan(p,box.xy+1.)) && all(lessThan(p,box.xy+box.zw-1.))){
    int i = p.x<763. ? 0 : 1; vec4 e=white[i]; vec3 I=iris[i]; float b = i==0?lids.x:lids.y;
    float m = strip(p,2.).r; vec2 off = gaze*vec2(17.,13.); vec2 q=p-off;
    off.x -= i==0 ? max(0.,off.x)*.35 : min(0.,off.x)*.35; q=p-off;                                  // never vanish into the nose side
    float d = length(q-I.xy), r = I.z-.8;
    float soft = 1.-smoothstep(r-1.2,r+1.2,d);
    vec3 c = o.rgb*(1.-.22*exp(-max(0.,d-r)/5.)*(1.-soft)*m);
    float lash = smoothstep(0.,16.,p.y-(e.y-e.w*sqrt(max(0.,1.-pow((p.x-e.x)/(e.z+3.),2.)))));
    c = mix(c, strip(q,0.)*mix(.62,1.,lash), soft*m);
    // eyelid
    float t=(p.x-e.x)/(e.z+1.), arc=sqrt(max(0.,1.-t*t));
    float line = e.y + mix(-1.02,.97,b)*e.w*arc, on = smoothstep(.015,.07,b);
    float L = smoothstep(.2,.8,strip(p,3.).r)*on;
    float thick = mix(9.5,7.5,b)*(1.-.45*t*t)*smoothstep(0.,.42,arc);
    vec3 s = strip(p,1.); s *= 1.-.16*exp(-max(0.,line-thick-p.y)/9.); s *= 1.+.06*smoothstep(.1,.9,b)*exp(-pow((p.y-e.y+6.)/16.,2.));
    float above = mix(1.-smoothstep(line-thick-.8,line-thick+.8,p.y), 1.-smoothstep(e.y-2.,e.y+14.,p.y), smoothstep(1.,1.1,abs(t)));
    c = mix(c,s,above*L);
    float bar = (1.-smoothstep(line-.8,line+.8,p.y))*(1.-above)*step(abs(t),1.07);
    c = mix(c,strip(p,1.),step(line,p.y)*smoothstep(.8,.96,b)*L);
    c = mix(c,vec3(.085,.07,.07),bar*L);
    // cheeks push the lower lid up when he smiles
    float lowl = e.y + e.w*arc - smile*13.*arc;
    float u = smoothstep(lowl-1.,lowl+1.,p.y)*smoothstep(.2,.8,strip(p,3.).r)*smoothstep(.02,.12,smile)*step(e.y,p.y)*(1.-smoothstep(.75,.95,b))*smoothstep(.1,.4,arc);
    c = mix(c,strip(p,1.)*(1.-.18*exp(-abs(p.y-lowl)/3.)),u);
    o.rgb = c;
  }
  o *= gone;
}`;
