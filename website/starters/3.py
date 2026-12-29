from itertools import product
import random
random.seed(42)
weather=["sun","cloudy","rain","fog","snow"]
angle=["front","side","rear","overhead"]
light=["day","dusk","night"]
pool=list(product(weather,angle,light))
# TODO: sample uniformly with replacement and stratify
# TODO: format prompt and log metadata
