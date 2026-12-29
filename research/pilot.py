"""Controlled toy experiment, independent of learner exercises and published data."""
import argparse
import csv
import sys
import numpy as np


def experiment(seed, policy, beta=2., epochs=12, patience=2):
    rng=np.random.default_rng(seed)
    def sample(shift):
        y=rng.integers(2,size=128)
        return rng.normal(size=(128,2))+(2*y[:,None]-1)*[1,shift],y
    loaders=[sample(.9),sample(-.6)]
    valid,yv=sample(.2)
    w=np.zeros(2)
    counts=np.zeros(2)
    total=np.zeros(2)
    best=stale=0
    arm=int(rng.integers(2))
    for t in range(epochs):
        if policy=='uniform':
            arm=int(rng.integers(2))
        elif policy=='fixed':
            arm=0
        elif policy=='epoch' or (policy=='patience' and stale>patience):
            denom=counts+1e-5
            arm=t if t<2 else int(np.argmax(total/denom+beta*np.sqrt(np.log(t)/denom)))
        x,y=loaders[arm]
        p=1/(1+np.exp(-x@w))
        w-=.1*x.T@(p-y)/len(y)
        accuracy=float(np.mean((valid@w>=0)==yv))
        counts[arm]+=1
        total[arm]+=accuracy
        stale=0 if accuracy>best else stale+1
        best=max(best,accuracy)
        assert counts.sum()==t+1 and np.isfinite(w).all()
        yield seed,policy,beta,t+1,arm,accuracy,stale


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--seeds',type=int,default=5)
    args=parser.parse_args()
    writer=csv.writer(sys.stdout,lineterminator="\n")
    writer.writerow('seed policy beta update arm validation_accuracy stale'.split())
    for seed in range(args.seeds):
        for policy in ('fixed','uniform','epoch','patience'):
            for beta in ([.2,2.] if policy in ('epoch','patience') else [0.]):
                writer.writerows(experiment(seed,policy,beta))
