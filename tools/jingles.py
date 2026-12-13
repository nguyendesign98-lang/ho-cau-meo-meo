# Hai đoạn nhạc ngắn khi câu được cá (tự soạn): catch = cá thường, victory = cá hiếm trở lên
import numpy as np, wave, sys
SR=44100; rng=np.random.default_rng(3)
f=lambda m:440*2**((m-69)/12)
def buf(sec): return np.zeros((int(sec*SR),2))
def add(o,sig,t,pan=0.,vol=1.):
    i=int(t*SR); n=min(len(sig),len(o)-i)
    o[i:i+n,0]+=sig[:n]*np.cos((pan+1)*np.pi/4)*vol; o[i:i+n,1]+=sig[:n]*np.sin((pan+1)*np.pi/4)*vol
def T(sec): return np.arange(int(sec*SR))/SR
def marimba(m,d=.6):
    t=T(d);fr=f(m); return (np.sin(2*np.pi*fr*t)+.35*np.sin(2*np.pi*fr*4*t)*np.exp(-t*30)+.15*np.sin(2*np.pi*fr*10*t)*np.exp(-t*60))*np.exp(-t*7)*np.minimum(1,t/.002)
def bell(m,d=1.6):
    t=T(d);fr=f(m); return (np.sin(2*np.pi*fr*t)+.5*np.sin(2*np.pi*fr*2.76*t)*np.exp(-t*4)+.25*np.sin(2*np.pi*fr*5.4*t)*np.exp(-t*9))*np.exp(-t*2.6)*np.minimum(1,t/.003)
def pluck(m,d=1.):
    t=T(d);fr=f(m); s=sum(np.sin(2*np.pi*fr*k*t)*np.exp(-t*(3+k*2.5))/k for k in range(1,7)); return s*np.minimum(1,t/.002)
def brass(m,d):
    t=T(d+.25);fr=f(m)*(1+.003*np.sin(2*np.pi*5*t)*np.minimum(1,t/.3))
    s=sum(np.sin(2*np.pi*fr*k*t)/(k**1.25)*(1 if k<3 else np.minimum(1,t/.08)) for k in range(1,9))
    a=np.minimum(1,t/.05)*(.85+.15*np.exp(-t*6)); r=np.clip((d+.25-t)/.25,0,1); return s*a*r*.3
def pad(ms,d):
    t=T(d); s=sum(np.sin(2*np.pi*f(m)*(1+dt)*t) for m in ms for dt in(-.002,.002)); return s*np.minimum(1,t/.15)*np.clip((d-t)/.8,0,1)*.06
def timp(m,d=1.):
    t=T(d); ph=2*np.pi*np.cumsum(f(m)*(1+.3*np.exp(-t*20)))/SR; return np.sin(ph)*np.exp(-t*3.5)*.6+rng.normal(0,1,len(t))*np.exp(-t*40)*.05
def sparkle(o,t0,dur,n,lo=86,hi=100):
    for k in range(n):
        m=lo+(hi-lo)*k/max(1,n-1)+rng.uniform(-.5,.5); add(o,bell(m,.7)*.18,t0+dur*k/n,pan=rng.uniform(-.7,.7))
def pop(o,t0):
    t=T(.25); ph=2*np.pi*np.cumsum(300+900*np.exp(-t*35))/SR; add(o,np.sin(ph)*np.exp(-t*18)*.35,t0)
def finish(o,name,wet=.25):
    n=int(1.8*SR); t=np.arange(n)/SR
    for c,seed in((0,1),(1,2)):
        ir=np.random.default_rng(seed).normal(0,1,n)*np.exp(-t/.45); ir/=np.sqrt((ir**2).sum())
        L=len(o[:,c])+n; F=1<<int(np.ceil(np.log2(L)))
        rv=np.fft.irfft(np.fft.rfft(o[:,c],F)*np.fft.rfft(ir,F),F)[:len(o)]
        o[:,c]=o[:,c]+rv*wet
    fade=np.clip((len(o)/SR-np.arange(len(o))/SR)/.4,0,1); o*=fade[:,None]
    o/=np.abs(o).max()/.9
    with wave.open(name,'wb') as w:
        w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((o*32767).astype(np.int16).tobytes())
D=62 # Rê
# --- cá thường: tiếng "bóc" + chạy nốt marimba đi lên + hợp âm chuông vui
o=buf(2.4); pop(o,0)
for k,m in enumerate([D+12,D+16,D+19,D+24]): add(o,marimba(m),.06+k*.085,pan=-.4+k*.25,vol=.7)
for k,m in enumerate([D+12,D+19,D+24,D+28]): add(o,bell(m)*.5,.42+k*.02,pan=-.3+k*.2)
add(o,pluck(D-12,1.2)*.5,.42); add(o,pluck(D-5,1.2)*.3,.42)
sparkle(o,.5,.5,7,90,102)
finish(o,sys.argv[1]+'/catch.wav',.22)
# --- cá hiếm: kèn đồng IV–V–I, giai điệu đi lên, trống định âm, rắc lấp lánh dài
o=buf(5.2); B=.21
add(o,timp(D-24,1.2),0,vol=.8); pop(o,0)
for k,m in enumerate([D+7,D+9,D+11,D+12,D+14,D+16,D+19,D+24]): add(o,marimba(m,.5)*.5,k*.055,pan=-.6+k*.17)
seq=[(D-5,[D+7,D+11,D+14],D+19,2*B),(D-3,[D+9,D+13,D+16],D+21,2*B),(D-1,[D+11,D+14,D+18],D+23,B),(D-1,[D+11,D+14,D+18],D+25,B)]
t0=.5
for root,ch,mel,d in seq:
    add(o,pluck(root-12,1.)*.55,t0); [add(o,brass(m,d*.92),t0,pan=-.3+i*.3,vol=.55) for i,m in enumerate(ch)]
    add(o,brass(mel,d*.92),t0,vol=.9); add(o,marimba(mel+12,.4)*.25,t0); t0+=d
add(o,timp(D-24,1.6),t0,vol=.9); add(o,timp(D-17,1.),t0-.11,vol=.5)
add(o,pluck(D-24,2.5)*.7,t0)
for i,m in enumerate([D,D+7,D+12,D+16]): add(o,brass(m,1.6),t0,pan=-.4+i*.27,vol=.5)
add(o,brass(D+26,1.6),t0,vol=.95); add(o,pad([D+12,D+19,D+24,D+28],3.2),t0)
for k,m in enumerate([D+24,D+28,D+31,D+36]): add(o,bell(m,2.2)*.4,t0+.05+k*.06,pan=-.4+k*.27)
sparkle(o,t0+.1,1.4,16,88,108)
finish(o,sys.argv[1]+'/victory.wav',.3)
print('ok')
