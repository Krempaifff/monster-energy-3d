// All eight cans share one indexed mesh. Coordinates use +y down, +z toward camera.
function renderer(surface){
 const gl=surface.getContext('webgl2',{alpha:true,antialias:false,powerPreference:'high-performance'})
 if(!gl)return null
 const program=gl.createProgram()
 function shader(type,source){
  const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
  gl.attachShader(program,s)
 }
 shader(gl.VERTEX_SHADER,`#version 300 es
 layout(location=0) in vec3 point;
 layout(location=1) in vec3 normal;
 layout(location=2) in vec3 tex;
 uniform vec4 placement;
 uniform vec4 turn;
 uniform vec2 tilt;
 out vec3 n;
 out vec3 uv;
 mat2 rot(vec2 s){return mat2(s.x,s.y,-s.y,s.x);}
 vec3 orient(vec3 p){
  p.zx=rot(turn.xy)*p.zx;
  p.zy=rot(tilt)*p.zy;
  p.xy=rot(turn.zw)*p.xy;
  return p;
 }
 void main(){
  vec3 v=orient(point);
  float w=1.0-v.z*.036;
  gl_Position=vec4(placement.xy*w+v.xy*placement.zw,-v.z*.24,w);
  n=orient(normal);uv=tex;
 }`)
 shader(gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float;
 in vec3 n;
 in vec3 uv;
 uniform sampler2D labelMap;
 uniform vec3 accent;
 uniform float opacity;
 out vec4 color;
 float lamp(float x,float width){float a=x/width;return 1.0/(1.0+a*a);}
 void main(){
  vec3 N=normalize(n);
  float x=N.x+.14*N.y;
  float edge=1.-max(N.z,0.);
  float stripe=lamp(x+.74,.036)*.68+lamp(x-.83,.062)*.53+lamp(x+.32,.18)*.1;
  vec4 ink=texture(labelMap,uv.xy);
  vec3 base=ink.rgb;
  float light=.43+.62*max(0.,dot(N,vec3(-.22,-.32,.92)));
  vec3 rgb=base*light+vec3(stripe*(.66+.23*N.z)) +accent*edge*edge*.44;
  if(uv.z>.5){
   float steel=.31+.38*N.z+.28*abs(N.y)+stripe+.22*sin(19.*x+N.y*4.);
   rgb=vec3(.93,.97,1.)*steel+accent*edge*.12;
   if(uv.z>1.5)rgb=accent*(.66+.4*N.z)+stripe*.52;
   if(uv.z>2.5)rgb=vec3(.07,.08,.076);
   if(uv.z>3.5)rgb=vec3(.55,.59,.6)+.19*N.z+.12*sin(uv.x*6.+uv.y*3.);
  }
  color=vec4(rgb*opacity,opacity);
 }`)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 const vertices=[],indices=[]
 function lathe(profile,material,cx=0,cz=0,sx=1,sz=1,count=80){
  let first=vertices.length/9
  for(let i=0;i<profile.length;i++){
   let [r,y]=profile[i],prev=profile[max(0,i-1)],next=profile[min(i+1,profile.length-1)]
   let dr=next[0]-prev[0],dy=next[1]-prev[1],len=Math.hypot(dr,dy)||1
   for(let j=0;j<=count;j++){
    let u=j/count,a=(u-.5)*tau,X=sin(a),Z=cos(a)
    vertices.push(cx+r*X*sx,y,cz+r*Z*sz,dy*X/len/sx,-dr/len,dy*Z/len/sz,material?r*X:u,material?r*Z:.5+y/5.06,material)
    if(i&&j){let b=first+i*(count+1)+j,k=b-count-1;indices.push(k-1,k,b,b,k-1+count+1,k-1)}
   }
  }
 }
 lathe([[.844,-2.54],[.848,-2.48],[.867,-2.43],[.956,-2.32],[.99,-2.26],[1,-2.18],[1,2.26],[.995,2.31],[.966,2.39],[.903,2.46],[.87,2.49]],0)
 lathe([[.74,-2.53],[.765,-2.55],[.78,-2.598],[.805,-2.63],[.848,-2.63],[.875,-2.607],[.879,-2.566],[.859,-2.537],[.84,-2.525]],1)
 lathe([[.0,-2.535],[.655,-2.535],[.692,-2.546],[.71,-2.545],[.723,-2.525],[.76,-2.525]],4)
 lathe([[.87,2.47],[.855,2.51],[.84,2.568],[.805,2.59],[.77,2.583],[.73,2.54],[0,2.54]],1)
 lathe([[0,-2.542],[.31,-2.542],[.33,-2.541]],3,0,.34,1,.8,48)
 lathe([[0,-2.551],[.298,-2.551],[.309,-2.541]],4,0,.34,1,.8,48)
 // Rolled pull ring, tongue and rivet
 lathe([[.126,-2.56],[.129,-2.59],[.148,-2.601],[.204,-2.601],[.222,-2.591],[.225,-2.565],[.211,-2.553],[.126,-2.56]],2,0,-.329,1,1.19,48)
 lathe([[0,-2.59],[.17,-2.59],[.193,-2.581],[.193,-2.558],[0,-2.558]],2,0,-.003,1,1.1,48)
 lathe([[0,-2.61],[.062,-2.61],[.075,-2.59]],1,0,0,1,1,32)
 function buffer(target,arr){gl.bindBuffer(target,gl.createBuffer());gl.bufferData(target,arr,gl.STATIC_DRAW)}
 buffer(gl.ARRAY_BUFFER,new Float32Array(vertices));buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices))
 for(let j=0;j<3;j++){gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,3,gl.FLOAT,false,36,j*12)}
 const loc=name=>gl.getUniformLocation(program,name),place=loc('placement'),turn=loc('turn'),tilt=loc('tilt'),accent=loc('accent'),opacity=loc('opacity')
 const textures=maps.map(img=>{
  let t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
  gl.generateMipmap(gl.TEXTURE_2D);return t
 })
 const colors=data.map(d=>new Float32Array(d[1].slice(1).match(/../g).map(v=>parseInt(v,16)/255)))
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL)
 return {
  clear(){gl.viewport(0,0,surface.width,surface.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)},
  draw(i,x,y,r,roll,k,ang,alpha){
   gl.uniform4f(place,2*x/W-1,1-2*y/H,2*r/W,-2*r/H)
   gl.uniform4f(turn,cos(ang),sin(ang),cos(roll),sin(roll))
   gl.uniform2f(tilt,sqrt(1-k*k),k)
   gl.uniform3fv(accent,colors[i]);gl.uniform1f(opacity,alpha)
   gl.bindTexture(gl.TEXTURE_2D,textures[i]);gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)
  }
 }
}
