import numpy as np
rng = np.random.default_rng(42)
def dataset(n, shift=0.0, noise=.3):
    y = rng.integers(0, 2, n)
    x = rng.normal(size=(n, 2)) + (2*y-1)[:,None] * np.array([1, shift])
    x[:,1] += noise * rng.normal(size=n)
    return x, y
def sigmoid(z):
    return 1 / (1 + np.exp(-np.clip(z,-40,40)))
def loss(w, X, y):
    p = np.clip(sigmoid(X @ w), 1e-8, 1-1e-8)
    return -np.mean(y*np.log(p)+(1-y)*np.log(1-p))
def grad(w, X, y):
    # TODO: derivative of binary cross-entropy
    raise NotImplementedError
R, yr = dataset(200, .2)
A, ya = dataset(200, .9)
B, yb = dataset(200, -.6)
w = np.zeros(2)
# TODO: checkpoints, clone and compare one-step loss gains
