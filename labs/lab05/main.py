import math, random
def select(sums, counts, beta):
    # TODO unseen first, then argmax
    raise NotImplementedError
def run(seed, policy="ucb", beta=2., T=300):
    rng=random.Random(seed)
    mu=[.3,.55,.75]; n=[0]*3; sums=[0.]*3
    regret=0
    for t in range(T):
        # TODO choose, sample, update only chosen arm
        pass
    return regret,n,sums
