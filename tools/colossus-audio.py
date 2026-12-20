"""Make completely new ColossusKit sounds at the existing cue offsets.

This is an offline download-edition candidate. Reads cue sheets, not the
original recordings for synthesis, and writes only to the supplied output.
"""
import sys,math,random,re,json,base64,hashlib,io,subprocess,wave
from array import array
from pathlib import Path
src,out=map(Path,sys.argv[1:3])
assert src.resolve()!=out.resolve()
sr=22050
score=re.compile(r'makeScore\((\{[^\n]+\}),\s*"([A-Za-z0-9+/=]+)"\)')
encoded=re.compile(r'data:audio/mpeg;base64,([A-Za-z0-9+/=]+)')
oldcredit='SFX by elevenlabs.io. See SOUND-CREDITS.md.'
newcredit='Original synthesized download-edition audio. See SOUND-CREDITS.md.'
def sample(name,t,d,n,low):
    # Softer toy Foley and melodies; no original signal is reused.
    a=min(1,t/.008,(d-t)/.045); tau=math.tau
    hist=sum(map(ord,name)); f=110+hist%270
    if name in {'tick','lock','unlock','rail','pry','switch','bite','pickup'}:
        return a*((.56*math.sin(tau*f*t)+.14*math.sin(tau*f*3.1*t))*math.exp(-21*t)+.25*n*math.exp(-54*t))
    if name in {'growl','roar','slurp'}:
        # Three rubber puppet partials, intentionally toy-like.
        lowf=66+18*math.sin(tau*4*t)
        return a*(.23*math.sin(tau*(lowf*t+2*math.sin(4*t)))+.15*math.sin(tau*1.498*lowf*t)+.24*low)*(.52+.42*math.sin(tau*3.5*t)**2)
    if name in {'lamp','done','return'}:
        return a*(.47*math.sin(tau*f*t)+.19*math.sin(tau*f*1.5*t)+.13*math.sin(tau*f*2.4*t))*math.exp(-8*t)
    if name in {'blast','collapse','thunder'}:
        return a*(.43*math.sin(tau*(f*.35*t-9*t*t))+.42*low+.09*n)*math.exp(-8*t)
    # Paper, rails, or a gentle mechanical sweep.
    return a*(.31*low+.24*n+.10*math.sin(tau*f*t))*(.35+.41*math.sin(tau*4.3*t)**2)*math.exp(-2.0*t)
def synth(track,marks,duration):
    samples=[0.0]*round(sr*duration)
    if track=='scrubber-foley':
        for j in range(len(samples)):
            t=j/sr
            gate=min(1,t/.2,(duration-t)/.28)
            note=(110,130.81,146.83,164.81,155.56,130.81,123.47,98)[int(t/.75)%8]
            phase=t%.75
            samples[j]=gate*(.09*math.sin(math.tau*55*t)+.082*math.sin(math.tau*note*t)*math.exp(-3*phase)+.039*math.sin(math.tau*note*2.002*t)*math.exp(-6*phase))
    for name,(start,length) in marks.items():
        rng=random.Random(track+':'+name);low=0;first=round(start*sr)
        for k in range(round(length*sr)):
            if first+k>=len(samples):break
            n=rng.uniform(-1,1);low+=(n-low)*.077
            samples[first+k]+=sample(name,k/sr,length,n,low)
    pcm=array('h',(round(max(-.90,min(.90,x*.69))*32767) for x in samples))
    if sys.byteorder!='little':pcm.byteswap()
    b=io.BytesIO()
    with wave.open(b,'wb') as w:
        w.setparams((1,2,sr,len(pcm),'NONE','uncompressed'));w.writeframes(pcm.tobytes())
    return subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-i','pipe:0','-map_metadata','-1','-c:a','libmp3lame','-ar',str(sr),'-b:a','48k','-f','mp3','pipe:1'],input=b.getvalue(),check=True,capture_output=True).stdout
def setfile(p,data):
    dest=out/p;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(data)
def normal(s):
    return encoded.sub('data:audio/mpeg;base64,[explicit]',score.sub(lambda m: 'makeScore('+m[1]+',[score])',s)).replace(oldcredit,'[credit]').replace(newcredit,'[credit]')
plan={};hashes=set()
for p in sorted((src/'src/sound').glob('*.js')):
    text=p.read_text();m=score.search(text)
    assert m and text.count(oldcredit)==1,p.name
    marks=json.loads(m[1])
    assert all(len(g)==2 and g[0]>=0 and g[1]>=.035 for g in marks.values())
    b=synth(p.stem,marks,max(start+length for start,length in marks.values())+.22)
    assert b!=base64.b64decode(m[2]),p.name
    hashes.add(hashlib.sha256(b).hexdigest())
    fresh=text[:m.start(2)]+base64.b64encode(b).decode()+text[m.end(2):]
    fresh=fresh.replace(oldcredit,newcredit)
    if encoded.search(text):
        assert p.name=='volume.js'
        roar=synth('Puppet roar',{'roar':(.09,2.15)},2.45)
        assert roar!=base64.b64decode(encoded.search(text)[1])
        fresh=encoded.sub('data:audio/mpeg;base64,'+base64.b64encode(roar).decode(),fresh)
        setfile(Path('art/volume/roar.mp3'),roar)
        hashes.add(hashlib.sha256(roar).hexdigest())
    assert normal(fresh)==normal(text),p.name
    setfile(p.relative_to(src),fresh.replace('\n','\r\n').encode())
    plan[p.stem]={'slots':len(marks),'duration':round(max(start+length for start,length in marks.values())+.22,3)}
assert len(plan)==16
a=synth('scrubber-foley',{'rail':(2,.3),'lamp':(5.1,.5),'return':(12.3,.5)},14.25)
assert a!=(src/'art/scrub/blackout.mp3').read_bytes()
hashes.add(hashlib.sha256(a).hexdigest())
setfile(Path('art/scrub/blackout.mp3'),a)
assert len(hashes)==18
setfile(Path('score-report.json'),(json.dumps({'original_replacement_utterances':18,'artwork_copied':0,'slots':sum(x['slots'] for x in plan.values()),'scores':plan},indent=2)+'\n').encode())
print('18 wholly synthesized sound files; all cue offsets preserved and no artwork copied.')
