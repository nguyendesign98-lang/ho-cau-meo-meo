# Nhạc nền lo-fi phong cách anime, tự soạn bằng tổng hợp âm (bản gốc, không bản quyền)
import numpy as np, wave, sys
SR=44100; BPM=78; B=60/BPM; BAR=4*B; NB=32; N=int(round(NB*BAR*SR))
rng=np.random.default_rng(7)
L=np.zeros(N); R=np.zeros(N); WL=np.zeros(N); WR=np.zeros(N)  # khô và vang
f=lambda m:440*2**((m-69)/12)
def add(sig,t,pan=0.,wet=.3,vol=1.):
    i=int(t*SR)%N; n=len(sig); idx=(np.arange(n)+i)%N
    gl=np.cos((pan+1)*np.pi/4)*vol; gr=np.sin((pan+1)*np.pi/4)*vol
    np.add.at(L,idx,sig*gl*(1-wet*.5)); np.add.at(R,idx,sig*gr*(1-wet*.5))
    np.add.at(WL,idx,sig*gl*wet); np.add.at(WR,idx,sig*gr*wet)
def env(n,a,d):
    t=np.arange(n)/SR; return np.minimum(1,t/a)*np.exp(-t/d)
def ep(m,dur,vel):  # đàn piano điện
    n=int((dur+1.6)*SR); t=np.arange(n)/SR; fr=f(m)*(1+rng.normal(0,.0008))
    s=np.sin(2*np.pi*fr*t+ (1.1*np.exp(-t*7))*np.sin(2*np.pi*fr*t))+.18*np.sin(4*np.pi*fr*t)*np.exp(-t*3)
    e=env(n,.004,.9+ (70-m)*.01); rel=np.clip((dur+.35-t)/.35,0,1); return s*e*np.minimum(1,rel+(t<dur))*vel*(1+.25*np.sin(2*np.pi*4.5*t)*.15)
def pad(ms,dur):
    n=int(dur*SR); t=np.arange(n)/SR; s=np.zeros(n)
    for m in ms:
        for dt in(-.12,.12): s+=np.sin(2*np.pi*f(m+12)*(1+dt/100)*t+rng.uniform(0,6))
    a=np.minimum(1,t/.8)*np.minimum(1,(dur-t)/.8); return s*a*.018
def bass(m,dur):
    n=int((dur+.1)*SR); t=np.arange(n)/SR; s=np.sin(2*np.pi*f(m)*t)+.25*np.sin(4*np.pi*f(m)*t)
    return s*np.minimum(1,t/.01)*np.exp(-t/1.2)*np.clip((dur+.08-t)/.08,0,1)*.32
def bell(m,dur):
    n=int((dur+1.2)*SR); t=np.arange(n)/SR; fr=f(m)
    vib=1+.004*np.sin(2*np.pi*5.2*t)*np.minimum(1,t/.4)
    s=np.sin(2*np.pi*fr*t*vib)+.3*np.sin(2*np.pi*fr*2*t*vib)*np.exp(-t*4)+.12*np.sin(2*np.pi*fr*3.01*t)*np.exp(-t*8)
    return s*np.minimum(1,t/.03)*np.exp(-t/(.7+dur*.6))*.16
def kick():
    n=int(.4*SR); t=np.arange(n)/SR; ph=2*np.pi*np.cumsum(48+70*np.exp(-t*28))/SR
    return np.sin(ph)*np.exp(-t*9)*.55
def noise_hp(n,a):
    x=rng.normal(0,1,n); y=np.copy(x); y[1:]=x[1:]-a*x[:-1]; return y
def snare():
    n=int(.3*SR); t=np.arange(n)/SR; nz=noise_hp(n,.6); s=nz*np.exp(-t*16)*.13+np.sin(2*np.pi*185*t)*np.exp(-t*25)*.12
    sm=np.convolve(s,np.ones(6)/6,'same'); return sm
def hat(op=False):
    n=int(.12*SR); t=np.arange(n)/SR; return noise_hp(n,.97)*np.exp(-t*(30 if op else 70))*.05
