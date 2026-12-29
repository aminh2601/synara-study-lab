const lectures=[
{title:"Problem framing & supervised learning",minutes:60,items:[0,1],lab:50,objective:"Biến câu hỏi về synthetic data thành bài toán tối ưu machine learning có đánh giá đúng.",agenda:[["10 phút","Problem framing: target risk, data usability, 2-arm và 3-arm"],["20 phút","Logits, cross-entropy, backpropagation, SGD, batch và epoch"],["20 phút","Training dynamics, checkpoints, train/validation/test"],["10 phút","Walkthrough & quiz: dự đoán reward"]],
deep:[
["Tại sao training dynamics là trung tâm?", "Empirical risk L_D(θ)=1/|D| Σᵢ −log pθ(yᵢ|xᵢ). Với một update η nhỏ, Taylor bậc nhất cho L_real(θ−ηg_D)≈L_real(θ)−η∇L_real(θ)ᵀg_D. Nghĩa là một batch training hữu ích nếu gradient của nó đồng hướng với gradient target. Ảnh synthetic có thể có loss cao nhưng gradient sai hướng, hoặc loss thấp nhưng trùng lặp. Vì g_D và g_real đều phụ thuộc θ, utility của một tập không phải hằng số."],
["Ví dụ giải tay","g_real=[0.5,0.2], g_A=[0.2,0.3], g_B=[−0.1,0.4]. Alignment A=.16, B=.03; nếu η=.1 thì predicted giảm loss .016 và .003. Tại một checkpoint khác g_real đổi thành [−.4,.5] thì A=.07, B=.24. Cùng hai arms nhưng thứ tự lợi ích đảo. Đây là một động cơ toán học cho state-aware selection, không phải kết quả đã đo trên SYNARA."],
["Vì sao loss có thể tốt hơn accuracy làm reward?", "Accuracy là bậc thang: logits thay đổi từ p_true=.55 sang .95 nhưng prediction vẫn đúng, accuracy không đổi. Cross-entropy giảm từ .598 xuống .051. Δvalidation loss có thể nhạy hơn; tuy nhiên cần kiểm tra calibration, outliers và reward scale, không khẳng định mặc định tốt hơn."]],exercise:{name:"Lab 1 — Train một classifier toy",time:"50 phút",mode:"Python · NumPy",goal:"Tự triển khai logistic regression và chứng minh cùng một batch có thể hữu ích khác nhau theo checkpoint.",
steps:["Tạo 2-D toy binary dataset với NumPy RNG seed 42. Real và synthetic có hai feature distributions khác nhau; giữ riêng 200 real validation samples.","Hoàn thiện sigmoid, BCE, gradient và train_step trong starter. Check gradient bằng finite difference: (L(w+εe_j)−L(w−εe_j))/(2ε).","Chọn hai synthetic distributions A/B; clone cùng w rồi cập nhật một lần bằng mỗi nguồn. Log Δ real-validation loss tại epoch 0, 5, 15.","Giữ learning rate và số batch bằng nhau. Vẽ hoặc in bảng checkpoint × data group. Giải thích vì sao absolute accuracy có thể misattribute credit."],
starter:`import numpy as np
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
`,hint:"Với z=Xw, đạo hàm BCE theo z là p−y. Nhân Xᵀ rồi chia n. Clone w, không tiếp tục dùng model đã train bằng arm A để đo arm B.",deliver:"Bảng 3 checkpoints × 2 arms, gradient check, 3 câu interpretation. Không cần hai arm đảo thứ tự trong mọi seed."}},
{title:"Vision, representations & domain shift",minutes:45,items:[2],lab:60,objective:"Hiểu CNN/ViT và cách embeddings đại diện ảnh; phân biệt feature extractor với learner.",agenda:[["10 phút","Convolution, receptive field, pooling"],["10 phút","CNN, VGG, Inception, ViT, Swin"],["15 phút","Embedding, prototype, L2, cosine, covariance"],["10 phút","Domain shift và representation bias"]],
deep:[
["Tính kích thước feature map", "Một conv input 32×32×3, 16 filters 3×3, stride=1, padding=1 → output 32×32×16. Công thức W_out=floor((W+2P−K)/S)+1. Số param=16(3×3×3+1)=448, không phụ thuộc W,H. Với stride 2 và cùng padding, output 16×16×16. Pooling hoặc stride giảm resolution, receptive field tăng. Một classifier có thể học texture shortcut thay vì object shape."],
["ViT và attention","Ảnh 224×224, patch 16×16 → 196 tokens, mỗi patch được linear project lên d dimensions, cộng positional embedding. Attention(Q,K,V)=softmax(QKᵀ/√d_k)V. Token có thể kết hợp thông tin toàn cục thay vì chỉ neighbor. Swin dùng windows để tránh chi phí attention toàn ảnh, shift windows trao đổi thông tin giữa vùng. VGG dùng convolution liên tiếp; FCS của SYNARA phụ thuộc VGG16 pretrained feature, không phải downstream ViT/RegNet đang tối ưu."],
["Prototype có thể biểu diễn sai","Nếu class real gồm hai cụm ở (−2,0) và (2,0), prototype nằm (0,0), không nằm trong cụm nào. Synthetic ở (0,0) trông lý tưởng theo centroid distance dù thiếu coverage. K-means hoặc nearest neighbor dùng nhiều modes; nhưng nearest neighbor có thể chọn copies, do đó cần đo diversity và test class-specific accuracy."]],exercise:{name:"Lab 2 — Feature space & class prototypes",time:"60 phút",mode:"Python · NumPy",goal:"Tái hiện failure của một centroid và chọn sample bằng multi-prototype.",
steps:["Tạo class bimodal real gồm 2 clusters và synthetic 2-D candidates. Plot hoặc in tọa độ.","Tính L2 tới global prototype, tới nearest of two cluster centers, cosine similarity; xử lý zero-norm.","So top-2 của mỗi metric và kiểm tra các mẫu nằm ở hai modes. Kể cả các feature được tổng hợp khác nhau, phải giữ cùng candidates.","Giải thích khi nào class-level similarity có thể bỏ các class hiếm; đề xuất scoring multi-prototype hợp lý."],
starter:`import numpy as np
R = np.array([[-2.2,0.1],[-1.8,-.1],[1.8,.1],[2.2,-.1]])
S = np.array([[0,.02],[-2,.2],[2,-.2],[0,2],[4,0]])
names = ["midpoint","left","right","off-axis","outlier"]
center = R.mean(axis=0)
centers = np.stack([R[:2].mean(0),R[2:].mean(0)])
# TODO: compare one vs multiple center distances
`,hint:"np.linalg.norm(S-center,axis=1); tạo S[:,None,:]−centers[None,:,:] và lấy min qua centers.",deliver:"Hai rankings và giải thích midpoint vs cluster mode; tính đúng dimensionality CNN."}},
{title:"Generative AI: synthetic dataset design",minutes:45,items:[3],lab:50,objective:"Hiểu diffusion từ forward-noise tới latent generation; thiết kế synthetic data có controlled attributes.",agenda:[["10 phút","Covariate, label, conditional shift; generation family"],["15 phút","Diffusion forward/reverse, VAE, text conditioning"],["10 phút","Algorithm 1: attribute pool và random sample"],["10 phút","Chất lượng, coverage, sample budget và sanity check"]],
deep:[
["Forward và reverse","Với β_t∈(0,1), q(x_t|x_{t−1})=N(√(1−β_t)x_{t−1},β_t I). ᾱ_t=∏(1−β_s), do Gaussian composition có q(x_t|x_0)=N(√ᾱ_t x_0,(1−ᾱ_t)I). Mô hình εθ học dự đoán noise với MSE; reverse sampler dùng dự đoán này dần đưa sample về data distribution. In latent diffusion, x_t là latent z_t chứ không phải raw RGB."],
["Classifier-free guidance","Khi sampling có thể kết hợp ε_uncond + w(ε_cond−ε_uncond). w lớn nhấn prompt adherence nhưng có thể giảm diversity/artifacts; số inference steps và seed cũng ảnh hưởng. Paper sử dụng SD-v2; không nhầm prompt engineering với huấn luyện lại diffusion."],
["Đo attribute coverage","Random combinations có thể sinh thiếu subgroup hiếm. Nếu 5 weather×4 angles×3 lighting =60 combinations, n=60 random draws có replacement không phủ hết: expected covered=60[1−(59/60)^60]≈38.1. Stratified prompt design đảm bảo mỗi tổ hợp một ảnh nếu hợp lý; nhưng kiểm tra semantic constraints và label consistency."]],exercise:{name:"Lab 3 — Prompt distribution audit",time:"50 phút",mode:"Python · no GPU",goal:"Tạo metadata synthetic có thể tái lập và so random sampling với stratified attributes.",
steps:["Chọn một class và ít nhất 3 thuộc tính. Tạo Cartesian product chỉ gồm các tổ hợp hợp lý.","Sinh 60 prompts random seed cố định và tập stratified cùng số lượng. Đếm unique combinations và duplicate rate.","Dùng prompt builder thử 5 tổ hợp; ghi lại nhãn, seed, generator config dự kiến. Không cần sinh ảnh thật.","Thiết kế filter kiểm tra label fidelity và duplicate image nếu sau đó sinh offline."],
starter:`from itertools import product
import random
random.seed(42)
weather=["sun","cloudy","rain","fog","snow"]
angle=["front","side","rear","overhead"]
light=["day","dusk","night"]
pool=list(product(weather,angle,light))
# TODO: sample uniformly with replacement and stratify
# TODO: format prompt and log metadata
`,hint:"random.choices(pool,k=len(pool)) vs random.sample(pool,len(pool)); coverage=len(set(samples))/len(pool). Có thể split true train theo class." ,deliver:"Metadata 60 mẫu (có thể CSV), coverage comparison và discussion hạn chế random attribute sampling."}},
{title:"Probability, information & image metrics",minutes:60,items:[4],lab:65,objective:"Tự tính KL, entropy, covariance và FID; phân biệt quality với downstream utility.",agenda:[["15 phút","Expectation, variance, covariance và sample error"],["15 phút","Entropy, KL, cross entropy"],["20 phút","FID, IS, KID, LPIPS, SSIM, PSNR"],["10 phút","Per-image estimation caveat và metric direction"]],
deep:[
["KL và cross entropy liên hệ","H(P,Q)=−Σp_i ln q_i. KL(P||Q)=H(P,Q)−H(P). Nếu P fixed, minimize cross entropy tương đương minimize KL. Với one-hot y, H(P)=0 nên cross entropy classifier là KL với distribution dự đoán. FCS dùng normalized positive features như một phân phối, không phải distribution của nhãn classifier."],
["Từ distance Gaussian tới FID","Trong 1-D, công thức trace rút về FID=(μ_R−μ_S)²+(σ_R−σ_S)². Với R mean 0,std 2 và S mean 1,std 1: FID=2; với S mean 0,std 2: FID=0. FID=0 chỉ nói Gaussian moments trùng; actual distribution có thể khác (ví dụ bimodal vs Gaussian). Ở nhiều chiều cần matrix square root của covariance product; sample N nhỏ gây estimator không ổn định. Không tính covariance unbiased cho một sample (N−1=0)."],
["Direction và scaling","Minmax giúp so scale nhưng không làm tất cả metrics high-is-good. FID thấp tốt: s=(max−FID)/(max−min). Với PSNR cao tốt: s=(PSNR−min)/(max−min). Nếu max=min, metric không có ranking signal; gán hằng số, không chia 0. KL nghịch đảo magnifies differences gần 0 (1/.001=1000), dùng epsilon hoặc −KL/rank." ]],exercise:{name:"Lab 4 — Numerical stability & metric ranking",time:"65 phút",mode:"Python · NumPy",goal:"Viết KL, entropy, FID 1-D và robust ranking; unit test corner cases.",
steps:["Implement normalize(x) với epsilon, chỉ chấp nhận vector không âm, tổng hợp lệ. Tính KL([.8,.2]||[.5,.5]) và chiều ngược.","Implement entropy; verify KL(P||P)≈0. Thử q chứa 0 và nhận biết smoothing thay đổi metric.","Implement FID 1D với mean/std (ddof=1), assert N≥2. So R=[−1,0,1] và S=[0,1,2].","Chuẩn hóa FID và SSIM về high-is-good, kiểm thử constant score, rồi rank candidates. Dùng KL/FCS lab đối chiếu."],
starter:`import numpy as np
def normalize(x, eps=1e-10):
    # TODO validate and normalize
    raise NotImplementedError
def kl(p,q):
    # TODO
    raise NotImplementedError
def fid1d(R,S):
    # TODO sample mean and std, reject N<2
    raise NotImplementedError
def rankscale(v, higher=True):
    # TODO handle constant
    raise NotImplementedError
`,hint:"KL là Σ p*log(p/q); FID 1D dùng squared mean difference + squared std difference. Đừng quên check finite values.",deliver:"Bốn hàm có unit tests; giải thích rõ KL direction, FID sample-size và high-is-good."}},
{title:"Multi-Armed Bandits & UCB",minutes:65,items:[5,6],lab:75,objective:"Hiểu exploration/exploitation, đi từ confidence bound tới một UCB selector có kiểm thử.",agenda:[["15 phút","Bandit feedback, mean estimation, regret, ε-greedy"],["25 phút","UCB derivation (Hoeffding), beta, reward scaling"],["15 phút","Warmup, arm trace, pseudocode"],["10 phút","Algorithm 2 mapping và quiz"]],
deep:[
["Regret theorem vs heuristic","Với iid rewards [0,1] và arm mean cố định, Hoeffding: Pr(μ−Q̂≥b)≤exp(−2Nb²). Chọn b=√(2 ln t/N) → probability t^−4. Ý tưởng proof: arm suboptimal gap Δ không được chọn sau đủ pulls N≈8 ln T/Δ² trừ khi confidence failure; nhân Δ cho expected regret O(log T/Δ). Kết quả này không chuyển nguyên sang SYNARA bởi weight/model, reward và patience thay đổi. Đây là proof sketch, không phải chứng minh đầy đủ."],
["Reward scale","Nếu A=.75, B=.68, N_A=9, N_B=3, T=12, β=.4: UCB_A≈.960, UCB_B≈1.044 → B. Nếu rewards nhân 100 nhưng bonus giữ β=.4, A≈75.21, B≈68.36 → A. Đây là lý do scale 0–100 trong public code cần kiểm soát với c=2."],
["Partial feedback","Không bao giờ update count/reward arm chưa chọn bằng 0 giả. Nếu muốn biết reward các arm khác tại cùng learner state, phải clone checkpoint và chạy các action riêng (cost tăng), không suy diễn từ action đã chọn."]],exercise:{name:"Lab 5 — Implement UCB from scratch",time:"75 phút",mode:"Python · stdlib",goal:"Xây policy và benchmark stationary rewards bằng matched random seeds.",
steps:["Hoàn thiện select() theo rule unseen arms trước, rồi mean+bonus. Viết test b=0, all unseen, tie.","Simulate 300 pulls từ Bernoulli means [.3,.55,.75]. So UCB vs random và ε-greedy (ε=.1).","Lặp 20 seeds. Báo average cumulative pseudo-regret, mean reward và pull distribution; plot hoặc in kết quả.","Nhân reward ×100 và so selection với beta unchanged / beta×100. Giải thích behavior."],
starter:`import math, random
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
`,hint:"Để so policies với matched randomness, tạo trước reward for every time×arm từ seed, rồi quan sát đúng ô được chọn. Oracle regret dùng true mean chứ không reward sample.",deliver:"Test selector, table of 20-seed mean regret, pull distribution và reward scaling analysis."}},
{title:"SYNARA methodology & scoring pipeline",minutes:75,items:[10,11],lab:75,objective:"Đọc công thức paper, score code và triển khai top-N selection/epoch trace đúng.",agenda:[["10 phút","SYNARA generation-to-training flow"],["25 phút","DPS and FCS with numeric examples"],["20 phút","Top-N/class, minmax, overlap, patience"],["20 phút","Paper vs repo behavior and worked trace"]],
deep:[
["Bảo toàn class quota","Nếu class A có 90 images với score cao và B có 10, top-20 global có thể không có class B. Top-k per class chọn k mỗi class, giảm imbalance do metric. Tuy nhiên class quota cố định chưa chắc tối ưu khi real prior lệch; báo macro vs micro accuracy. DPS/FCS subsets có overlap, tổng unique images nhỏ hơn sum sizes: |D∪F|=|D|+|F|−|D∩F|, Jaccard=intersection/union."],
["Xếp hạng dual objective","U=(Ψ,Φ) là vector; high Ψ và high Φ có thể xung đột. Nếu A mạnh hơn B trên cả hai dimensions, gọi A Pareto-dominates B. Nếu A mạnh DPS, B mạnh FCS, không có thứ tự toàn phần nếu chưa chọn weights hoặc policy. SYNARA tạo arms theo score/loader, không phải học liên tục α từ Eq. 3. Scalarization là extension hợp lý cần đo, không phải mô tả phương pháp gốc."],
["Trace patience chính xác","Một sequence val=.50,.55,.55,.54,.55,.56, patience=2, comparison 'strict > best': counter 0,0,1,2,3,0 nếu chưa reset. Với >=patience trigger ở epoch 4; >patience ở epoch 5. Nếu reset sau switch ở epoch 4, epoch 5 counter=1. Kiểm tra khi best=0 initial và epoch accuracy=0, warmup không phụ thuộc plateau."]],exercise:{name:"Lab 6 — Score, rank, trace SYNARA",time:"75 phút",mode:"Python · NumPy",goal:"Tạo simplified two-score dataset, chọn per-class top-N và test switch logic.",
steps:["Tạo rows với id, class, 4 giả lập distances và KL; compute Ψ/Φ có epsilon denominators, lưu score direction.","Top-2/class theo Ψ và Φ. Report class counts, overlap, Jaccard; so raw average vs normalized mixing.","Viết selector warmup và patience trace với fixed validation sequence; log arm dùng và next arm. So > và >=; reset sau switch.","Đối chiếu với repo train.py/dataset.py (bài 13). Đây là mô phỏng pipeline score, không tính FID ảnh thật."],
starter:`rows=[
 ("a1",0,[1,2,3,4],.2),("a2",0,[2,3,5,5],.05),
 ("a3",0,[5,3,1,2],.01),("b1",1,[2,1,4,4],.5),
 ("b2",1,[3,2,4,1],.03),("b3",1,[4,3,3,3],.09)]
def scores(row):
    # TODO psi, phi
    raise NotImplementedError
def top_by_class(rows,index,k=2):
    # index=0 DPS, index=1 FCS
    raise NotImplementedError
# TODO implement patience trace with best/counter/current
`,hint:"Group by real class, sort by selected score descending. Tính same id overlaps. Với patience, log arm hiện tại trước thay đổi current.",deliver:"Score table, subset overlap, trace paper-style patience behavior và unit tests."}},
{title:"Non-stationary bandits",minutes:55,items:[7],lab:65,objective:"Hiểu tại sao reward drift phá vỡ stationary assumptions, thiết kế SW-UCB và discounted UCB.",agenda:[["15 phút","Nonstationarity: external drift vs endogenous learner state"],["15 phút","Sliding-window sufficient statistics"],["15 phút","Discounted reward and effective count"],["10 phút","Experimental comparison and dynamic regret"]],
deep:[
["Average trễ sau switch","A nhận kỳ vọng .8 ở 20 lượt đầu và .2 ở 5 lượt sau: full history Q_A=(16+1)/25=.68, rất xa current .2. Window=5 gần .2 nếu A được pull đầy đủ; window global theo time cần handle stale arm không pull. Discount half-life h=ln(.5)/ln γ; γ=.9 → ~6.58 steps, γ=.99 → ~69 steps. Chọn γ theo expected drift và horizon, không dùng test set để tune."],
["Drift nội sinh","Môi trường toy có μ_a(t) thay đổi ngoại sinh, action không tác động future μ. Với classifier, action thay θ_t nên reward trajectory different per policy; dynamic oracle regret không hiển nhiên vì oracle cũng có state khác. So final eval, compute, paired runs; dynamic regret chỉ dùng trong toy simulator nơi true means known."],
["Window vs discount","Sliding window memory cutoff cứng dễ nhảy value, discount memory mềm ổn định hơn nhưng kéo dài influence. Cần explicit unseen handling khi count=0 hoặc gần 0. Không xem N_discounted như integer number of actual pulls khi report, hai khái niệm khác nhau."]],exercise:{name:"Lab 7 — Detect drift",time:"65 phút",mode:"Python hoặc website lab",goal:"So stationary UCB, SW-UCB, D-UCB khi best arm đổi, dùng cùng seed.",
steps:["Chạy UCB/Drift lab với seed 42 rồi 43. Môi trường drift, 60 pulls, báo regret và selection sau pull 30. Reset giữa policies.","Tự implement temporal statistics từ history list với sliding-window w=5,10,20; discount .8,.9,.99. Dùng public formula bonus và unseen condition.","So trên stationary environment nữa. Báo mean ± std qua ≥10 seeds, tốc độ thích nghi (tỉ lệ chọn arm FCS sau switch) và trade-off noise.","Nếu kết quả không cải thiện ở một setting, giải thích vì sao, không chọn kết quả tốt nhất rồi bỏ phần còn lại."],
starter:`import math
def recent_stats(history,K=3, window=None,gamma=None):
    # history entries (arm,reward); global clock
    # TODO choose last window or time-weighted all history
    raise NotImplementedError
`,hint:"With discount, weight γ**(len(history)-1-i) cho mọi observation, kể cả arm khác arm hiện tại.",deliver:"Comparison table, plot/arm trace, temporal-statistics code + tests, and limitation of toy dynamic regret."}},
{title:"Contextual bandits & LinUCB",minutes:60,items:[8],lab:75,objective:"Derive and implement low-dimensional state-conditioned reward prediction with uncertainty.",agenda:[["10 phút","Context before action, partial feedback, conditional reward"],["20 phút","Ridge regression sufficient statistics"],["20 phút","LinUCB uncertainty, context choice, online update"],["10 phút","Diagnostic & ablation design"]],
deep:[
["Derive ridge estimate","Minimize λ||θ||² + Σ_i(r_i−x_iᵀθ)². Set derivative −2Σ x_i(r_i−x_iᵀθ)+2λθ=0. Rearrange (λI+Σxxᵀ)θ=Σrx. A symmetric positive definite if λ>0; solve Aθ=b. For each arm, store d×d A and d-vector b; per-arm data sparse at small horizons."],
["One numerical update","λ=1, x=[1,.5], r=.6. Initially A=I,b=0. After pull: A=[[2,.5],[.5,1.25]], b=[.6,.3]. Solve θ=[.2667,.1333]; for x'=[1,1], predicted=.4. Posterior-style uncertainty √(x'ᵀA⁻¹x')≈1.0; bonus depends on context direction. Compute exact: A^-1=(1/2.25)[[1.25,−.5],[−.5,2]], x'ᵀA^-1x'=2.25/2.25=1."],
["Endogeneity and transfer","Context can be state-derived (loss, entropy, epoch). Because previous action influences features, contextual bandit is not a full causal long-horizon model. A context-shuffle control matches complexity but removes real state signal; stage-only schedule can capture epoch effects cheaply. Context and reward must be logged at correct pre/post timestamps. If same epoch context values almost identical between runs, additional features help only if they predict conditional improvement."]],exercise:{name:"Lab 8 — Implement LinUCB",time:"75 phút",mode:"Python · NumPy",goal:"Implement disjoint LinUCB and compare with full-history UCB under known time-dependent reward.",
steps:["Start A_a=I and b_a=0. Compute predicted reward, uncertainty = sqrt(xᵀ solve(A,x)), update only chosen arm.","Use x=[1,t/(T−1)], true reward means DPS=.85−.55p, FCS=.30+.55p, Real=.55. Add matched Gaussian noise and clip to [0,1].","Compare across 20,80,200 steps; test linear and nonlinear reward scenarios, 10 seeds. Tune alpha with same budget for policies.","Shuffle progress or use constant x (intercept-only regression) as negative control. Report when LinUCB loses too."],
starter:`import numpy as np
K,d=3,2
A=np.stack([np.eye(d) for _ in range(K)])
b=np.zeros((K,d))
def indices(A,b,x,alpha=.5):
    # TODO per-arm mean + elliptical uncertainty
    raise NotImplementedError
def update(A,b,a,x,r):
    # TODO rank-1 update
    raise NotImplementedError
`,hint:"np.linalg.solve(A[a], b[a]) and np.linalg.solve(A[a], x); use np.outer(x,x), b[a]+=r*x.",deliver:"LinUCB implementation with unit test; matched-seed comparison and context-shuffle ablation."}},
{title:"MDP, long-horizon decision-making",minutes:50,items:[9],lab:65,objective:"Formalize data selection as MDP; biết khi nào RL thật sự cần và khi nào quá phức tạp.",agenda:[["10 phút","State/action/transition/return"],["15 phút","Markov property, partial observability and reward design"],["15 phút","Bellman recursion, Q values, discount and credit"],["10 phút","Contextual vs MDP, diagnostic delayed effects"]],
deep:[
["Two-step toy MDP", "Initial s0. Choose A→r=.04 and plateau state P, or B→r=.01 and prepared state G. At next step choose Real: P→r=.00, G→r=.10. With γ=.9: Q(s0,A)=.04+.9×0=.04; Q(s0,B)=.01+.9×.10=.10. Myopic bandit chooses A, planning chooses B. A real result needs controlled checkpoint experiment measuring performance after multiple matched updates; this example shows logical possibility only."],
["Markov and partial observability", "A full training state could include θ, optimizer moments, LR/scheduler, epoch, data order/RNG and remaining budget. Summary [loss,accuracy,entropy] is usually insufficient to predict future exactly; two checkpoints same accuracy could have different decisions or gradients. MDP on summary is approximation; recurrent state/history could help but costs more data."],
["Return design vs terminal score","r_t=V_{t+1}−V_t; with γ=1, G=V_T−V_0; with γ<1, gains earlier weighted more, not identical endpoint. Adding per-arm cost encourages compute efficiency but can trade off endpoint accuracy. If goal max test generalization, training reward should use independent real validation or proxy, not test."]],exercise:{name:"Lab 9 — Dynamic programming for curriculum",time:"65 phút",mode:"Python · stdlib",goal:"Compute optimal two-step policy and extend to a 3-state finite horizon problem.",
steps:["Implement backward induction over states/decisions. Use toy initial A/B decision and second-step Real rewards.","Calculate Q(s0,A), Q(s0,B) for gamma ∈{0,.2,.5,.9,1}; solve threshold when B preferred.","Extend with a third action “skip” r=0 or changed budget; show exact Bellman values. Compare to greedy immediate reward.","Map each toy element back to SYNARA and propose an empirical delayed benefit test with cloned checkpoints."],
starter:`transitions={
 "start":{"A":(.04,"plateau"),"B":(.01,"prepared")},
 "plateau":{"Real":(0.,"end")},
 "prepared":{"Real":(.1,"end")},
 "end":{}}
def values(state,remaining,gamma):
    # TODO return best value and action using recursion
    raise NotImplementedError
`,hint:"Terminal remaining=0 or no actions gives V=0. Q=r+γV(next,remaining−1). Compare .04 vs .01+.1γ: tie at .3.",deliver:"Bellman table, gamma threshold and a short explanation of delayed utility vs immediate reward."}},
{title:"Paper reproduction & research design",minutes:85,items:[12,13,14,15],lab:100,objective:"Audit evidence và thiết kế một extension có thể kiểm chứng; capstone proposal/reproduction plan.",agenda:[["20 phút","Repo walkthrough và mismatch checklist"],["20 phút","Reported Tables 6–8, baselines and ablations"],["25 phút","Research gap, matched-compute design"],["20 phút","Diagnostic, statistics, pitch and decision"]],
deep:[
["Audit không đồng nghĩa phủ định paper", "Public commit được xem là 2024 và PDF mới hơn. Observed mismatch là evidence về snapshot code, không chứng minh mọi table đã dùng lỗi đó. Lập bảng paper statement → public code behavior → test để xác định → ảnh hưởng nếu sai. Pin code version, data hash, actual flags, seeds. Hỏi author về script/config chính xác."],
["Factorial design và experiment matrix","Để isolate context, giữ reward, subset, training budget giống nhau giữa UCB và LinUCB. Nếu sửa reward và policy cùng lúc, 2×2 arms of experiments: baseline (UCB, absolute), reward only (UCB, delta), selector only (LinUCB, absolute), both (LinUCB, delta). Interaction=(both−selector only)−(reward only−baseline). Match all seeds and same model init. Report per-seed result and intervals instead of one lucky seed."],
["Novelty có điều kiện","Chỉ thay UCB bằng LinUCB không tự tạo novelty. Tìm mechanistic insight: state-conditional source utility demonstrably changes, lightweight policy learns it cheaply, counterfactual validation gains explain selection. Combine learner-state features and data attributes, or compare adaptive feature cohesion vs fixed score. Novelty phải được đối chiếu related work và kết quả; study lab chưa xác minh exhaustive literature landscape." ]],exercise:{name:"Capstone — State-aware SYNARA",time:"100 phút + optional runs",mode:"Research · Python/PyTorch optional",goal:"Hoàn thành proposal có hypothesis, algorithm, baseline, diagnostic và evaluation protocol có thể bắt đầu chạy.",
steps:["Chọn 1 dataset/pilot subset và classifier nhỏ. Ghi chính xác data split, seed, preprocessing, budget units (optimizer steps), checkpoint rule; giữ test độc lập.","Thiết kế early/mid/late checkpoint diagnostic: clone model + optimizer, cùng seed, K updates mỗi arm, đo Δval loss và accuracy. Tạo expected table sample (để trống số chưa đo).","Chọn 2–3 methods: corrected UCB, SW/D-UCB, LinUCB. Cô lập reward ablation. Viết pseudo-code hoặc ghép code labs trước thành prototype. Có thể dùng toy synthetic features trước GPU.","Đọc paper Table 7 và Table 8, nêu 1 exception và 1 confound. Đề xuất metric, matched budget, 3–5 seeds tối thiểu nếu chạy được. Không fabricate seeds/results.","Điền Research Canvas; tự trình bày 90 giây, nêu failure/fallback. Nếu đủ compute thì triển khai mini-run local sau khi xác minh deps/datasets/repo config."],
starter:`# Experiment manifest (fill in; no fabricated results)
dataset = "TBD"
model = "TBD"
seeds = [0, 1, 2, 3, 4]
arms = ["top_DPS", "top_FCS", "real_train"]
policies = ["corrected_UCB", "discounted_UCB", "LinUCB"]
reward = "delta_real_val_loss"
optimizer_steps_per_action = None
# Log: run_id, seed, checkpoint_id, pre_state, arm,
# pre_val_loss, post_val_loss, reward, optimizer_steps
# Never use test_data for scoring, tuning or selection.
`,hint:"Start with diagnostic. If state features do not predict a useful change in arm ranking, choose reward fix or robust UCB instead of increasing model complexity.",deliver:"Research Canvas / 1-page proposal, experiment matrix, reproducibility checklist, and no unmeasured numerical claims."}}
];
