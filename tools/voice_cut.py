"""Cuts one long recording into lines. Junk before the first line (the model reading its instructions) is dropped:
the split is the one whose piece lengths best match the text lengths, preferring long pauses."""
import numpy as np,re
def cut(a,texts,sr=24000):
    f=sr//100;e=np.sqrt(np.array([np.mean(a[i:i+f].astype(float)**2) for i in range(0,len(a)-f,f)]));q=e<max(120,np.percentile(e,95)*.05)
    seg=[];i=0
    while i<len(q):
        j=i
        while j<len(q) and q[j]==q[i]:j+=1
        if not q[i] and j-i>4:
            if seg and i-seg[-1][1]<22: seg[-1][1]=j
            else: seg.append([i,j])
        i=j
    n=len(texts);m=len(seg);chars=[len(re.sub(r'[\s\W\u0dca-\u0ddf\u200d]','',t)) for t in texts];best=(1e9,)
    for rate in np.arange(5,13.1,.5):
        want=[c/rate+.15*t.count(',')+.3*max(0,len(re.findall('[.!?]+',t))-1) for c,t in zip(chars,texts)]
        D=np.full((n+1,m+1),1e9);B={}
        for s in range(m-n+1): D[0][s]=0
        for k in range(1,n+1):
            for y in range(k,m+1):
                for x in range(max(k-1,y-9),y):
                    if D[k-1][x]>1e8: continue
                    d=(seg[y-1][1]-seg[x][0])/100;gap=(seg[x][0]-seg[x-1][1])/100 if x else 1.5
                    c=D[k-1][x]+np.log(d/want[k-1])**2*3-min(gap,1.6)*.8
                    if c<D[k][y]: D[k][y]=c;B[k,y]=x
        if D[n][m]<best[0]:
            y=m;o=[]
            for k in range(n,0,-1): x=B[k,y];o.append((seg[x][0],seg[y-1][1]));y=x
            best=(D[n][m],rate,o[::-1])
    print('  rate',best[1],'skipped',round(best[2][0][0]/100,1),'s; lengths',[round((y-x)/100,1) for x,y in best[2]])
    return [a[max(0,x-8)*f:(y+14)*f] for x,y in best[2]]
