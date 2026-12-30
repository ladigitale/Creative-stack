# Fabrique src/addons/audio/modular/played/*.ts et la table de played.ts à partir de bibliothèques libres clonées dans S
# (voir les sources et licences en tête de played.ts). Besoin de git, ffmpeg, numpy, soundfile. Usage : python3 scripts/bake-played.py
import subprocess,numpy as np,json,os,sys,re,io,soundfile as sf
S=os.environ.get('SONS','sons')+'/';SR=32000
def blob(repo,path):
    f='/tmp/sons/'+repo+'/'+path.replace('/','_').replace(' ','_')
    if not os.path.exists(f) or os.path.getsize(f)<1000:
        os.makedirs(os.path.dirname(f),exist_ok=True)
        d=subprocess.run(['git','-C',S+repo,'show','HEAD:'+path],capture_output=True).stdout
        if len(d)<1000: raise Exception('absent '+path+' '+str(d[:80]))
        open(f,'wb').write(d)
    x=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(x,np.float32).copy()
def trim(x,dur,pre=.002,fade=.25):
    e=np.abs(x);p=e.max();i=int(np.argmax(e>p*.06));i=max(0,i-int(pre*SR));x=x[i:i+int(dur*SR)].copy()
    n=min(len(x),int(dur*fade*SR));x[-n:]*=np.linspace(1,0,n)**1.6;x[:32]*=np.linspace(0,1,32);return x
def mixed(parts):
    n=max(len(a) for a,_ in parts);y=np.zeros(n,np.float32)
    for a,g in parts:y[:len(a)]+=a*g
    return y
def pitch1(x,guess):
    return pitch(x,guess,(0,))
def pitch(x,guess,octs=(-24,-12,0,12,24)):
    # fréquence autour du nom de la note, à l'octave près
    seg=x[int(.12*SR):int(.12*SR)+SR];seg=seg*np.hanning(len(seg));n=1<<18
    X=np.abs(np.fft.rfft(seg,n));f=np.fft.rfftfreq(n,1/SR);best=None
    for oc in octs:
        f0=440*2**((guess+oc-69)/12)
        for c in np.arange(-60,61,2):
            g=f0*2**(c/1200);s=0
            for h in range(1,9):
                k=int(round(g*h*n/SR))
                if k<len(X)-2:s+=np.log(1e-6+X[k-1:k+2].max())-.0*h
            # pénalise les partiels manquants entre deux
            odd=sum(np.log(1e-6+X[int(round(g*(h+.5)*n/SR))-1:][:3].max()) for h in range(1,8) if int(round(g*(h+.5)*n/SR))<len(X)-2)
            v=s/8-odd/7
            if best is None or v>best[0]:best=(v,guess+oc+c/100)
    return best[1]
N={'c':0,'db':1,'d':2,'eb':3,'e':4,'f':5,'gb':6,'g':7,'ab':8,'a':9,'bb':10,'b':11,'c#':1,'d#':3,'f#':6,'g#':8,'a#':10}
def midi(s):m=re.match(r'([A-Ga-g][b#]?)(-?\d)',s);return N[m[1].lower()]+12*(int(m[2])+1)
R='karoryfer.big-rusty-drums';W='karoryfer.swirly-drums';out={}
def drum(name,takes,dur,peak=.9):
    z=[]
    for path,vel in takes:
        ps=path if isinstance(path,list) else [path]
        x=mixed([(blob(*p[:2]),p[2]) for p in ps]);z.append((trim(x,dur),60,vel))
    top=max(np.abs(x).max() for x,_,_ in z)
    # les coups faibles restent plus faibles : la force vient de la prise, pas seulement du volume
    out[name]=[(x*peak/top if v==1 else x*peak/np.abs(x).max()*(.5+.5*v),r,v) for x,r,v in z]
