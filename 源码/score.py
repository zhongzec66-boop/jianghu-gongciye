import numpy as np
from scipy.signal import fftconvolve, butter,sosfilt
from scipy.io.wavfile import write
F=44100
size=32*F
mix=np.zeros((size,2));rng=np.random.default_rng(21)
def play(start,midi,amp,kind='key',pan=.5):
 t=np.arange(int((6 if kind=='pad' else 4.2)*F))/F; f=440*2**((midi-69)/12); x=2*np.pi*f*t
 if kind=='pad':
  y=(np.sin(x*.9986)+np.sin(x*1.0014)+np.sin(x*2.001)*.29+np.sin(x*3.001)*.095)*np.exp(-.53*t)*(1-np.exp(-2.4*t))*np.minimum(1,(6-t))
 elif kind=='bell':y=(np.sin(x)*np.exp(-t*1.13)+.39*np.sin(x*2.01)*np.exp(-t*1.63)+.15*np.sin(x*3.57)*np.exp(-t*2.2)+.04*np.sin(x*5.47)*np.exp(-t*5))*(1-np.exp(-t*150))
 else:y=(np.sin(x)+.32*np.sin(x*2.002)*np.exp(-3.5*t)+.17*np.sin(3.005*x)*np.exp(-4*t)+.13*np.sin(x*1.0019))*np.exp(-1.58*t)*(1-np.exp(-t*180))
 i=int(start*F);idx=(np.arange(len(y))+i)%size
 mix[idx]+=amp*y[:,None]*np.sqrt([1-pan,pan])
chords=[[38,45,54,57,62],[33,40,52,57,61],[35,42,50,54,61],[31,38,50,55,59],[35,42,50,57,62],[30,37,49,54,57],[31,38,50,55,59],[33,40,50,52,57],
[38,45,54,57,62],[37,45,52,57,61],[35,42,50,54,57],[31,38,50,55,59],[28,35,47,52,55],[33,40,49,52,57],[38,45,54,57,62],[38,45,52,57,62]]
melody=[[74,78,81],[83,81,76],[78,74,71],[69,74,76],[78,81,85],[81,78,76],[74,71,74],[76,81,73],[74,78,81],[88,85,81],[83,81,78],[79,78,74],[76,79,83],[81,76,73],[74,81,78],[74]]
for i,notes in enumerate(chords):
 b=i*2
 for j,k in enumerate(notes):play(b,k,.087 if j==0 else .049,'pad',.28+.11*j)
 for j,t in enumerate([0,.25,.5,.75,1.25,1.5,1.75]):play(b+t,notes[[0,1,2,3,4,3,2][j]]+12,.131 if j==0 else .078,pan=.3+.14*np.sin(j))
 for j,k in enumerate(melody[i]):
  d=b+[.012,.76,1.25][j];play(d,k,.19 if j==0 else .145,pan=.57);play(d+.002,k+12,.05,'bell',pan=.71)
 if i%2==0:play(b,90 if i%4==0 else 86,.051,'bell',pan=.22)
for c in range(2):
 t=np.arange(2*F)/F
 ir=sosfilt(butter(3,5000,fs=F,output='sos'),rng.normal(size=len(t)))*np.exp(-t*3)*(1-np.exp(-t*15));ir=ir/np.linalg.norm(ir)
 rev=fftconvolve(mix[:,c],ir);rev[:len(rev)-size]+=rev[size:]
 mix[:,c]+=.32*rev[:size]+.16*np.roll(mix[:,1-c],int(.375*F))
mix=np.tanh(mix*1.4)
write('winter.wav',F,np.int16(mix*29300))
