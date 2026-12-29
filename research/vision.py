"""A2: a CPU control for orientation and contrast, no external dataset."""
import torch
from torch import nn

torch.manual_seed(42)
torch.set_num_threads(1)
def stripes(n):
    row=torch.arange(8).remainder(2).float().expand(8,8)
    y=torch.arange(n)%2
    x=torch.stack([row,row.T])[y,None]+.12*torch.randn(n,1,8,8)
    return x,y

x,y=stripes(128)
v,target=stripes(64)
net=nn.Sequential(nn.Conv2d(1,4,3),nn.ReLU(),nn.Flatten(),nn.Linear(144,2))
assert net[:3](x).shape==(128,144)
opt=torch.optim.SGD(net.parameters(),lr=.1)
for step in range(21):
    if step in (0,20):
        with torch.no_grad():
            for label,images in [('clean',v),('inverted',1-v)]:
                pred=net(images).argmax(1)
                matrix=torch.bincount(2*target+pred,minlength=4).reshape(2,2)
                assert matrix.sum()==len(target)
                print(step,label,matrix.tolist())
    if step<20:
        opt.zero_grad()
        nn.functional.cross_entropy(net(x),y).backward()
        opt.step()
