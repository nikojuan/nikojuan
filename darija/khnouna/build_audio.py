"""Voice cleanup, word timing, original music + SFX, final mix. Outputs audio.wav and timing.json."""
import json, subprocess, difflib, re, numpy as np, soundfile as sf
from scipy import signal
SR=48000; rng=np.random.default_rng(3)
LINES=json.load(open('assets/lines.json'))
# timeline the drawings were animated on; scene.js maps real time onto it
ART={'dur':45.0,'scenes':[0.0,7.5,15.7,24.3,34.0],
     'spans':[[0.55,6.16],[7.75,13.26],[16.0,22.29],[24.6,30.84],[34.4,41.11]]}
LEAD,GAP,TAIL=0.35,0.35,2.6
def load(p):
    a,sr=sf.read(p,dtype='float64')
    if a.ndim>1:a=a.mean(1)
    return signal.resample_poly(a,SR,sr)

def tighten(a,words):
    """Trim the ends and shorten pauses over 0.22 s to 0.12 s; remap word times."""
    hop=SR//100
    rms=np.array([np.sqrt(np.mean(a[i:i+hop]**2)) for i in range(0,len(a),hop)])
    loud=rms>max(rms.max()*0.03,1e-4)
    idx=np.flatnonzero(loud); first,last=max(idx[0]-3,0),min(idx[-1]+8,len(loud))
    keep=np.zeros(len(loud),bool); keep[first:last]=True
    i=first
    while i<last:
        if not loud[i]:
            j=i
            while j<last and not loud[j]: j+=1
            if j-i>22: keep[i+6:j-6]=False
            i=j
        else:i+=1
    out=np.concatenate([a[k*hop:(k+1)*hop] for k in range(len(keep)) if keep[k]])
    kept=np.concatenate([[0],np.cumsum(keep)])
    remap=lambda t: float(kept[min(int(t*100),len(keep))])/100
    return out,[(w,remap(s),remap(e)) for w,s,e in words]

norm=lambda w: re.sub('[^\u0621-\u064a]','',w).replace('أ','ا').replace('إ','ا').replace('ة','ه')
def align(script,asr):
    """Give each script word the time span of the matching recognised characters."""
    ac,at='',[]
    for w,s,e in asr:
        n=norm(w)
        for k,c in enumerate(n): ac+=c; at.append((s+(e-s)*k/len(n),s+(e-s)*(k+1)/len(n)))
    sw=script.split(); sc=''.join(norm(w) for w in sw)
    m=[None]*len(sc)
    for b in difflib.SequenceMatcher(None,sc,ac,autojunk=False).get_matching_blocks():
        for k in range(b.size): m[b.a+k]=at[b.b+k]
    res=[];p=0
    for w in sw:
        n=len(norm(w)); got=[x for x in m[p:p+n] if x]; p+=n
        res.append([w,got[0][0] if got else None,got[-1][1] if got else None])
    for i,r in enumerate(res):
        if r[1] is None:
            r[1]=res[i-1][2] if i else 0.0
            r[2]=next((x[1] for x in res[i+1:] if x[1] is not None),r[1]+0.3)
    return res

# split the single recording into the five sentences at the quietest point near each boundary
rec=load('assets/voz.wav'); asr=json.load(open('assets/voz.words.json'))
allw=align(' '.join(LINES),asr)
counts=np.cumsum([0]+[len(l.split()) for l in LINES])
rms=lambda t: np.sqrt(np.mean(rec[int(t*SR):int((t+0.03)*SR)]**2))
cuts=[0.0]
for k in counts[1:-1]:
    mid=(allw[k-1][2]+allw[k][1])/2
    cuts.append(min(np.arange(mid-0.2,mid+0.2,0.005),key=rms)+0.015)
cuts.append(len(rec)/SR)

parts=[]
for i,line in enumerate(LINES):
    c0,c1=cuts[i],cuts[i+1]
    w=[(x,max(s-c0,0),min(e,c1)-c0) for x,s,e in asr if c0<=(s+e)/2<c1]
    seg=rec[int(c0*SR):int(c1*SR)].copy(); f=int(0.008*SR)
    seg[:f]*=np.linspace(0,1,f); seg[-f:]*=np.linspace(1,0,f)
    a,al=tighten(seg,align(line,w))
    a*=0.11/np.sqrt(np.mean(a[np.abs(a)>0.01]**2))
    parts.append((a,al))

spans=[];SCENES=[0.0];t=LEAD
for i,(a,al) in enumerate(parts):
    spans.append([t,t+len(a)/SR]); t+=len(a)/SR
    if i<4: SCENES.append(t+GAP/2); t+=GAP
DUR=round((t+TAIL)*30)/30
voice=np.zeros(int(SR*DUR)); words=[]
for i,(a,al) in enumerate(parts):
    st=spans[i][0]; s=int(st*SR); voice[s:s+len(a)]+=a
    words.append([[w,round(st+b,3),round(st+e,3)] for w,b,e in al])
    print(i,round(spans[i][0],2),round(spans[i][1],2))
print('dur',DUR)

def anchors(scenes,spans,dur):
    p=[]
    for c,(a,b) in zip(scenes,spans): p+=[c,a,b]
    return p+[dur]
AN=anchors(SCENES,spans,DUR); AA=anchors(ART['scenes'],ART['spans'],ART['dur'])
real=lambda t: float(np.interp(t,AA,AN))   # art seconds -> video seconds

# ---------- synth ----------
def t_(d): return np.arange(int(d*SR))/SR
def env(n,a=0.005,r=0.1):
    e=np.ones(n);na=min(int(a*SR),n);nr=min(int(r*SR),n)
    e[:na]*=np.linspace(0,1,na);e[n-nr:]*=np.linspace(1,0,nr);return e
