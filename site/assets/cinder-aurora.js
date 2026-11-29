// Hero ambient: slow bands of deep crimson light falling across dark glass. Moves on its own (time), never with scroll.
(function(){
  var el=document.querySelector('#top .backdrop');if(!el)return;
  var c=document.createElement('canvas');c.className='aurora';el.appendChild(c);
  var gl=c.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false});if(!gl)return;
  var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var vs='attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  var fs=['precision highp float;varying vec2 v;uniform float t,a;',
  'float band(vec2 q,float ang,float off,float w){vec2 d=vec2(cos(ang),sin(ang));float x=dot(q,d)-off;return exp(-x*x/w);}',
  'void main(){vec2 q=(v-vec2(.5,.30))*vec2(a,1.);',
  ' float s=t*.035;',
  ' float b1=band(q,2.35+sin(s)*.05,-.05+sin(s*1.3)*.08,.030);',
  ' float b2=band(q,2.35+sin(s*.8+1.)*.05,.22+sin(s*1.1+2.)*.07,.012);',
  ' float b3=band(q,2.35+sin(s*.7+2.)*.05,.42+sin(s*.9+4.)*.06,.006);',
  ' float b4=band(q,.78+sin(s*.6)*.04,-.30+sin(s+1.)*.05,.016);',
  ' float streak=.75+.25*sin(dot(q,vec2(.62,.78))*420.+t*.15);',
  ' float edge=pow(b2,6.)*.55+pow(b3,8.)*.45;',
  ' vec3 red=vec3(.85,.04,.10)*(b1*.9+b2*.65+b3*.5+b4*.45)*streak;',
  ' vec3 hi=vec3(1.,.78,.74)*edge*.35;',
  ' vec2 k=(v-vec2(.5,.62))*vec2(1.6,2.6);float pocket=1.-.85*exp(-dot(k,k));',
  ' vec2 bb=min(v,1.-v);float vig=smoothstep(0.,.25,min(bb.x,bb.y*1.4));',
  ' vec3 col=(red+hi)*pocket*vig;float al=clamp(max(col.r,max(col.g,col.b))*1.4,0.,1.);',
  ' gl_FragColor=vec4(col,al);}'].join('\n');
  function sh(type,src){var s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);return s}
  var pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);gl.useProgram(pr);
  var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  var ut=gl.getUniformLocation(pr,'t'),ua=gl.getUniformLocation(pr,'a'),vis=true,raf=0,t0=performance.now();
  function size(){var r=el.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.5);c.width=Math.round(r.width*d);c.height=Math.round(r.height*d);gl.viewport(0,0,c.width,c.height);gl.uniform1f(ua,r.width/Math.max(1,r.height))}
  function draw(now){raf=0;gl.uniform1f(ut,RM?40:(now-t0)/1000+40);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);if(vis&&!RM)raf=requestAnimationFrame(draw)}
  new ResizeObserver(size).observe(el);new IntersectionObserver(function(e){vis=e[0].isIntersecting;if(vis&&!raf)raf=requestAnimationFrame(draw)}).observe(el);
  size();raf=requestAnimationFrame(draw);
})();
