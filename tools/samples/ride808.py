# The 808 ride: the TR-808 has no ride, so this is its cymbal circuit (six square waves, not in tune with each other) with a stick
# ping on top and a shorter tail, so it can be played on a fast grid. Writes s/dr/808_ride.mp3. Usage: python3 tools/samples/ride808.py
import numpy as np, subprocess, wave
from scipy.signal import butter, sosfilt
sr=44100; n=int(sr*.9); t=np.arange(n)/sr
sq=lambda f:np.sign(np.sin(2*np.pi*f*t))
m=sum(sq(f) for f in (205.3,304.4,369.6,522.7,540,800))/6
bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=sr,output='sos'),x)
x=bp(m,3000,5200)*np.exp(-t/.07)*1.1+bp(m,6500,11000)*(np.exp(-t/.05)*.6+np.exp(-t/.26)*.55)
x+=.10*np.sin(2*np.pi*3170*t)*np.exp(-t/.05)+.05*np.sin(2*np.pi*4730*t)*np.exp(-t/.09)
x*=np.minimum(1,t/.0008)*np.minimum(1,(n-np.arange(n))/(sr*.05)); x*=.6/abs(x).max()
w=wave.open('/tmp/ride.wav','wb'); w.setparams((1,2,sr,n,'NONE','')); w.writeframes((x*32767).astype('<i2').tobytes()); w.close()
subprocess.run(['ffmpeg','-loglevel','error','-y','-i','/tmp/ride.wav','-ac','1','-b:a','96k','s/dr/808_ride.mp3'],check=True)