def K(v,r):return [(R,f'Samples/kick_24/kick/kick/k_vl{v}_rr{r}.flac',1),(R,f'Samples/kick_24/kick/oh/k_vl{v}_rr{r}.flac',.5)]
def SN(d,n,v,r,oh=.55):return [(R,f'Samples/snare_14/{d}/top/{n}_vl{v}_rr{r}.flac',1),(R,f'Samples/snare_14/{d}/btm/{n}_vl{v}_rr{r}.flac',.45),(R,f'Samples/snare_14/{d}/oh/{n}_vl{v}_rr{r}.flac',oh)]
def H(d,n,v,r):return [(R,f'Samples/hihat_14/{d}/cl/{n}_vl{v}_rr{r}.flac',1),(R,f'Samples/hihat_14/{d}/oh/{n}_vl{v}_rr{r}.flac',.4)]
def build():
    drum('kick1',[(K(5,1),.45),(K(5,2),.45),(K(9,1),.75),(K(9,3),.75),(K(13,1),1),(K(13,2),1)],.55)
    drum('snare1',[(SN('center','sn_center',2,1),.4),(SN('center','sn_center',3,2),.4),(SN('center','sn_center',6,1),.75),(SN('center','sn_center',6,2),.75),(SN('center','sn_center',9,1),1),(SN('center','sn_center',10,2),1)],.6)
    drum('rim1',[(SN('rc','sn_rc',4,1),1),(SN('rc','sn_rc',5,2),1),(SN('rc','sn_rc',5,3),1)],.3)
    drum('hat1',[(H('tc','ht_tc',3,1),.5),(H('tc','ht_tc',3,2),.5),(H('tc','ht_tc',4,3),.5),(H('tc','ht_tc',6,1),1),(H('tc','ht_tc',6,2),1),(H('tc','ht_tc',7,3),1)],.2)
    drum('open1',[(H('open','ht_open',3,1),1),(H('open','ht_open',4,2),1)],.9)
    drum('ride1',[([(R,f'Samples/ride_22/rd/cl/rd_vl{v}_rr{r}.flac',1),(R,f'Samples/ride_22/rd/oh/rd_vl{v}_rr{r}.flac',.4)],1) for v,r in((3,1),(3,2),(4,1))],1.3)
    drum('crash1',[([(R,'Samples/crash_17/cr/cl/cr_vl4_rr1.flac',1),(R,'Samples/crash_17/cr/oh/cr_vl4_rr1.flac',.6)],1)],2.4)
    T=lambda t,n,v,r:[(R,f'Samples/{t}/center/cl/{n}_vl{v}_rr{r}.flac',1),(R,f'Samples/{t}/center/oh/{n}_vl{v}_rr{r}.flac',.5)]
    drum('tom1',[(T('tom_18','t18',5,1),1),(T('tom_18','t18',5,2),1)],.9)
    w=lambda p:[(W,'Samples/'+p,1)]
    drum('kick2',[(w(f'cajon_kick/cajon_kick_vl{v}_rr{r}_front.wav')+[(W,f'Samples/cajon_kick/cajon_kick_vl{v}_rr{r}_rear.wav',1)],q) for v,r,q in((6,1,.5),(6,2,.5),(10,1,1),(10,2,1),(11,3,1))],.5)
    drum('snare2',[(w(f'snare_main/snare_hit_vl{v}_rr{r}_top.wav')+[(W,f'Samples/snare_main/snare_hit_vl{v}_rr{r}_btm.wav',.5)],q) for v,r,q in((3,1,.4),(4,2,.4),(7,1,.75),(8,2,.75),(11,1,1),(11,2,1))],.5)
    drum('hat2',[(w(f'hat_tight/hh_tight_vl{v}_rr{r}.wav'),q) for v,r,q in((5,1,.5),(5,2,.5),(6,3,.5),(10,1,1),(10,2,1),(11,3,1))],.18)
    drum('open2',[(w(f'hat_open/hh_open_vl{v}_rr{r}.wav'),1) for v,r in((8,1),(9,2))],.8)
    def notes(name,items,dur,vels=(1,),fix=0):
        z=[]
        for path,g,v in items:
            x=trim(blob(*path),dur if not callable(dur) else dur(g),fade=.5);p=pitch(x,g);z.append((x,p,v));None
        off=12*round(float(np.median([(p-g[1])/12 for (_,p,_),g in zip(z,items)])))
        z=[(x,p if abs(p-g[1]-off)<1.5 else pitch1(x,g[1]+off),v) for (x,p,v),g in zip(z,items)];print(name,'octave',off,[round(p,2) for _,p,_ in z])
        for v in vels:
            for i,(x,p,vv) in enumerate(z):
                if vv==v:
                    rms=np.sqrt(np.mean(x[:int(.4*SR)]**2));y=x*(.17/rms)*(.45+.55*v);m=np.abs(y).max();z[i]=(y*min(1,.97/m),p,vv)
        out[name]=z
    G='karoryfer.growlybass';notes('basse',[((G,f'sustain/{n}_f_rr{r}.wav'),midi(n),1) for n,r in(('db2',1),('e2',1),('gb2',2),('a2',1),('c3',2),('eb3',1),('gb3',2),('a3',1),('c4',2),('gb4',1))],2.2)
    E_='karoryfer.emilyguitar';notes('guitare',[((E_,f'notes/{n}_{d}_rr{r}.wav'),midi(n),v) for n in('e2','a2','eb3','a3','eb4','a4','eb5') for d,r,v in(('mp',1,.55),('f',1,1))],2.2,(.55,1))
    J='jlearman.jRhodes3d';notes('rhodes',[((J,f'jRhodes3d-mono/A_{m:03d}__{n}_{l}.flac'),m,v) for m,n in((35,'B1'),(45,'A2'),(50,'D3'),(55,'G3'),(62,'D4'),(65,'F4'),(71,'B4'),(76,'E5'),(81,'A5')) for l,v in((2,.6),(4,1))],2.6,(.6,1))
    V='VCSL';notes('piano',[((V,f'Chordophones/Zithers/Upright Piano, Knight/Sustains/Player_vl2_rr1_{n}.wav'),midi(n),1) for n in('B0','G1','D#2','B2','G3','D#4','B4','G5')],2.6)
    notes('vibra',[((V,f'Idiophones/Struck Idiophones/Vibraphone/Soft Mallets/Vibes_soft_{n}_v2_rr1_Main.wav'),midi(n),1) for n in('A2','E3','G3','D4','A4','E5')],2.4)
    notes('sax',[((V,f'Aerophones/Reed Aerophones/Tenor Saxophone/Vibrato/BrettTenor_Vib_Main_{n}.wav'),midi(n),1) for n in('A#1_var2','D2_var2','C3_var1','D3_var1','F#3_var2','C4_var2','D4_var1','A#4_var2')],2.2)