# hoà âm: vòng "royal road" IVmaj7–V7–iii7–vi7 rất quen thuộc trong nhạc anime (giọng Rê trưởng)
G7=[55,59,62,66];A7=[57,61,64,67];Fm=[54,57,61,64];Bm=[50,54,57,59+0];Em=[52,55,59,62];D7=[50,54,57,61];Asus=[57,62,64,67]
Bm=[47+12,50+12,54,57] if False else [59,62,66,57]
ROOT={id(G7):43,id(A7):45,id(Fm):42,id(Bm):47,id(Em):40,id(D7):38,id(Asus):45}
secA=[G7,A7,Fm,Bm]; secB=[Em,A7,D7,Bm,G7,Fm,Em,Asus]
prog=secA*2+secB+secA*2+secB   # 32 ô nhịp
PENT=[62,64,66,69,71,74,76,78,81]
for bar,ch in enumerate(prog):
    t0=bar*BAR; sec=bar//8
    # piano điện: hợp âm đầu ô nhịp + nhấn nghịch phách
    for k,m in enumerate(sorted(ch)):
        add(ep(m,B*1.4,.1),t0+k*.018,pan=-.3+k*.2,wet=.35)
        add(ep(m,B*.9,.06),t0+2.5*B+k*.014,pan=-.3+k*.2,wet=.35)
    add(pad(ch,BAR),t0,wet=.6)
    r=ROOT[id(ch)]
    add(bass(r,B*1.6),t0,wet=.05); add(bass(r,B*.45),t0+2.5*B,wet=.05); add(bass(r+7 if bar%2 else r+12,B*.8),t0+3*B,wet=.05,vol=.8)
    # trống lo-fi (nghỉ 4 ô đầu)
    if bar>=4:
        sw=lambda e:(e//2)*B+(e%2)*B*.6
        add(kick(),t0,wet=.03); add(kick(),t0+sw(3),wet=.03,vol=.8)
        if bar%4==3: add(kick(),t0+sw(7),wet=.03,vol=.6)
        add(snare(),t0+B,wet=.25); add(snare(),t0+3*B,wet=.25)
        for e in range(8): add(hat(e==7 and bar%2==1),t0+sw(e),pan=.35,wet=.1,vol=.7 if e%2 else 1)
    # giai điệu chuông nhẹ: ở đoạn B và lượt A thứ hai
    if sec>=1:
        tones=[m for m in PENT if (m%12) in {x%12 for x in ch}] or PENT
        pat=[(0,1.5),(1.5,.5),(2,1),(3,1)] if bar%2==0 else [(0,.5),(.5,.5),(1,2),(3.5,.5)]
        if bar%4==3: pat=[(0,3)]
        for j,(st,du) in enumerate(pat):
            cand=tones if st in(0,2) else PENT
            m=cand[(bar*3+j*2+sec)%len(cand)]
            if sec==2: m=m  # giữ nguyên
            add(bell(m,du*B),t0+st*B,pan=.15,wet=.45,vol=.9 if sec!=1 else .75)
# tiếng đĩa than lách tách
cr=np.zeros(N); pos=rng.integers(0,N,500); cr[pos]=rng.uniform(-.06,.06,500); cr+=np.convolve(rng.normal(0,.004,N),np.ones(30)/30,'same')
L+=cr; R+=cr
# vang (tích chập vòng: đuôi vang nối liền chỗ lặp)
n=int(2.4*SR); t=np.arange(n)/SR
def ir(seed):
    r=np.random.default_rng(seed).normal(0,1,n)*np.exp(-t/0.55); r=np.convolve(r,np.ones(8)/8,'same'); h=np.zeros(N); h[:n]=r; return h/np.sqrt((r**2).sum())*.9
def cconv(x,h): return np.fft.irfft(np.fft.rfft(x)*np.fft.rfft(h),N)
L+=cconv(WL,ir(1)); R+=cconv(WR,ir(2))
# lọc thông thấp kiểu lo-fi (lọc tròn trong miền tần số, vẫn liền mạch khi lặp)
def lp(x,fc):
    X=np.fft.rfft(x); fr=np.fft.rfftfreq(N,1/SR); return np.fft.irfft(X/np.sqrt(1+(fr/fc)**4),N)
L=lp(L,6500); R=lp(R,6500)
pk=max(np.abs(L).max(),np.abs(R).max()); L/=pk/.89; R/=pk/.89
out=np.stack([L,R],1)
with wave.open(sys.argv[1],'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype(np.int16).tobytes())
print('ok',N/SR)
