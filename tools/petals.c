/* Studio light on sculpted surfaces. Pure math: a height map, one big soft key light, a strip light, bounce. No photo, no image model.
   light FORM SEED ROT W H out.ppm  c0 c1 c2 c3 (linear-ish hex)  key fill gloss depth
   FORM: silk | petal | halo | sheet */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
typedef struct{float x,y,z;}V; static int W,H; static float *Z; static unsigned char *Q; static V C[4]; static float seed,rot,DEP; static int vivid;
static float cl(float a,float l,float h){return a<l?l:a>h?h:a;} static float ss(float a,float b,float x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);}
static V mk(float a,float b,float c){V v={a,b,c};return v;} static V mul(V a,float k){return mk(a.x*k,a.y*k,a.z*k);} static V add(V a,V b){return mk(a.x+b.x,a.y+b.y,a.z+b.z);} static V mm(V a,V b){return mk(a.x*b.x,a.y*b.y,a.z*b.z);} static V mix(V a,V b,float t){return add(mul(a,1-t),mul(b,t));}
static float dt(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} static V nm(V a){return mul(a,1/sqrtf(dt(a,a)));}
static float lin(float s){return s<=.04045f?s/12.92f:powf((s+.055f)/1.055f,2.4f);} static V hex(const char*s){unsigned v=strtoul(s+(*s=='#'),0,16);return mk(lin((v>>16)/255.f),lin((v>>8&255)/255.f),lin((v&255)/255.f));}
static float hsh(int i,int j){unsigned n=i*374761393u+j*668265263u+(unsigned)(seed*977)*2246822519u;n=(n^n>>13)*1274126177u;return ((n^n>>16)&0xffffff)/(float)0xffffff;}
static float ns(float x,float y){int i=floorf(x),j=floorf(y);float u=x-i,v=y-j;u=u*u*u*(u*(u*6-15)+10);v=v*v*v*(v*(v*6-15)+10);return (hsh(i,j)*(1-u)+hsh(i+1,j)*u)*(1-v)+(hsh(i,j+1)*(1-u)+hsh(i+1,j+1)*u)*v;}
static const char*F;
/* returns height, sets which part (0..3) the point is on and a 0..1 position across it */
static float field(float x,float y,int*id,float*t){ float c=cosf(rot),s=sinf(rot),u=x*c+y*s,v=-x*s+y*c; *id=0;*t=.5f;
  if(!strcmp(F,"silk")){ float wx=ns(u*1.0f+3,v*.8f+7)-.5f,wy=ns(u*1.1f+19,v*.9f+2)-.5f,w2=ns(u*2.3f+wx*2+31,v*1.7f+wy*2+5)-.5f; float p=u*2.7f+wx*4.6f+w2*.9f+.5f*sinf(v*1.9f+seed),q=v*1.5f+wy*2.6f;
    float a=sinf(p*1.55f+1.1f*sinf(q*1.2f)),r1=1-sqrtf(a*a+.035f),a2=sinf(p*2.9f-q*2.1f+2*w2+1.3f),r2=1-sqrtf(a2*a2+.10f),b=sinf(p*.8f+q*1.3f+1.7f); *t=cl(.5f+.45f*b+wx*.7f,0,1); return DEP*(.150f*r1+.040f*r2*(.4f+.6f*ss(-.4f,.8f,b))+.085f*b); }
  if(!strcmp(F,"petal")){ float h=0; for(int i=0;i<5;i++){ float an=rot+i*(.46f+.1f*seed),R=1.08f-.075f*i,k=1.02f-.05f*i,px=cosf(an)*k*1.05f,py=sinf(an)*k*.92f; float d=R-hypotf(x-px,y-py); if(d>0){ h=DEP*(.060f*(i+1)+.085f*sqrtf(cl(d/R,0,1))); *id=1+i%3; *t=cl(d/.75f,0,1);} else if(i==0)*t=cl(.5f-y,0,1); } return h; }
  if(!strcmp(F,"halo")){ float h=0; static const float R[3]={1.02f,.74f,.47f}; float cx=cosf(rot)*.62f,cy=sinf(rot)*.52f; for(int i=0;i<3;i++){ float d=R[i]*1.06f-hypotf(x-cx*(1+.34f*i),(y-cy*(1+.40f*i))*1.05f); float e=ss(-.004f,.016f,d); h-=DEP*.105f*e; if(d>0){*id=i+1;*t=cl(d/.28f,0,1);} else if(i==0)*t=cl(-d/.6f,0,1);} return h; }
  /* sheet: a few wide paper curves */
  { float h=0; static const float A[4]={.24f,.15f,.27f,.12f},Fq[4]={1.7f,2.5f,1.35f,2.1f}; for(int i=0;i<4;i++){ float d=u-(-.55f+.35f*i)+A[i]*sinf(v*Fq[i]+seed+1.15f*i)+.03f*sinf(v*4.3f+i*2); if(d>0){ h=DEP*(.075f*(i+1)+.055f*sinf(cl(d/.46f,0,1)*3.1416f)); *id=1+i%3;*t=cl(d/.46f,0,1);} } return h; } }