FILES={'batterie':['kick1','snare1','rim1','hat1','open1','ride1','crash1','tom1'],'cajon':['kick2','snare2','hat2','open2'],'basse':['basse'],'guitare':['guitare'],'rhodes':['rhodes'],'piano':['piano'],'vibra':['vibra'],'sax':['sax']}
RATE={'batterie':'80k','cajon':'80k','basse':'48k','guitare':'56k','rhodes':'56k','piano':'56k','vibra':'56k','sax':'56k'}
if __name__=='__main__':
    import base64
    build();D='src/addons/audio/modular/played/';os.makedirs(D,exist_ok=True);idx={}
    for f,ins in FILES.items():
        # un déclic au tout début : il dit de combien le décodeur a décalé le son
        y=[np.zeros(int(.05*SR),np.float32),np.array([.95,-.95]*8,np.float32),np.zeros(int(.15*SR)-16,np.float32)];at=int(.2*SR)
        for k in ins:
            z=[]
            for x,r,v in out[k]:
                z.append([round((at-.05*SR)/SR,4),round(len(x)/SR,3),round(float(r),2),v]);y+=[x.astype(np.float32),np.zeros(int(.03*SR),np.float32)];at+=len(x)+int(.03*SR)
            idx[k]={'f':f,'z':z}
        w=np.concatenate(y);sf.write('/tmp/sons/'+f+'.wav',w,SR)
        subprocess.run(['ffmpeg','-y','-v','error','-i','/tmp/sons/'+f+'.wav','-c:a','libmp3lame','-b:a',RATE[f],'/tmp/sons/'+f+'.mp3'],check=True)
        b=open('/tmp/sons/'+f+'.mp3','rb').read();open(D+f+'.ts','w').write('// Fichier généré par scripts/bake-played.py : ne pas modifier à la main.\nexport default "'+base64.b64encode(b).decode()+'";\n');print(f,round(len(w)/SR,1),'s',len(b)//1024,'Ko')
    json.dump(idx,open('/tmp/sons/idx.json','w'))
