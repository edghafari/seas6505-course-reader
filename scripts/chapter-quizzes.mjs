// 42 concise conceptual & quantitative self-check quiz questions (3 per chapter, Ch. 1–14)
export const CHAPTER_QUIZZES = {
  ch01: [
    {
      q: 'Under the dense transformer scaling estimate C ≈ 6ND, how does total training compute scale if you double both parameters N and training tokens D?',
      options: ['2×', '4×', '6×', '8×'],
      answer: 1,
      explain: 'Since C ≈ 6ND is bilinear in N and D, doubling both gives 6(2N)(2D) = 4 × (6ND).',
    },
    {
      q: 'Why does numerically stable softmax subtract max(z) from every logit before exponentiating?',
      options: [
        'To reduce the number of multiplications by half',
        'To prevent floating-point overflow while leaving probabilities mathematically unchanged',
        'To force the output probabilities to be strictly uniform',
        'To make the softmax mapping injective',
      ],
      answer: 1,
      explain: 'Multiplying numerator and denominator by exp(-max(z)) cancels identically while capping every exponent at ≤ 0, preventing exp(1000) → inf/NaN.',
    },
    {
      q: 'Which statement best captures the "Jagged Frontier" of modern AI agents?',
      options: [
        'Capability increases uniformly across all tasks as parameter count grows',
        'Models excel at some complex tasks while failing unexpectedly on seemingly adjacent ones, requiring deterministic verification harnesses',
        'Only symbolic rule engines exhibit edge-case failures',
        'Training loss always predicts real-world deployment reliability',
      ],
      answer: 1,
      explain: 'Frontier capability is uneven across domains; reliable production engineering pairs neural proposers with deterministic verifiers and guardrails.',
    },
  ],
  ch02: [
    {
      q: 'What is the primary mathematical cause of recursive "model collapse" when generations of models train on synthetic outputs of prior models?',
      options: [
        'Learning rates automatically increase each generation',
        'Finite sampling variance shrinks distribution tails and compounds estimation error across generations',
        'Cross-entropy loss becomes negative',
        'Synthetic data always increases feature dimensionality',
      ],
      answer: 1,
      explain: 'Repeatedly resampling finite approximations erodes rare tail events and shrinks variance toward zero unless anchored by fresh real data.',
    },
    {
      q: 'A benchmark reports 70% accuracy on n = 500 items. What is the approximate 95% confidence interval half-width?',
      options: ['±0.4 percentage points', '±1.0 percentage points', '±4.0 percentage points', '±12.0 percentage points'],
      answer: 2,
      explain: '1.96 × √(0.70 × 0.30 / 500) ≈ 1.96 × 0.0205 ≈ 0.0402, or ±4.0 percentage points.',
    },
    {
      q: 'How does likelihood L(θ | x) differ from the Bayesian posterior P(θ | x)?',
      options: [
        'Likelihood integrates to 1 over θ, whereas the posterior does not',
        'Likelihood evaluates p(x | θ) as a function of θ without multiplying by a prior P(θ)',
        'They are always numerically identical',
        'Likelihood only applies to discrete binary variables',
      ],
      answer: 1,
      explain: 'Bayes’ rule links them via P(θ | x) ∝ L(θ | x) · P(θ); ignoring the prior can severely mislead inference when base rates are skewed.',
    },
  ],
  ch03: [
    {
      q: 'Why do numerical libraries solve linear least squares via QR or SVD rather than explicitly forming (XᵀX)⁻¹?',
      options: [
        'Forming XᵀX squares the condition number κ(XᵀX) = κ(X)², magnifying floating-point errors',
        'XᵀX is never symmetric',
        'QR and SVD do not work on full-rank matrices',
        'Explicit inversion requires labeled test data',
      ],
      answer: 0,
      explain: 'Squaring κ(X) can turn a moderately ill-conditioned matrix (κ = 10⁴) into a nearly singular system (κ = 10⁸) in finite precision.',
    },
    {
      q: 'On the GPU Roofline model, single-batch autoregressive LLM token decoding is typically:',
      options: [
        'Compute-bound (saturating Tensor Core FLOP/s)',
        'Memory-bandwidth-bound (low arithmetic intensity while streaming weights and KV cache)',
        'Disk I/O bound',
        'Independent of context length',
      ],
      answer: 1,
      explain: 'Decoding one token loads billions of weights and KV-cache bytes for very few FLOPs per byte, sitting left of the roofline ridge point.',
    },
    {
      q: 'Lowering the temperature T → 0⁺ in Boltzmann softmax p_k = exp(z_k / T) / Σ exp(z_j / T) causes the distribution to:',
      options: [
        'Flatten toward a uniform distribution with maximum entropy',
        'Sharpen toward a one-hot argmax distribution with near-zero entropy',
        'Flip the ranking of the top two logits',
        'Become negative for small logits',
      ],
      answer: 1,
      explain: 'Dividing logits by a small T magnifies gaps between the largest logit and all others, concentrating probability mass on the top choice.',
    },
  ],
  ch04: [
    {
      q: 'What happens if you stack 10 deep neural network layers with purely linear activations (no ReLU/GELU/SwiGLU)?',
      options: [
        'The network gains universal approximation power',
        'The entire stack collapses algebraically into a single linear matrix transformation',
        'Backpropagation becomes impossible',
        'Gradient descent is guaranteed to diverge',
      ],
      answer: 1,
      explain: 'A product of linear maps W₁₀⋯W₁x = W_eff x is still linear; nonpolynomial nonlinearities are essential for expressivity.',
    },
    {
      q: 'Why does He initialization set Var(w) = 2 / n_in for ReLU networks (twice Glorot’s factor)?',
      options: [
        'To double the learning rate automatically',
        'Because ReLU zeroes roughly half of symmetric pre-activations, cutting signal variance by 1/2 each layer',
        'To force weights to be strictly positive',
        'Because RMSNorm requires variance equal to 2',
      ],
      answer: 1,
      explain: 'The factor of 2 exactly compensates for the 50% variance drop across ReLU, keeping forward activations and backward gradients stable over depth.',
    },
    {
      q: 'How does AdamW improve over vanilla SGD on an ill-conditioned loss valley (κ = 100)?',
      options: [
        'It computes the exact inverse Hessian matrix every step',
        'It combines momentum with per-coordinate adaptive scaling (1 / √v̂_t) and decoupled weight decay',
        'It eliminates the need for backpropagation',
        'It guarantees convergence to the global minimum on all nonconvex functions',
      ],
      answer: 1,
      explain: 'Dividing by per-parameter RMS gradient normalizes steep vs. flat directions so progress accelerates along the shallow valley without diverging.',
    },
  ],
  ch05: [
    {
      q: 'A 32×32 input passes through a 5×5 convolution with stride s = 1 and zero-padding p = 2. What is the spatial output size?',
      options: ['28×28', '30×30', '32×32', '34×34'],
      answer: 2,
      explain: 'Using ⌊(n + 2p − k) / s⌋ + 1 = ⌊(32 + 4 − 5) / 1⌋ + 1 = 32 (“same” padding).',
    },
    {
      q: 'What linear-algebraic property lets circular convolution run in O(n log n) time via the FFT?',
      options: [
        'Every circulant matrix is diagonalized by the Discrete Fourier Transform matrix F',
        'Every Toeplitz matrix is orthogonal',
        'Pooling layers are invertible in frequency space',
        'ReLU commutes with the Fourier transform',
      ],
      answer: 0,
      explain: 'Because F C F* = diag(F c), matrix-vector multiplication C x becomes elementwise multiplication in frequency space.',
    },
    {
      q: 'Which statement accurately distinguishes translation equivariance from translation invariance?',
      options: [
        'They are synonyms',
        'Convolution is translation-equivariant (shifting the input shifts the feature map); pooling/global pooling builds approximate invariance',
        'Dense MLPs are naturally translation-equivariant while CNNs are not',
        'Invariance preserves exact pixel coordinates while equivariance discards them',
      ],
      answer: 1,
      explain: 'Equivariance f(T x) = T f(x) preserves spatial alignment for detection/segmentation, while invariance f(T x) = f(x) stabilizes classification.',
    },
  ],
  ch06: [
    {
      q: 'According to the Eckart–Young–Mirsky theorem, what is the exact Frobenius-norm error ‖A − A_k‖_F of the optimal rank-k approximation?',
      options: [
        'σ₁ − σ_k',
        'σ_{k+1}',
        '√(σ²_{k+1} + σ²_{k+2} + ⋯ + σ²_r)',
        'Σ_{i=1}^k σ_i',
      ],
      answer: 2,
      explain: 'The Frobenius error equals the square root of the discarded tail singular-value energy (while the spectral-norm error equals σ_{k+1}).',
    },
    {
      q: 'Why can SVD decompose any rectangular m × n matrix whereas standard eigendecomposition cannot?',
      options: [
        'SVD only uses positive entries',
        'SVD builds separate orthonormal bases U (m×m) and V (n×n) from the symmetric PSD matrices AAᵀ and AᵀA',
        'Eigendecomposition requires integer entries',
        'SVD ignores singular values below 1',
      ],
      answer: 1,
      explain: 'Mapping between ℝⁿ and ℝᵐ requires two orthogonal bases (input right singular vectors V and output left singular vectors U).',
    },
    {
      q: 'How does Multi-Head Latent Attention (MLA) or LoRA leverage low-rank matrix factorization?',
      options: [
        'By replacing all nonlinearities with identity maps',
        'By representing large weight updates or KV caches as products of skinny low-rank factors (r ≪ d), slashing memory and compute',
        'By increasing the condition number of weight matrices',
        'By sorting matrix columns alphabetically',
      ],
      answer: 1,
      explain: 'Factorizing a d×k matrix into rank-r factors cuts storage from d·k to r(d + k), enabling dramatic compression with minimal accuracy loss.',
    },
  ],
  ch07: [
    {
      q: 'Why does scaled dot-product attention divide QKᵀ by √d_k before softmax?',
      options: [
        'To reduce sequence length complexity from O(L²) to O(L)',
        'Because Var(q·k) grows linearly with d_k, and unscaled dot products push softmax into vanishing-gradient saturation',
        'To enforce causal masking of future tokens',
        'To make the attention weights sum to d_k',
      ],
      answer: 1,
      explain: 'Dividing by √d_k keeps logit variance at O(1) regardless of head dimension, preserving healthy gradient flow through softmax.',
    },
    {
      q: 'What makes Rotary Position Embeddings (RoPE) mathematically appealing for long-context Transformers?',
      options: [
        'The inner product (R_m q)ᵀ (R_n k) depends strictly on the relative offset (n − m) via orthogonal 2D block rotations',
        'RoPE eliminates the need for Key and Value projections',
        'RoPE quantizes all tokens to 1 bit',
        'RoPE only works for fixed 512-token windows',
      ],
      answer: 0,
      explain: 'Because rotation matrices satisfy R_mᵀ R_n = R_{n−m}, RoPE injects exact relative position directly into attention scores while preserving vector norms.',
    },
    {
      q: 'Why does random k-fold cross-validation invalidate financial or sequential time-series backtests?',
      options: [
        'Random splits reduce training set size',
        'Future observations leak into training folds, violating temporal causality and inflating simulated performance',
        'Time series cannot be modeled with continuous loss functions',
        'Cross-validation requires at least 100 features',
      ],
      answer: 1,
      explain: 'Autocorrelated financial series require strict chronological / walk-forward splits with causal feature scaling fit only on past data.',
    },
  ],
  ch08: [
    {
      q: 'Maximizing log-likelihood over real data p_data is mathematically equivalent to minimizing:',
      options: [
        'Reverse KL divergence D_KL(q_θ ‖ p_data)',
        'Forward KL divergence D_KL(p_data ‖ q_θ)',
        'Total variation distance',
        'L₁ weight norm',
      ],
      answer: 1,
      explain: 'D_KL(p ‖ q_θ) = −H(p) − E_p[log q_θ(x)], so minimizing forward KL is identical to maximizing expected log-likelihood (mode-covering).',
    },
    {
      q: 'Why does a Variational Autoencoder use the reparameterization trick z = μ + σ ⊙ ε (ε ~ N(0, I))?',
      options: [
        'To remove the KL divergence term from the ELBO',
        'To move stochasticity into an auxiliary input ε so gradients can backpropagate cleanly through μ and σ',
        'To force the decoder to be linear',
        'To convert discrete tokens into images',
      ],
      answer: 1,
      explain: 'Sampling directly from N(μ, σ²) blocks pathwise gradients; expressing z as a deterministic function of (μ, σ, ε) enables low-variance backpropagation.',
    },
    {
      q: 'Why do Rectified Flow Matching models generate high-quality samples in far fewer steps (NFEs) than classic DDPMs?',
      options: [
        'They skip training a neural network entirely',
        'They learn straight-line velocity fields along linear interpolants x_t = (1−t)x₀ + t x₁, allowing large accurate ODE solver steps',
        'They replace continuous latents with k-Means centroids',
        'They require twice as many parameters per step',
      ],
      answer: 1,
      explain: 'Low-curvature trajectories incur minimal discretization error, cutting sampling from hundreds of stochastic steps down to single digits.',
    },
  ],
  ch09: [
    {
      q: 'For an undirected graph Laplacian L = D − A, what does the Fiedler value λ₂ > 0 guarantee?',
      options: [
        'The graph is a complete clique',
        'The graph is connected (has exactly one connected component)',
        'Every node has degree 2',
        'The graph contains no triangles',
      ],
      answer: 1,
      explain: 'The multiplicity of eigenvalue 0 equals the number of connected components; thus λ₂ > 0 if and only if the graph is connected.',
    },
    {
      q: 'In Pearl’s causal DAGs, what happens when you condition on the middle variable Z in a collider X → Z ← Y?',
      options: [
        'It blocks an open confounding path between X and Y',
        'It opens a previously blocked path, inducing spurious correlation between independent causes X and Y',
        'It has no effect on conditional independence',
        'It reverses the causal arrows',
      ],
      answer: 1,
      explain: 'Conditioning on a common effect (collider) creates “explaining away” selection bias (Berkson’s paradox).',
    },
    {
      q: 'What failure mode occurs when too many standard Graph Convolutional Network (GCN) layers are stacked?',
      options: [
        'Under-connectivity of the adjacency matrix',
        'Over-smoothing: repeated neighborhood averaging drives all node embeddings toward an indistinguishable constant subspace',
        'Exact inversion of the graph Laplacian',
        'Exponential growth in graph diameter',
      ],
      answer: 1,
      explain: 'Repeated normalized adjacency multiplication acts like heat diffusion on the graph, washing out local node-specific features.',
    },
  ],
  ch10: [
    {
      q: 'In Linear Programming duality, what does an optimal dual variable (shadow price) y_i* > 0 represent?',
      options: [
        'The number of Simplex iterations required',
        'The marginal improvement in optimal objective value per unit relaxation of constraint i',
        'The slack left unused in constraint i',
        'The worst-case rounding error of the solver',
      ],
      answer: 1,
      explain: 'By strong duality and complementary slackness, non-zero shadow prices identify binding bottlenecks and quantify the value of extra capacity.',
    },
    {
      q: 'An LLM inference server handles λ = 50 requests/sec with average end-to-end latency W = 4.0 seconds. By Little’s Law, how many requests are in flight on average?',
      options: ['12.5', '54', '200', '400'],
      answer: 2,
      explain: 'Little’s Law gives L = λW = 50 × 4.0 = 200 concurrent requests in flight, independent of arrival/service distribution shape.',
    },
    {
      q: 'Why does heavy-tailed LLM generation length degrade M/G/1 queueing latency even at fixed mean throughput and utilization ρ?',
      options: [
        'Pollaczek–Khinchine shows mean wait time W_q scales directly with service-time variance Var(S)',
        'Little’s Law breaks down for non-exponential service times',
        'Higher variance lowers utilization ρ',
        'Long outputs never consume KV cache memory',
      ],
      answer: 0,
      explain: 'W_q = λ(E[S]² + Var(S)) / (2(1−ρ)): high variance from occasional very long generations creates severe head-of-line queueing delays.',
    },
  ],
  ch11: [
    {
      q: 'A rare fault occurs in 0.2% of servers; a detector has 98% sensitivity and 95% specificity. Roughly what fraction of positive alerts are true faults?',
      options: ['~98%', '~50%', '~3.8%', '~0.2%'],
      answer: 2,
      explain: 'Bayes’ rule: (0.98×0.002) / (0.98×0.002 + 0.05×0.998) ≈ 3.78%. When base rates are tiny, false positives overwhelm true positives.',
    },
    {
      q: 'In Random Matrix Theory, what do eigenvalues exceeding the Marchenko–Pastur upper edge λ₊ = σ²(1 + √q)² indicate?',
      options: [
        'Pure i.i.d. white noise',
        'Genuine low-rank signal or structured correlations standing above the noise bulk',
        'A singular covariance matrix with zero rank',
        'Underfitting of a decision tree',
      ],
      answer: 1,
      explain: 'Pure noise covariance eigenvalues concentrate strictly inside [λ₋, λ₊]; spiked outliers above λ₊ isolate statistically real structure.',
    },
    {
      q: 'How does Pearl’s interventional distribution P(Y | do(X = x)) differ from observational P(Y | X = x)?',
      options: [
        'do(X = x) deletes incoming causal arrows into X (graph surgery) to eliminate confounding before evaluating Y',
        'do(X = x) averages over all values of Y',
        'They are identical whenever X and Y are correlated',
        'do(X = x) requires a Gaussian prior on Y',
      ],
      answer: 0,
      explain: 'Observing X = x lets information flow backward through confounders; intervening sets X = x directly, isolating its causal effect.',
    },
  ],
  ch12: [
    {
      q: 'Which statement is logically equivalent to the implication P → Q?',
      options: ['Q → P (converse)', '¬P → ¬Q (inverse)', '¬Q → ¬P (contrapositive)', 'P ∧ ¬Q'],
      answer: 2,
      explain: 'Both P → Q and ¬Q → ¬P evaluate to False only when P is True and Q is False; the converse and inverse are not equivalent.',
    },
    {
      q: 'Under Open-World First-Order Logic, if our only fact is dependsOn(Gateway, AuthDB) = True, what should a sound engine answer for dependsOn(Billing, Cache)?',
      options: ['True', 'False', 'UNKNOWN', 'Raise a contradiction error'],
      answer: 2,
      explain: 'Open-world humility distinguishes provable falsity from absence of evidence, refusing to hallucinate unasserted facts.',
    },
    {
      q: 'In neuro-symbolic RLVR, why is verifier soundness non-negotiable even if the neural proposer’s pass@1 is only 15%?',
      options: [
        'An unsound verifier approves wrong candidates, turning parallel sampling into reward hacking instead of amplification',
        'Sound verifiers automatically make pass@1 equal 100%',
        'Completeness alone prevents false positives',
        'Soundness only matters for natural-language summaries',
      ],
      answer: 0,
      explain: 'With 0 false positives, checking k independent samples amplifies verified success to 1 − (1−p)^k cleanly; any false-positive loophole breaks trust.',
    },
  ],
  ch13: [
    {
      q: 'For 1D explicit FTCS heat diffusion (r = αΔt / Δx² ≤ 1/2), if you halve the spatial grid spacing Δx to double resolution, how must Δt_max change?',
      options: ['Stays the same', 'Halves (1/2×)', 'Shrinks to one quarter (1/4×)', 'Doubles (2×)'],
      answer: 2,
      explain: 'Because Δt_max = Δx² / (2α) scales quadratically with Δx, halving Δx forces 4× smaller explicit time steps.',
    },
    {
      q: 'How do Fourier Neural Operators (FNOs) achieve resolution-invariant PDE learning?',
      options: [
        'By parameterizing integral kernel weights in Fourier frequency space rather than on fixed pixel grids',
        'By training a separate MLP for every mesh node',
        'By discarding all boundary conditions',
        'By restricting PDEs to 1D linear ODEs',
      ],
      answer: 0,
      explain: 'Learning spectral multipliers on low-frequency Fourier modes maps between continuous function spaces, enabling zero-shot super-resolution.',
    },
    {
      q: 'Why does the Feynman–Kac formula help solve very high-dimensional parabolic PDEs (e.g., 100D finance/control)?',
      options: [
        'It eliminates the need for random numbers',
        'It expresses the PDE solution at a point as an SDE Monte Carlo expectation whose convergence O(1/√M) avoids exponential grid growth',
        'It converts every PDE into an algebraic quadratic equation',
        'It requires only 2 spatial grid points per dimension',
      ],
      answer: 1,
      explain: 'Finite-difference grids scale as N^d (curse of dimensionality), whereas Monte Carlo SDE paths evaluate u(x, t) directly in any dimension d.',
    },
  ],
  ch14: [
    {
      q: 'In the Laplace Differential Privacy mechanism M(D) = f(D) + Lap(0, Δf / ε), what happens if you tighten privacy by cutting ε from 5.0 to 0.5?',
      options: [
        'Noise standard deviation shrinks by 10×',
        'Noise standard deviation grows by 10×, trading utility for exponentially stronger privacy',
        'Sensitivity Δf drops to zero',
        'Privacy guarantees become weaker',
      ],
      answer: 1,
      explain: 'Since Std = √2 · Δf / ε, reducing ε by 10× increases noise scale 10× while tightening the worst-case likelihood ratio from e⁵ to e⁰·⁵.',
    },
    {
      q: 'What does the Fairness Impossibility Theorem (Chouldechova / Kleinberg–Mullainathan–Raghavan) prove when two groups have unequal positive base rates?',
      options: [
        'No machine learning model can be trained on demographic data',
        'No imperfect risk score can simultaneously satisfy calibration, equal false-positive rates, and equal false-negative rates across groups',
        'Differential privacy always guarantees equalized odds',
        'Removing protected attributes from features always eliminates disparate impact',
      ],
      answer: 1,
      explain: 'Calibration algebraically couples FPR, FNR, and base-rate odds; when base rates differ, engineering teams must make explicit domain value trade-offs.',
    },
    {
      q: 'Why do 2026 production AI clouds deploy GPU Trusted Execution Environments (TEEs) far more often than Fully Homomorphic Encryption (FHE)?',
      options: [
        'TEEs eliminate all trust in hardware vendors',
        'TEEs run standard PyTorch workloads at 2%–15% overhead versus 100×–10,000× overhead for FHE',
        'FHE cannot encrypt numbers',
        'TEEs require zero cryptographic attestation',
      ],
      answer: 1,
      explain: 'Hardware confidential computing trades chip-vendor trust for near-native GPU speed and full neural-network compatibility.',
    },
  ],
};
