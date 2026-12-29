import numpy as np
K,d=3,2
A=np.stack([np.eye(d) for _ in range(K)])
b=np.zeros((K,d))
def indices(A,b,x,alpha=.5):
    # TODO per-arm mean + elliptical uncertainty
    raise NotImplementedError
def update(A,b,a,x,r):
    # TODO rank-1 update
    raise NotImplementedError
