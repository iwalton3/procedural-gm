import os
import sys, os, re, glob, subprocess, difflib, collections; HERE=os.path.join(os.path.dirname(os.path.abspath(__file__)), '../made-up'); sys.path.insert(0, HERE+"/../../tools"); D=sys.argv[1]; sys.argv=[""]; import numpy as np, torch, hear as H; dev="cuda"; net=H.net.to(dev); src=open(HERE+"/sungwords.py").read(); a=src.index("def text(f):"); exec(src[a:src.index("\n", src.index("return re.sub", a))])
C=collections.Counter(); N=collections.Counter()
for f in sorted(glob.glob(D+"/*.wav")):
    w=re.sub("[^A-Z' ]"," ",open(f[:-4]+".txt").read().upper()).split(); h=text(f); 
    for x in w: N[x]+=1
    for t,i,j,k,l in difflib.SequenceMatcher(None,w,h).get_opcodes():
        if t!='equal': C[(' '.join(w[i:j]),' '.join(h[k:l]))]+=1
for (a,b),n in C.most_common(70): print(n,a or '-','->',b or '-',end=' | ')