int main(int n,char**a){ F=a[1];seed=atof(a[2]);rot=atof(a[3])*M_PI/180;W=atoi(a[4]);H=atoi(a[5]);for(int i=0;i<4;i++)C[i]=hex(a[7+i]);float key=atof(a[11]),fill=atof(a[12]),gloss=atof(a[13]);DEP=atof(a[14]);vivid=n>15?atoi(a[15]):0;
  float sc=1.f/sqrtf((float)W*H)*1.2f; float zs=sc; Z=malloc(4L*W*H);Q=malloc(W*H);float*T=malloc(4L*W*H);
  #pragma omp parallel for
  for(int j=0;j<H;j++)for(int i=0;i<W;i++){int id;float t;Z[j*W+i]=field((i-W/2.f)*sc,(j-H/2.f)*sc,&id,&t);Q[j*W+i]=id;T[j*W+i]=t;}
  float mx=-9;for(long i=0;i<(long)W*H;i++)if(Z[i]>mx)mx=Z[i];
  V *O=malloc(sizeof(V)*W*H); int NS=28;
  #pragma omp parallel for schedule(dynamic,8)
  for(int j=0;j<H;j++)for(int i=0;i<W;i++){ long k=j*W+i; int l=i?i-1:0,r=i<W-1?i+1:i,u=j?j-1:0,d=j<H-1?j+1:j; if(vivid==2){ float e=.02f; if(fabsf(Z[j*W+l]-Z[k])>e)l=i; if(fabsf(Z[j*W+r]-Z[k])>e)r=i; if(fabsf(Z[u*W+i]-Z[k])>e)u=j; if(fabsf(Z[d*W+i]-Z[k])>e)d=j; }
    float gx=r>l?(Z[j*W+r]-Z[j*W+l])/((r-l)*sc):0,gy=d>u?(Z[d*W+i]-Z[u*W+i])/((d-u)*sc):0; float g=hypotf(gx,gy); if(g>6){gx*=6/g;gy*=6/g;} V N=nm(mk(-gx,-gy,1));
    float jit=fmodf(52.9829189f*fmodf(.06711056f*i+.00583715f*j,1),1); float lit=0,ao=0;
    for(int m=0;m<NS;m++){ float rr=sqrtf((m+.5f)/NS)*.34f,an=2.39996f*m+6.2832f*jit; V L=nm(mk(-.62f+rr*cosf(an),-.78f+rr*sinf(an),.86f)); float nl=dt(N,L); if(nl<=0)continue; float z=Z[k]+.0025f,x=i,y=j; float st=.004f*(1+.8f*jit),vis=1; float len=0; while(z<mx&&len<1.1f){ x+=L.x*st/sc;y+=L.y*st/sc;z+=L.z*st;len+=st;st*=1.085f; int X=x,Y=y; if(X<0||Y<0||X>=W||Y>=H)break; if(Z[Y*W+X]>z){vis=0;break;} } lit+=vis*nl; }
    lit/=NS; for(int m=0;m<14;m++){ float an=2.39996f*m+6.2832f*jit,rd=.012f+.15f*(m+.5f)/14; int X=i+cosf(an)*rd/sc,Y=j+sinf(an)*rd/sc; if(X<0||Y<0||X>=W||Y>=H)continue; float dz=Z[Y*W+X]-Z[k]; ao+=cl(dz/rd,0,1);} ao=1-cl(ao/14*1.25f,0,.85f);
    int id=Q[k]; float t=T[k]; float X=(i-W/2.f)/W,Y=(j-H/2.f)/H; V alb;
    if(!strcmp(F,"silk")) { alb=mix(C[0],C[1],ss(.1f,.9f,t)); alb=mix(alb,C[2],.80f*ss(.05f,.75f,-N.x*.62f-N.y*.78f)); alb=mix(alb,C[3],.7f*ss(.15f,.8f,N.x*.8f+N.y*.35f)); } else if(!strcmp(F,"petal")||!strcmp(F,"sheet")) alb=id?mix(C[id],C[id%3+1],.55f*ss(0,1,t)):C[0]; else if(!strcmp(F,"halo")) alb=mix(C[id],C[id<3?id+1:3],.35f*(1-t)); else alb=id?mix(C[id],C[id%3+1],.25f*(1-t)):C[0];
    float fall=vivid==2?1.10f-.24f*ss(-.1f,1.25f,(X+.5f)*.55f+(Y+.5f)*.75f):1.18f-.62f*ss(-.1f,1.25f,(X+.5f)*.55f+(Y+.5f)*.75f); if(vivid==2){ float g=ss(-.75f,.75f,X+Y); alb=id==0?mix(C[0],C[1],g):id==1?mix(C[1],C[2],ss(0,.85f,t)):id==2?mix(C[2],C[3],ss(0,.85f,t)):mix(C[0],C[1],ss(0,.8f,t)); }
    V sat=mm(alb,alb); V up=id==2?C[1]:C[0]; V glow=vivid==2?mix(alb,up,.55f):vivid?mix(mix(C[0],C[1],.45f),alb,.30f):mk(1,1,1); V deep=mix(alb,mul(sat,1.35f),.55f); /* shade keeps its color, never grey */
    V col=mul(alb,key*lit*fall); col=add(col,mul(deep,fill*ao*(.65f+.35f*N.z)));
    if(!strcmp(F,"petal")){ float e=expf(-t*.75f/.085f),e2=expf(-t*.75f/.006f); col=add(col,mul(mix(alb,glow,vivid==2?1.f:vivid?.75f:.40f),(id?(vivid==2?.20f:.62f):0)*e*(.45f+lit))); col=add(col,mul(glow,(id?(vivid==2?.30f:.45f):0)*e2)); }
    if(!strcmp(F,"sheet")&&id) col=add(col,mul(mix(alb,glow,vivid?.85f:.55f),(vivid?.80f:.50f)*expf(-t*.46f/.018f)*(.3f+lit)));
    if(!strcmp(F,"halo")&&id){ float e=expf(-t*.28f/.075f); col=add(col,mul((vivid?glow:mix(C[id<3?id+1:3],mk(1,1,1),.25f)),.95f*e)); }
    /*R*/V R=mk(2*N.z*N.x,2*N.z*N.y,2*N.z*N.z-1); float box=ss(.30f,.62f,-R.y*.8f-R.x*.45f)*(1-ss(.93f,1.0f,-R.y*.8f-R.x*.45f)); float strip=ss(.55f,.8f,R.x)*ss(-.6f,.1f,-R.y+.2f); if(!strcmp(F,"sheet")||!strcmp(F,"halo"))strip=0; float fr=.05f+.95f*powf(1-cl(N.z,0,1),4);
    float vis=cl(lit*1.6f,0,1)*.8f+.2f; if(!strcmp(F,"silk")){ V Hf=nm(mk(-.40f,-.52f,1.25f)); float q=cl(dt(N,Hf),0,1); box=.9f*powf(q,26)+1.5f*powf(q,130); strip=.6f*powf(cl(dt(N,nm(mk(.62f,.1f,.9f))),0,1),20); } col=add(col,mul(mk(1,1,1),gloss*(box*(.30f+fr)*vis+strip*(.10f+.6f*fr)*ao)));
    O[k]=col; }
  FILE*f=fopen(a[6],"wb");fprintf(f,"P6\n%d %d\n255\n",W,H);unsigned char*o=malloc(3L*W*H);unsigned s=1234567;
  for(long k=0;k<(long)W*H;k++){float c[3]={O[k].x,O[k].y,O[k].z};float L=.2126f*c[0]+.7152f*c[1]+.0722f*c[2];(void)L;for(int q=0;q<3;q++){float x=c[q];x=x<.72f?x:.72f+.28f*(1-expf(-(x-.72f)/.28f));x=x<=.0031308f?12.92f*x:1.055f*powf(x,1/2.4f)-.055f;s=s*1664525u+1013904223u;float n1=(s>>8&0xffff)/65535.f;s=s*1664525u+1013904223u;o[3*k+q]=cl(x*255+((n1+(s>>8&0xffff)/65535.f)-1)*1.6f+.5f,0,255);}}
  fwrite(o,1,3L*W*H,f);fclose(f);}
