import numpy as np
R = np.array([[-2.2,0.1],[-1.8,-.1],[1.8,.1],[2.2,-.1]])
S = np.array([[0,.02],[-2,.2],[2,-.2],[0,2],[4,0]])
names = ["midpoint","left","right","off-axis","outlier"]
center = R.mean(axis=0)
centers = np.stack([R[:2].mean(0),R[2:].mean(0)])
# TODO: compare one vs multiple center distances