def bp(x,lo,hi): return signal.sosfilt(signal.butter(2,[lo,hi],'bandpass',fs=SR,output='sos'),x)
def sweep(f0,f1,d):
    f=np.linspace(f0,f1,int(d*SR));return np.sin(2*np.pi*np.cumsum(f)/SR)
def put(buf,x,t,g=1.0):
    s=int((real(t) if buf is globals().get('sfx') else t)*SR);n=min(len(x),len(buf)-s)
    if n>0: buf[s:s+n]+=x[:n]*g

# music: playful plucks + darbuka, D hijaz-ish, 112 bpm (written for this video)
music=np.zeros_like(voice); beat=60/112
def pluck(f,d=0.3):
    n=int(SR/f);buf=rng.uniform(-1,1,n);out=np.empty(int(d*SR))
    for i in range(len(out)):
        out[i]=buf[i%n];buf[i%n]=0.496*(buf[i%n]+buf[(i+1)%n])
    return out*env(len(out),0.002,0.08)
hz=lambda m:440*2**((m-69)/12)
mel=[[62,None,66,67,69,None,67,66],[63,None,66,None,62,63,62,None],[69,70,69,67,66,None,67,69],[66,63,62,None,62,None,None,None]]
cache={}
for bar in range(int(DUR/(4*beat))+1):
    t0=bar*4*beat
    for k,n in enumerate(mel[bar%4]):
        if n:
            if n not in cache: cache[n]=pluck(hz(n))
            put(music,cache[n],t0+k*beat/2,0.5)
    root=[38,39,43,38][bar%4]
    for k in (0,2):
        d=t_(0.35);put(music,np.sin(2*np.pi*hz(root)*d)*np.exp(-d*7),t0+k*beat,0.6)
    for k,kind in enumerate(['D','T',None,'T','D',None,'T','T']):   # maqsum
        if kind=='D': put(music,sweep(160,70,0.18)*np.exp(-t_(0.18)*18),t0+k*beat/2,0.7)
        elif kind: put(music,bp(rng.standard_normal(int(0.07*SR)),1800,6000)*np.exp(-t_(0.07)*60),t0+k*beat/2,0.35)

sfx=np.zeros_like(voice)
def wind(d):
    x=bp(rng.standard_normal(int(d*SR)),250,1100);l=t_(d)[:len(x)]
    return x*(0.6+0.4*np.sin(2*np.pi*1.3*l))*env(len(x),0.25,0.5)
whoosh=lambda: bp(rng.standard_normal(int(0.4*SR)),500,4000)*np.sin(np.pi*np.linspace(0,1,int(0.4*SR)))**2
pop=lambda: sweep(300,900,0.09)*env(int(0.09*SR),0.003,0.05)
drip=lambda: sweep(500,1400,0.12)*env(int(0.12*SR),0.002,0.09)
boing=lambda: np.sin(2*np.pi*np.cumsum(220+90*np.sin(2*np.pi*14*t_(0.5))*np.exp(-t_(0.5)*4))/SR)*env(int(0.5*SR),0.005,0.3)
def honk(d=0.8):
    l=t_(d);f=190+30*np.sin(2*np.pi*7*l)
    x=signal.sawtooth(2*np.pi*np.cumsum(f)/SR)*(1+0.6*bp(rng.standard_normal(len(l)),30,200))
    return bp(x,200,2500)*env(len(l),0.02,0.15)
def clank(): l=t_(0.3);return (np.sin(2*np.pi*820*l)+0.6*np.sin(2*np.pi*1337*l))*np.exp(-l*16)
def ding(): l=t_(0.9);return (np.sin(2*np.pi*1318*l)+0.5*np.sin(2*np.pi*1976*l))*np.exp(-l*5)

put(sfx,wind(3.2),0.0,0.5)
put(sfx,boing(),3.0,0.35)
for t in (5.2,6.2): put(sfx,drip(),t,0.4)
for t in ART['scenes'][1:]: put(sfx,whoosh(),t-0.25,0.45)
put(sfx,wind(2.0),9.6,0.25)
for t in (13.0,14.4): put(sfx,pop(),t,0.3)
for t in (17.0,19.0,21.0): put(sfx,clank(),t,0.18)
put(sfx,boing(),22.9,0.25)
put(sfx,wind(2.5),25.0,0.3)
for t in (29.0,30.1,31.3,32.6): put(sfx,drip(),t,0.4)
put(sfx,honk(),ART['spans'][4][1]+0.25,0.5)
put(sfx,ding(),ART['spans'][4][1]-0.9,0.2)

# duck music under speech, lift it in the gaps
talk=np.zeros_like(voice)
for s,e in spans: talk[int(s*SR):int(e*SR)]=1
talk=signal.sosfiltfilt(signal.butter(1,3,fs=SR,output='sos'),talk)
music*=0.11/np.sqrt(np.mean(music**2))
music*=0.30-0.19*np.clip(talk,0,1)
music*=env(len(music),0.2,1.2)
mix=voice+music+sfx*0.5
sf.write('premix.wav',mix,SR)
subprocess.run(['ffmpeg','-v','error','-y','-i','premix.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=11','-ar',str(SR),'audio.wav'],check=True)
import os; os.remove('premix.wav')
json.dump({'art':ART,'anchors':[AA,AN],'dur':DUR,'scenes':SCENES,'spans':spans,'words':words},open('timing.json','w'),ensure_ascii=False,indent=1)
