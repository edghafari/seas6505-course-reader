import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { fileURLToPath } from 'url';
import katex from 'katex';
import { parseChapterTex, splitSingleFileTex, escapeHtml } from './latex-parser.mjs';
import { CHAPTER_QUIZZES } from './chapter-quizzes.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SRC_LATEX = path.join(ROOT, 'src', 'latex');
const DIST = path.join(ROOT, 'dist');
const NOTEBOOKS_ZIP_FILENAME = 'SEAS6505_Student_Notebooks.zip';
const FORMULA_SHEET_FILENAME = 'SEAS6505_Formula_and_Notation_Sheet.pdf';
const COURSE_SCHEDULE_FILENAME = 'SEAS6505_Course_Schedule_Spring_2027.pdf';

const LECTURES = [
  {
    num: 1,
    chapters: ['ch01', 'ch02'],
    label: 'Ch. 1–2',
    desc: 'Foundations of AI Engineering, Agent Principles, Data Challenges, Probability Distributions & LLM Evaluation.',
  },
  {
    num: 2,
    chapters: ['ch03'],
    label: 'Ch. 3',
    desc: 'Fitting Functions to Data, Conditioning, GPU Roofline, Double Descent, Matrix-Aware Optimizers & Calibration.',
  },
  {
    num: 3,
    chapters: ['ch04', 'ch05'],
    label: 'Ch. 4–5',
    desc: 'Neural Optimization, Backpropagation, Sparse MoE, Convolutions, Vision Transformers & State Space Models.',
  },
  {
    num: 4,
    chapters: ['ch06', 'ch07'],
    label: 'Ch. 6–7',
    desc: 'Singular Value Decomposition, Low-Rank Compression, Embeddings, Attention, RoPE & Time-Series Models.',
  },
  {
    num: 5,
    chapters: ['ch08', 'ch09'],
    label: 'Ch. 8–9',
    desc: 'Probabilistic Generative Models (VAEs, GANs, Flow Matching) & Graph/Causal AI.',
  },
  {
    num: 6,
    chapters: ['ch10'],
    label: 'Ch. 10',
    desc: 'Operations Research, GPU-Accelerated Linear/Quadratic Solvers, Duality, Game Theory & LLM Serving Queues.',
  },
  {
    num: 7,
    chapters: ['ch11', 'ch12'],
    label: 'Ch. 11–12',
    desc: 'Probability, Causal Inference, Random Matrix Theory, Reinforcement Learning, World Models & Formal Logic.',
  },
  {
    num: 8,
    chapters: ['ch13', 'ch14'],
    label: 'Ch. 13–14',
    desc: 'Scientific Machine Learning (PINNs, Neural Operators) & AI Ethics, Law, and Policy.',
  },
];

const CHAPTER_TOPICS = {
  ch01: { session: 'Lecture 1', topics: 'Agent capabilities, sets & functions, Jagged Frontier, 29.6 GW limits, AIID, EU AI Act, Waves 1–6, 5 Math Pillars' },
  ch02: { session: 'Lecture 1', topics: 'AI categories, MoE KV-cache, TabPFN-3.5, marginalization, likelihood, parametric laws, A/B & hypothesis tests' },
  ch03: { session: 'Lecture 2', topics: 'Normal Equation, collinearity/VIF, H100 Roofline, double descent, Logistic/Softmax, Muon/SOAP, SVMs, Trees, CRPS' },
  ch04: { session: 'Lecture 3', topics: 'Activations (SwiGLU), approximation norms, KL divergence, Glorot/He init, RMSNorm, Backprop, Muon, SAEs' },
  ch05: { session: 'Lecture 3', topics: 'Convolution vs. cross-correlation, Gabor filters, equivariance, Toeplitz matrices, ViTs, DiTs, Mamba-3' },
  ch06: { session: 'Lecture 4', topics: 'SVD geometry, condition number, power iteration, Eckart–Young compression, PCA, LSA, PiSSA/GoRA, MLA' },
  ch07: { session: 'Lecture 4', topics: "Zipf's law, TF-IDF, LDA vs. Discriminant Analysis, Matryoshka embeddings, Attention, RoPE, TimesFM-3" },
  ch08: { session: 'Lecture 5', topics: 'MLE/KL, Normalizing Flows, PixelCNN, VAE ELBO, GMMs/EM, Hopfield/RBMs, GANs, Rectified Flow, dLLMs' },
  ch09: { session: 'Lecture 5', topics: 'Adjacency/Laplacian, classical graph theory, random walks/node2vec, GCN/GAT, GraphRAG, AlphaFold 3, CausalDS' },
  ch10: { session: 'Lecture 6', topics: 'Big-O, Simplex vs. Interior-Point, Calculus of Variations, network flows, CPM, metaheuristics, cuOpt, queueing' },
  ch11: { session: 'Lecture 7', topics: "Bayes' Theorem, do-calculus, Monty Hall, Wigner/Marchenko–Pastur, stochastic processes, Itô, MDPs, V-JEPA 2" },
  ch12: { session: 'Lecture 7', topics: 'Propositional/FOL/probabilistic/fuzzy/temporal logic, quantifier duality, DeepSeek-Prover-V2, IMO Gold, VITAMIN' },
  ch13: { session: 'Lecture 8', topics: 'Heat/Navier–Stokes, FTCS, FEM, Laplace/Fourier, Feynman–Kac Monte Carlo, FNO, Poseidon, Transolver-3, HJB' },
  ch14: { session: 'Lecture 8', topics: 'Trustworthy AI, global/EU/US policy, TEEs vs. FHE, FairSteer, counterfactuals, UK AISI, Constitutional AI, PQC' },
  appendices: { session: 'Reference', topics: 'Revision notes, supplementary sections with exercises, frontier-model reference, worked examples, bibliography' },
};

const PDF_FILENAME = 'SEAS6505_Course_Reader_Dec_2026_Rev14_EXPANDED.pdf';
const BOOK_COVER_FILENAME = 'GWU_SEAS_6505_cover.jpg';
const VIDEO_COVER_FILENAME = 'seas6505-video-cover.jpg';
const YOUTUBE_PLAYLIST_ID = 'PLZO4a0v1d2vE';
const YOUTUBE_PLAYLIST_URL = `https://www.youtube.com/playlist?list=${YOUTUBE_PLAYLIST_ID}`;

const CHAPTER_VIDEOS = {
  ch01: { id: 'Re4fr98ylK8', index: 1, duration: '5:17', title: 'The Jagged Frontier: Unmasking the Math of AI' },
  ch02: { id: 'ia6Z0BGwKpk', index: 2, duration: '8:55', title: 'The Mathematical Shape of Data: Statistics for 2026 AI Engine' },
  ch03: { id: '_rVT_lZihHA', index: 3, duration: '6:14', title: 'The Engine of Learning: Fitting Functions to Data' },
  ch04: { id: 'Jf6qPu8IjD0', index: 4, duration: '8:21', title: 'Navigating the Loss Valley: The Geometry of Neural Training' },
  ch05: { id: '1EcXqZEgXw0', index: 5, duration: '6:40', title: 'The Matrix Mechanics of CNNs: From Inductive Bias to Edge AI' },
  ch06: { id: 'x2hrYToZZiE', index: 6, duration: '6:54', title: 'The Geometry of Compression' },
  ch07: { id: 'PT90nhMBTfQ', index: 7, duration: '6:06', title: 'The Geometry of Meaning: How AI Learned to Read' },
  ch08: { id: '3rBlnnjHwwE', index: 8, duration: '5:37', title: 'The Three Paths to Forging Reality' },
  ch09: { id: '_VSyBCl3s9A', index: 9, duration: '5:17', title: 'The Architecture of Context' },
  ch10: { id: 'D--TaZnYIjI', index: 10, duration: '9:49', title: 'From Prediction to Prescription' },
  ch11: { id: '4cBc16U2sdE', index: 11, duration: '4:20', title: 'The Ladder of Agency' },
  ch12: { id: 'jCkofX2QnQM', index: 12, duration: '6:01', title: 'The Architecture of Certainty: Scaling Formal Logic in AI' },
  ch13: { id: 'EBMTd_-Dby4', index: 13, duration: '6:34', title: 'The PDE Symbiosis: Escaping the Grid' },
  ch14: { id: '2s3_RWCerkA', index: 14, duration: '5:50', title: 'The Anatomy of a Decision' },
};

const GITHUB_REPO = 'edghafari/seas6505-course-reader';
const GITHUB_BRANCH = 'main';
const SRC_NOTEBOOKS = path.join(ROOT, 'notebooks');

const NOTEBOOK_TRACKS = {
  guided: {
    label: 'Guided Walkthrough',
    shortLabel: 'Guided',
    desc: 'Step-by-step interactive tutorial',
  },
  labs: {
    label: 'Practice Lab',
    shortLabel: 'Lab',
    desc: '# TODO exercises, self-check asserts & review questions',
  },
};

const CHAPTER_NOTEBOOKS = {
  ch01: [
    {
      track: 'guided',
      file: 'SEAS6505_Ch01_Math_of_AI_Tour_STUDENT.ipynb',
      title: 'Why Learn the Mathematics of AI?',
      summary: 'Build a tiny digit classifier from scratch and see what linear algebra, calculus, and probability do inside AI.',
    },
    {
      track: 'labs',
      file: 'SEAS6505_Ch01_Why_Math_for_AI_Student.ipynb',
      title: 'Quantitative AI Lab: Scaling Laws & Softmax',
      summary: 'Chinchilla scaling, 6ND FLOPs compute budgeting, numerically stable softmax, and 4 assessment questions.',
    },
  ],
  ch02: [
    {
      track: 'guided',
      file: 'SEAS6505_Ch02_Data_STUDENT.ipynb',
      title: 'Data, Data, Data: Exploration & Distributions',
      summary: 'Compare synthetic vs. real data, inspect empirical distributions, outliers, and data leakage before modeling.',
    },
    {
      track: 'labs',
      file: 'SEAS6505_Ch02_Data_Distributions_AB_Testing_Student.ipynb',
      title: 'Distributions, Model Collapse & A/B Testing Lab',
      summary: 'Recursive model collapse, confidence intervals, pass@k evaluation, A/B power sizing, and p-hacking checks.',
    },
  ],
  ch03: [
    {
      track: 'guided',
      file: 'SEAS6505_Ch03A_Regression_STUDENT.ipynb',
      title: 'Part A: Predicting a Number with Regression',
      summary: 'Linear regression, Normal Equation, gradient descent, Ridge regularization, and train/validation/test splits.',
    },
    {
      track: 'guided',
      file: 'SEAS6505_Ch03B_Classification_STUDENT.ipynb',
      title: 'Part B: Predicting a Category with Classification',
      summary: 'Logistic regression, decision boundaries, confusion matrices, precision/recall, ROC curves, and thresholds.',
    },
    {
      track: 'labs',
      file: 'SEAS6505_Ch03_Fitting_Functions_to_Data_Student.ipynb',
      title: 'Regression, Overfitting, Classification & KV Cache Lab',
      summary: 'Polynomial overfitting, collinearity & Ridge, logistic GD + F1, Llama-3-70B KV cache sizing, and k-Means.',
    },
  ],
  ch04: [
    {
      track: 'guided',
      file: 'SEAS6505_Ch04_Neural_Networks_STUDENT.ipynb',
      title: 'How Neural Networks Learn',
      summary: 'Stacking layers with nonlinear activations, loss landscapes, backpropagation, and optimizer dynamics.',
    },
    {
      track: 'labs',
      file: 'SEAS6505_Ch04_Optimization_Neural_Networks_Student.ipynb',
      title: 'Initialization, AdamW, Backprop & MoE Lab',
      summary: 'He vs. naive 50-layer init, SGD/Momentum/AdamW on ill-conditioned bowls, MLP backprop check, and MoE routing.',
    },
  ],
  ch05: [
    {
      track: 'guided',
      file: 'SEAS6505_Ch05_Convolution_STUDENT.ipynb',
      title: 'Convolutional Neural Networks',
      summary: '1D/2D filtering, translation equivariance, edge detectors, feature maps, pooling, and spatial inductive bias.',
    },
    {
      track: 'labs',
      file: 'SEAS6505_Ch05_Convolutional_Neural_Networks_Student.ipynb',
      title: 'Toeplitz Matrices, DFT Diagonalization & 2D Kernels Lab',
      summary: 'Convolution vs. cross-correlation, Toeplitz matrix form, Circulant FFT diagonalization, and 2D Sobel pooling.',
    },
  ],
  ch06: [
    {
      track: 'guided',
      file: 'SEAS6505_Ch06_SVD_STUDENT.ipynb',
      title: 'Singular Value Decomposition',
      summary: 'Low-rank matrix approximation, energy retention, image compression, PCA, and separating signal from noise.',
    },
    {
      track: 'labs',
      file: 'SEAS6505_Ch06_Singular_Value_Decomposition_Student.ipynb',
      title: 'Geometry, Conditioning, Compression & Randomized SVD Lab',
      summary: 'Geometric SVD action, condition number sensitivity, rank-k compression & tail energy, and Randomized SVD.',
    },
  ],
  ch07: [
    {
      track: 'guided',
      file: 'SEAS6505_Ch07A_Language_STUDENT.ipynb',
      title: 'Part A: How Computers Handle Language',
      summary: 'Tokenization, word embeddings, cosine geometry, semantic analogies, and scaled dot-product attention.',
    },
    {
      track: 'guided',
      file: 'SEAS6505_Ch07B_Forecasting_STUDENT.ipynb',
      title: 'Part B: Forecasting & Avoiding Backtest Pitfalls',
      summary: 'Sequential time-series splits, walk-forward validation, non-stationarity, and financial evaluation traps.',
    },
    {
      track: 'labs',
      file: 'SEAS6505_Ch07_NLP_Embeddings_Transformers_Finance_Student.ipynb',
      title: 'Zipf, BM25, Matryoshka Vectors & Self-Attention Lab',
      summary: 'Attention 1/√d_k saturation, BM25 retrieval, causal self-attention implementation, and Matryoshka truncation.',
    },
  ],
  ch08: [
    {
      track: 'guided',
      file: 'SEAS6505_Ch08_Generative_Models_STUDENT.ipynb',
      title: 'Models That Create',
      summary: 'Sampling from learned distributions, latent spaces, VAEs, denoising trajectories, and likelihood vs. sample quality.',
    },
    {
      track: 'labs',
      file: 'SEAS6505_Ch08_Probabilistic_Generative_Models_Student.ipynb',
      title: 'KL Divergence, VAE ELBO & Discrete Diffusion Lab',
      summary: 'Forward vs. reverse KL mode behavior, VAE ELBO & reparameterization trick, Naive Bayes, and masked diffusion.',
    },
  ],
  ch09: [
    {
      track: 'guided',
      file: 'SEAS6505_Ch09_Graphs_and_Causes_STUDENT.ipynb',
      title: 'Graphs and Causes',
      summary: 'Graph structure, centrality, message passing, structural causal diagrams, and distinguishing correlation from causation.',
    },
    {
      track: 'labs',
      file: 'SEAS6505_Ch09_Graphs_GNNs_GraphRAG_Causality_Student.ipynb',
      title: 'Laplacians, PageRank, GNN Over-Smoothing & Colliders Lab',
      summary: 'Graph Laplacian & Fiedler spectral cut, PageRank iteration, GNN over-smoothing, and Chain/Fork/Collider DAGs.',
    },
  ],
  ch10: [
    {
      track: 'guided',
      file: 'SEAS6505_Ch10_Decisions_STUDENT.ipynb',
      title: 'Making the Best Decision',
      summary: 'Linear programming, feasible regions, constraints, greedy vs. optimal routing, and decision-making under trade-offs.',
    },
    {
      track: 'labs',
      file: 'SEAS6505_Ch10_Operations_Research_Queues_Student.ipynb',
      title: 'LP Duality, Minimax Games & LLM Serving Queues Lab',
      summary: 'Primal/dual LP shadow prices, zero-sum minimax Nash equilibrium, Little’s Law, and M/M/1 & M/G/1 LLM queues.',
    },
  ],
  ch11: [
    {
      track: 'guided',
      file: 'SEAS6505_Ch11A_Uncertainty_STUDENT.ipynb',
      title: 'Part A: Reasoning Under Uncertainty',
      summary: 'Bayes’ Theorem, base-rate neglect, belief updating, conditional independence, and probabilistic inference.',
    },
    {
      track: 'guided',
      file: 'SEAS6505_Ch11B_Signals_and_Learning_STUDENT.ipynb',
      title: 'Part B: Signals, Risk & Learning by Trial and Error',
      summary: 'Stochastic trajectories, noise vs. signal spectra, exploration–exploitation, and sequential reinforcement learning.',
    },
    {
      track: 'labs',
      file: 'SEAS6505_Ch11_Probability_Causality_RMT_WorldModels_Student.ipynb',
      title: 'Bayes, Simpson’s Paradox, Marchenko–Pastur & Bellman Lab',
      summary: 'Base-rate trap, backdoor adjustment, Marchenko–Pastur eigenvalue bulk + outlier spike, Itô’s lemma, and Bellman.',
    },
  ],
  ch12: [
    {
      track: 'guided',
      file: 'SEAS6505_Ch12_Logic_STUDENT.ipynb',
      title: 'Logic, Proof and Checking',
      summary: 'Propositional logic, quantifier order, open-world microservice deduction, and automated SMT verification.',
    },
    {
      track: 'labs',
      file: 'SEAS6505_Ch12_Mathematical_Logic_Formal_Reasoning_Student.ipynb',
      title: 'Truth Tables, FOL Deduction, LTL & RLVR Lab',
      summary: 'Equivalence verifier, forward-chaining FOL open-world engine, LTL safety/liveness checker, and RLVR amplification.',
    },
  ],
  ch13: [
    {
      track: 'guided',
      file: 'SEAS6505_Ch13_Physics_STUDENT.ipynb',
      title: 'AI and the Equations of Physics',
      summary: 'Heat diffusion, numerical time-stepping, physics-informed losses, operator generalization, and sharp-feature limits.',
    },
    {
      track: 'labs',
      file: 'SEAS6505_Ch13_AI_and_PDEs_Student.ipynb',
      title: 'FTCS Stability, FEM, Fourier Kernel & Flow Matching Lab',
      summary: 'FTCS CFL stability blow-up, Crank–Nicolson, 1D FEM stiffness assembly, and 2D Flow Matching continuity ODE.',
    },
  ],
  ch14: [
    {
      track: 'guided',
      file: 'SEAS6505_Ch14_Ethics_STUDENT.ipynb',
      title: 'Fair, Private and Honest AI',
      summary: 'Group fairness trade-offs, differential privacy noise calibration, calibration vs. parity, and audit metrics.',
    },
    {
      track: 'labs',
      file: 'SEAS6505_Ch14_Ethics_Privacy_Fairness_Law_Student.ipynb',
      title: 'Differential Privacy, Fairness Impossibility & Robustness Lab',
      summary: 'Laplace/Gaussian DP, impossibility theorem demo, counterfactual fairness, certified smoothing, and dual-use bounds.',
    },
  ],
};

function getNotebookUrls(nb, rootPrefix) {
  const relPath = `notebooks/${nb.track}/${nb.file}`;
  return {
    colabUrl: `https://colab.research.google.com/github/${GITHUB_REPO}/blob/${GITHUB_BRANCH}/${relPath}`,
    githubUrl: `https://github.com/${GITHUB_REPO}/blob/${GITHUB_BRANCH}/${relPath}`,
    downloadUrl: `${rootPrefix}${relPath}`,
  };
}

function loadNotebookMetadata() {
  const stats = {};
  let total = 0;
  for (const [slug, list] of Object.entries(CHAPTER_NOTEBOOKS)) {
    stats[slug] = list.map((nb) => {
      const fullPath = path.join(SRC_NOTEBOOKS, nb.track, nb.file);
      if (!fs.existsSync(fullPath)) {
        throw new Error(`Missing notebook file for ${slug}: ${fullPath}`);
      }
      const parsed = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
      const cells = Array.isArray(parsed.cells) ? parsed.cells : [];
      const codeCells = cells.filter((c) => c.cell_type === 'code').length;
      total += 1;
      return {
        ...nb,
        cellCount: cells.length,
        codeCells,
      };
    });
  }
  return { byChapter: stats, total };
}

const NOTATION_GUIDE = [
  { sym: String.raw`\vec{x},\, X,\, \vec{\omega},\, \vec{\theta}`, ch: 'All', desc: 'Input feature vector, design/data matrix, and learnable model weights or parameters.' },
  { sym: String.raw`\|\vec{x}\|_p,\, \|A\|_F,\, \|A\|_2`, ch: '3, 4, 6', desc: 'Vector ℓp norm (p = 1, 2, ∞); matrix Frobenius norm vs. spectral norm (largest singular value).' },
  { sym: String.raw`\kappa(A) = \sigma_1 / \sigma_r`, ch: '3, 6, 10', desc: 'Matrix condition number measuring worst-case sensitivity of linear solves Ax = b to perturbations.' },
  { sym: String.raw`\sigma(\cdot)\text{ vs. }\sigma\text{ vs. }\sigma_i`, ch: '2, 3, 4, 6', desc: 'Logistic sigmoid (Ch. 3–4); standard deviation (Ch. 2, 11); i-th singular value (Ch. 6).' },
  { sym: String.raw`\lambda`, ch: '3, 6, 9–11', desc: 'Ridge/LASSO penalty (Ch. 3); eigenvalue or Fiedler value λ₂ (Ch. 6, 9, 11); arrival rate (Ch. 2, 10); dual multiplier (Ch. 10).' },
  { sym: String.raw`L\text{ vs. }\mathcal{L}`, ch: '3, 4, 8–10, 13', desc: 'Loss (Ch. 3–4); likelihood (Ch. 2, 8); graph Laplacian D − A (Ch. 9); Lagrangian (Ch. 10); Laplace transform / operator (Ch. 13).' },
  { sym: String.raw`\nabla f,\, J_f,\, H_f`, ch: '3, 4, 10, 13', desc: 'Gradient vector, Jacobian matrix of first partial derivatives, and Hessian matrix of second partials.' },
  { sym: String.raw`\eta\text{ vs. }\gamma`, ch: '3, 4, 11', desc: 'Optimization learning rate / step size η (Ch. 3–4); reinforcement-learning discount factor γ ∈ [0, 1) (Ch. 11).' },
  { sym: String.raw`P(Y \mid do(X=x))`, ch: '9, 11', desc: 'Pearl’s causal intervention (graph surgery), distinct from observational conditioning P(Y | X = x).' },
  { sym: String.raw`H(P),\, D_{\mathrm{KL}}(P\|Q)`, ch: '3, 4, 8', desc: 'Shannon entropy and asymmetric Kullback–Leibler divergence (always ≥ 0).' },
  { sym: String.raw`Q,\, K,\, V,\, d_k`, ch: '7, 8', desc: 'Transformer query, key, value projections and head dimension scaling dot products by 1/√d_k.' },
  { sym: String.raw`A = U\Sigma V^t`, ch: '6, 9, 10', desc: 'Singular Value Decomposition (Ch. 6); A also denotes graph adjacency matrix (Ch. 9) and LP constraint matrix (Ch. 10).' },
  { sym: String.raw`\forall,\, \exists,\, \neg,\, \to,\, \Box,\, \Diamond`, ch: '12', desc: 'First-order quantifiers, negation, implication, and LTL Always (□ / G) and Eventually (◇ / F).' },
  { sym: String.raw`\partial_t u,\, \Delta u,\, r`, ch: '13', desc: 'Time partial derivative, spatial Laplacian ∇²u, and CFL stability ratio r = αΔt / Δx².' },
  { sym: String.raw`\varepsilon,\, \delta,\, R`, ch: '14', desc: 'Differential privacy budget (ε, δ) (smaller ε = stronger privacy) and randomized-smoothing certified radius R.' },
];

function renderMathInline(tex) {
  return katex.renderToString(tex, { displayMode: false, throwOnError: false, strict: 'ignore' });
}

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    t[i] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function createZipBuffer(entries) {
  const localChunks = [];
  const centralChunks = [];
  let offset = 0;

  for (const { name, data } of entries) {
    const nameBuf = Buffer.from(name, 'utf8');
    const comp = zlib.deflateRawSync(data, { level: 6 });
    const crc = crc32(data);

    const local = Buffer.alloc(30 + nameBuf.length);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6);
    local.writeUInt16LE(8, 8);
    local.writeUInt16LE(0, 10);
    local.writeUInt16LE(0x599f, 12); // 2026-12-31 DOS date
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(comp.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    local.writeUInt16LE(0, 28);
    nameBuf.copy(local, 30);

    localChunks.push(local, comp);

    const central = Buffer.alloc(46 + nameBuf.length);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x0800, 8);
    central.writeUInt16LE(8, 10);
    central.writeUInt16LE(0, 12);
    central.writeUInt16LE(0x599f, 14);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(comp.length, 20);
    central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(nameBuf.length, 28);
    central.writeUInt16LE(0, 30);
    central.writeUInt16LE(0, 32);
    central.writeUInt16LE(0, 34);
    central.writeUInt16LE(0, 36);
    central.writeUInt32LE(0, 38);
    central.writeUInt32LE(offset, 42);
    nameBuf.copy(central, 46);

    centralChunks.push(central);
    offset += local.length + comp.length;
  }

  const centralBuf = Buffer.concat(centralChunks);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localChunks, centralBuf, eocd]);
}

function buildNotebooksZip(notebookMeta) {
  const readmeText = [
    'SEAS 6505: Quantitative Methods in AI — Student Python Colab Notebooks (31 Labs)',
    'GW School of Engineering & Applied Science | Course Reader Rev. 14',
    'Web Reader: https://edghafari.github.io/seas6505-course-reader/',
    '',
    'Folders:',
    '  guided/  — 17 step-by-step Guided Walkthrough tutorials (Ch. 1–14, A/B splits for Ch. 3, 7, 11)',
    '  labs/    — 14 Practice Labs (# TODO coding exercises, assert checks, and 4 review questions each)',
    '',
    'Runtime: Standard free Google Colab CPU runtime or local JupyterLab / VS Code (numpy, matplotlib, networkx).',
    '',
  ].join('\n');

  const entries = [
    { name: 'SEAS6505_Student_Notebooks/README.txt', data: Buffer.from(readmeText, 'utf8') },
  ];

  for (const list of Object.values(notebookMeta.byChapter)) {
    for (const nb of list) {
      const fullPath = path.join(SRC_NOTEBOOKS, nb.track, nb.file);
      entries.push({
        name: `SEAS6505_Student_Notebooks/${nb.track}/${nb.file}`,
        data: fs.readFileSync(fullPath),
      });
    }
  }
  return createZipBuffer(entries);
}

function copyDirSync(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDirSync(s, d);
    else fs.copyFileSync(s, d);
  }
}

function buildSidebar(chapters, activeSlug, rootPrefix) {
  const chMap = new Map(chapters.map((c) => [c.slug, c]));

  const chapterItems = chapters
    .map((c) => {
      const numLabel = c.isAppendix ? 'App' : String(c.chapNum).padStart(2, '0');
      const isCur = activeSlug === c.slug;
      return `<li>
        <a class="nav-item-link${isCur ? ' is-current' : ''}" data-nav-slug="${c.slug}" href="${rootPrefix}chapters/${c.slug}.html">
          <span class="nav-item-num">${numLabel}</span>
          <span class="nav-item-title">${escapeHtml(c.title)}</span>
          <span class="nav-check" aria-hidden="true">✓</span>
        </a>
      </li>`;
    })
    .join('\n');

  const lectureItems = LECTURES.map((lec) => {
    const items = lec.chapters
      .map((slug) => {
        const c = chMap.get(slug);
        if (!c) return '';
        const isCur = activeSlug === c.slug;
        return `<li>
          <a class="nav-item-link${isCur ? ' is-current' : ''}" data-nav-slug="${c.slug}" href="${rootPrefix}chapters/${c.slug}.html">
            <span class="nav-item-num">${String(c.chapNum).padStart(2, '0')}</span>
            <span class="nav-item-title">${escapeHtml(c.title)}</span>
            <span class="nav-check" aria-hidden="true">✓</span>
          </a>
        </li>`;
      })
      .join('\n');
    return `<div class="nav-group-label">Lecture ${lec.num} · ${lec.label}</div>
    <ul class="nav-list">${items}</ul>`;
  }).join('\n');

  const appCh = chMap.get('appendices');
  const lectureAppendix = appCh
    ? `<div class="nav-group-label">Reference Material</div>
      <ul class="nav-list">
        <li>
          <a class="nav-item-link${activeSlug === 'appendices' ? ' is-current' : ''}" data-nav-slug="appendices" href="${rootPrefix}chapters/appendices.html">
            <span class="nav-item-num">App</span>
            <span class="nav-item-title">${escapeHtml(appCh.title)}</span>
            <span class="nav-check" aria-hidden="true">✓</span>
          </a>
        </li>
      </ul>`
    : '';

  return `<aside class="sidebar" id="site-sidebar" aria-label="Course reader navigation">
  <a class="nav-item-link" href="https://edghafari.github.io/">
    <span class="nav-item-num">←</span>
    <span class="nav-item-title">All Courses (Front Page)</span>
  </a>
  <a class="nav-item-link${activeSlug === 'home' ? ' is-current' : ''}" href="${rootPrefix}index.html">
    <span class="nav-item-num">⌂</span>
    <span class="nav-item-title">Course Overview &amp; Syllabus</span>
  </a>
  <a class="nav-item-link${activeSlug === 'visualizers' ? ' is-current' : ''}" href="${rootPrefix}visualizers.html">
    <span class="nav-item-num">∑</span>
    <span class="nav-item-title">Visualizer Studio (14)</span>
  </a>

  <div class="sidebar-progress">
    <div class="sidebar-progress-top">
      <span>Reading Progress</span>
      <span id="sidebar-progress-text">0 / 15 read</span>
    </div>
    <div class="sidebar-progress-bar">
      <div class="sidebar-progress-fill" id="sidebar-progress-fill"></div>
    </div>
  </div>

  <div class="nav-mode-tabs" role="tablist" aria-label="Navigation grouping">
    <button type="button" class="nav-mode-tab is-active" role="tab" aria-selected="true" data-nav-tab="chapters">Chapters</button>
    <button type="button" class="nav-mode-tab" role="tab" aria-selected="false" data-nav-tab="lectures">8 Lectures</button>
  </div>

  <nav id="nav-panel-chapters" aria-label="Chapters list">
    <ul class="nav-list">
      ${chapterItems}
    </ul>
  </nav>

  <nav id="nav-panel-lectures" class="hidden-panel" aria-label="Lectures list">
    ${lectureItems}
    ${lectureAppendix}
  </nav>
</aside>
<div class="sidebar-scrim" id="sidebar-scrim"></div>`;
}

function buildHeader(rootPrefix, crumbLabel) {
  return `<div class="read-progress-track"><div class="read-progress-bar" id="read-progress-bar"></div></div>
<header class="site-header">
  <div class="header-left">
    <button type="button" class="icon-btn mobile-menu-btn" id="mobile-menu-btn" aria-label="Toggle chapter menu" aria-expanded="false">☰</button>
    <a class="brand-link" href="${rootPrefix}index.html">
      <span class="brand-monogram" aria-hidden="true">GW</span>
      <span class="brand-text">
        <span class="brand-course">SEAS 6505</span>
        <span class="brand-school">GW Engineering</span>
      </span>
    </a>
    ${crumbLabel ? `<div class="header-crumb"><span class="header-crumb-sep">/</span><span class="header-crumb-current">${escapeHtml(crumbLabel)}</span></div>` : ''}
  </div>

  <div class="header-actions">
    <button type="button" class="icon-btn search-trigger" data-open-search aria-label="Search course reader">
      <span class="search-trigger-label">
        <span aria-hidden="true">⌕</span>
        <span class="search-trigger-text">Search reader…</span>
      </span>
      <span class="kbd-hint">⌘K</span>
    </button>

    <div class="pe-segmented" role="group" aria-label="Plain-English explanation display mode" title="Control how teal Plain-English explanations appear">
      <button type="button" class="pe-seg-btn is-active" data-pe-btn="standard" title="Standard teal Plain-English sentences">Standard</button>
      <button type="button" class="pe-seg-btn" data-pe-btn="highlight" title="Highlight every Plain-English explanation">Highlight</button>
      <button type="button" class="pe-seg-btn" data-pe-btn="focus" title="Focus on Plain-English intuition; click any dimmed paragraph to reveal">Plain-English</button>
    </div>

    <button type="button" class="icon-btn" data-open-bookmarks title="Bookmarks" aria-label="Open bookmarks">★</button>
    <button type="button" class="icon-btn" data-open-settings title="Reading preferences" aria-label="Open reading settings">Aa</button>
    <button type="button" class="icon-btn" data-theme-toggle title="Toggle light/dark theme" aria-label="Toggle light or dark theme"><span class="theme-icon">☾</span></button>
    <a class="icon-btn pdf-btn" href="${rootPrefix}assets/${PDF_FILENAME}" download title="Download Complete Revision 14 PDF">
      <span aria-hidden="true">↓</span><span class="pdf-label">PDF</span>
    </a>
  </div>
</header>`;
}

function buildModals() {
  return `<!-- Search Modal -->
<div class="modal-backdrop" id="search-modal" role="dialog" aria-modal="true" aria-label="Search course reader">
  <div class="modal-panel">
    <div class="search-input-wrap">
      <span aria-hidden="true">⌕</span>
      <input type="search" id="search-input" class="search-input" placeholder="Search chapters, theorems, models, equations, figures…" autocomplete="off" spellcheck="false">
      <button type="button" class="icon-btn" data-close-modal aria-label="Close search">Esc</button>
    </div>
    <div class="search-results" id="search-results"></div>
    <div class="modal-footer">
      <span>↑↓ navigate · Enter open · Esc close</span>
      <span>14 Chapters + Appendices A–E</span>
    </div>
  </div>
</div>

<!-- Bookmarks Modal -->
<div class="modal-backdrop" id="bookmarks-modal" role="dialog" aria-modal="true" aria-label="Bookmarks">
  <div class="modal-panel drawer-panel">
    <div class="drawer-header">
      <h3>Saved Bookmarks</h3>
      <button type="button" class="icon-btn" data-close-modal aria-label="Close bookmarks">✕</button>
    </div>
    <div class="drawer-body" id="bookmarks-list"></div>
  </div>
</div>

<!-- Reading Preferences Modal -->
<div class="modal-backdrop" id="settings-modal" role="dialog" aria-modal="true" aria-label="Reading preferences">
  <div class="modal-panel drawer-panel">
    <div class="drawer-header">
      <h3>Reading Preferences</h3>
      <button type="button" class="icon-btn" data-close-modal aria-label="Close preferences">✕</button>
    </div>
    <div class="drawer-body">
      <div class="pref-row">
        <div>
          <span class="pref-label">Plain-English Layer</span>
          <span class="pref-sub">Style the 342 teal plain-English explanations</span>
        </div>
        <div class="pe-segmented" style="display:inline-flex">
          <button type="button" class="pe-seg-btn" data-pe-btn="standard">Std</button>
          <button type="button" class="pe-seg-btn" data-pe-btn="highlight">Hi</button>
          <button type="button" class="pe-seg-btn" data-pe-btn="focus">Focus</button>
        </div>
      </div>

      <div class="pref-row">
        <div>
          <span class="pref-label">Text Size</span>
          <span class="pref-sub">Adjust prose &amp; formula comfort</span>
        </div>
        <div style="display:flex;gap:4px">
          <button type="button" class="icon-btn" data-font-size-btn="sm">A-</button>
          <button type="button" class="icon-btn" data-font-size-btn="md">A</button>
          <button type="button" class="icon-btn" data-font-size-btn="lg">A+</button>
        </div>
      </div>

      <div class="pref-row">
        <div>
          <span class="pref-label">Reading Typeface</span>
          <span class="pref-sub">Editorial serif or clean sans-serif</span>
        </div>
        <div style="display:flex;gap:4px">
          <button type="button" class="icon-btn" data-font-family-btn="serif">Serif</button>
          <button type="button" class="icon-btn" data-font-family-btn="sans">Sans</button>
        </div>
      </div>

      <div class="pref-row">
        <div>
          <span class="pref-label">Keyboard Shortcuts</span>
          <span class="pref-sub"><kbd class="kbd-hint">⌘K</kbd> or <kbd class="kbd-hint">/</kbd> search · <kbd class="kbd-hint">[</kbd> <kbd class="kbd-hint">]</kbd> prev/next chapter</span>
        </div>
      </div>
    </div>
  </div>
</div>

<!-- Figure Zoom Lightbox -->
<div class="lightbox-backdrop" id="figure-lightbox" role="dialog" aria-modal="true" aria-label="Figure viewer">
  <div class="lightbox-bar">
    <strong id="lightbox-title">Figure</strong>
    <div style="display:flex;gap:8px;align-items:center">
      <button type="button" class="lightbox-nav-btn" id="lightbox-prev">← Prev</button>
      <button type="button" class="lightbox-nav-btn" id="lightbox-next">Next →</button>
      <button type="button" class="lightbox-nav-btn" id="lightbox-close">✕ Close</button>
    </div>
  </div>
  <div class="lightbox-stage" id="lightbox-stage" title="Click image to toggle 100% zoom">
    <img id="lightbox-img" src="" alt="">
  </div>
  <div class="lightbox-caption" id="lightbox-caption"></div>
</div>`;
}

function buildHtmlShell({
  title,
  description,
  rootPrefix,
  bodyAttrs = '',
  shellClass = '',
  crumbLabel = '',
  sidebarHtml,
  mainHtml,
  tocHtml = '',
  assetHashes = {},
  extraScripts = [],
}) {
  const cssVer = assetHashes.css ? `?v=${assetHashes.css}` : '';
  const jsVer = assetHashes.js ? `?v=${assetHashes.js}` : '';
  const extraScriptsHtml = extraScripts.map((src) => `\n  <script src="${src}" defer></script>`).join('');
  const faviconSvg = encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#033C5A"/><rect x="3" y="3" width="58" height="58" rx="10" fill="none" stroke="#AA9868" stroke-width="3"/><text x="32" y="42" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="26" fill="#FFFFFF">GW</text></svg>'
  );
  return `<!DOCTYPE html>
<html lang="en" data-root="${rootPrefix}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,${faviconSvg}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,600;0,6..72,700;1,6..72,400&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="${rootPrefix}assets/katex/katex.min.css">
  <link rel="stylesheet" href="${rootPrefix}assets/reader.css${cssVer}">
  <script>
    (function(){
      try {
        var t = localStorage.getItem('seas6505_theme');
        if (!t && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) t = 'dark';
        document.documentElement.setAttribute('data-theme', t || 'light');
        document.documentElement.setAttribute('data-pe-mode', localStorage.getItem('seas6505_pe_mode') || 'standard');
        document.documentElement.setAttribute('data-font-size', localStorage.getItem('seas6505_font_size') || 'md');
        document.documentElement.setAttribute('data-font-family', localStorage.getItem('seas6505_font_family') || 'serif');
      } catch(e){}
    })();
  </script>
</head>
<body ${bodyAttrs}>
  ${buildHeader(rootPrefix, crumbLabel)}
  <div class="app-shell${shellClass ? ' ' + shellClass : ''}">
    ${sidebarHtml}
    <main class="main-content" id="main-content">
      ${mainHtml}
      <footer class="site-footer">
        <span>SEAS 6505: Quantitative Methods in AI · Complete Course Reader (December 2026 Edition, Revision 14)</span>
        <span>Edward Ghafari · School of Engineering &amp; Applied Science, The George Washington University</span>
      </footer>
    </main>
    ${tocHtml}
  </div>
  ${buildModals()}
  <script src="${rootPrefix}assets/search-index.js" defer></script>
  <script src="${rootPrefix}assets/reader.js${jsVer}" defer></script>${extraScriptsHtml}
</body>
</html>`;
}

function buildHomePage(chapters, totals, assetHashes, notebookMeta) {
  const chMap = new Map(chapters.map((c) => [c.slug, c]));

  const lectureCards = LECTURES.map((lec) => {
    const pills = lec.chapters
      .map((slug) => {
        const c = chMap.get(slug);
        return `<a class="lecture-ch-pill" href="./chapters/${slug}.html">Ch. ${c.chapNum}: ${escapeHtml(c.title)}</a>`;
      })
      .join('');
    return `<article class="lecture-card">
      <div class="lecture-card-top">
        <span class="lecture-num">Lecture ${lec.num}</span>
        <span class="lecture-chapters-badge">${lec.label}</span>
      </div>
      <p class="lecture-desc">${escapeHtml(lec.desc)}</p>
      <div class="lecture-links">${pills}</div>
    </article>`;
  }).join('\n');

  const tocRows = chapters
    .map((c) => {
      const meta = CHAPTER_TOPICS[c.slug] || { session: '—', topics: '' };
      const video = CHAPTER_VIDEOS[c.slug];
      const notebooks = notebookMeta.byChapter[c.slug] || [];
      const chBadge = c.isAppendix ? 'App.' : `Ch. ${c.chapNum}`;
      const videoLinkHtml = video
        ? `<br><a class="toc-video-link" href="./chapters/${c.slug}.html#chapter-video" title="Watch Chapter ${c.chapNum} video: ${escapeHtml(video.title)}">▶ ${escapeHtml(video.duration)} video</a>`
        : '';
      const notebookLinkHtml = notebooks.length
        ? `<br><a class="toc-notebook-link" href="./chapters/${c.slug}.html#chapter-notebooks" title="Open Chapter ${c.chapNum} Python Colab notebooks">&lt;/&gt; ${notebooks.length} ${notebooks.length === 1 ? 'notebook' : 'notebooks'}</a>`
        : '';
      return `<tr>
        <td><strong>${chBadge}</strong></td>
        <td>
          <a class="toc-chapter-link" href="./chapters/${c.slug}.html">${escapeHtml(c.title)}</a>
          <span class="toc-topics">${escapeHtml(meta.topics)}</span>
        </td>
        <td style="white-space:nowrap">${escapeHtml(meta.session)}</td>
        <td style="white-space:nowrap;font-family:var(--font-mono);font-size:0.8rem">${c.stats.readingMinutes} min · ${c.stats.figures} fig${videoLinkHtml}${notebookLinkHtml}</td>
      </tr>`;
    })
    .join('\n');

  const labsDirRows = chapters
    .filter((c) => !c.isAppendix)
    .map((c) => {
      const nbs = notebookMeta.byChapter[c.slug] || [];
      const guided = nbs.filter((n) => n.track === 'guided');
      const labs = nbs.filter((n) => n.track === 'labs');
      const renderStack = (list) =>
        `<div class="labs-dir-stack">${list
          .map((nb) => {
            const { colabUrl, downloadUrl } = getNotebookUrls(nb, './');
            return `<div class="labs-dir-entry">
              <a class="labs-dir-colab" href="${escapeHtml(colabUrl)}" target="_blank" rel="noopener noreferrer" title="Open ${escapeHtml(nb.title)} in Google Colab">▶ ${escapeHtml(nb.title)}</a>
              <a class="labs-dir-dl" href="${escapeHtml(downloadUrl)}" download="${escapeHtml(nb.file)}" title="Download ${escapeHtml(nb.file)}">↓ .ipynb</a>
            </div>`;
          })
          .join('')}</div>`;
      return `<tr>
        <td><strong><a class="toc-chapter-link" href="./chapters/${c.slug}.html#chapter-notebooks">Ch. ${c.chapNum}</a></strong></td>
        <td>${renderStack(guided)}</td>
        <td>${renderStack(labs)}</td>
      </tr>`;
    })
    .join('\n');

  const notationRows = NOTATION_GUIDE.map(
    (item) => `<tr>
      <td class="notation-sym-cell">${renderMathInline(item.sym)}</td>
      <td style="white-space:nowrap;font-family:var(--font-mono);font-size:0.78rem">${escapeHtml(item.ch)}</td>
      <td>${escapeHtml(item.desc)}</td>
    </tr>`
  ).join('\n');

  const mainHtml = `<div class="home-container">
  <section class="hero-cover" aria-label="SEAS 6505 Course Reader Cover">
    <h1 class="hero-cover-plate">
      <img class="hero-cover-img" src="./assets/${BOOK_COVER_FILENAME}" alt="The George Washington University — SEAS 6505: Quantitative Methods in Artificial Intelligence, Spring 2027, Edward Ghafari, GW School of Engineering &amp; Applied Science" width="1344" height="756" style="display:block;width:100%;max-width:100%;height:auto;">
    </h1>
    <div class="hero-cover-body">
      <div class="hero-edition-kicker">Complete Course Reader · December 2026 Expanded Edition · Revision 14 (31 December 2026)</div>

      <div class="hero-actions">
        <a class="btn-primary" href="./chapters/ch01.html">Start Reading Chapter 1 →</a>
        <a class="btn-ghost-light" href="./visualizers.html">∑ Visualizer Studio (14)</a>
        <a class="btn-ghost-light" href="${YOUTUBE_PLAYLIST_URL}" target="_blank" rel="noopener noreferrer">▶ Video Playlist (14)</a>
        <a class="btn-ghost-light" href="#labs-directory">&lt;/&gt; Python Labs (${notebookMeta.total})</a>
        <a class="btn-ghost-light" href="./assets/${NOTEBOOKS_ZIP_FILENAME}" download>↓ All ${notebookMeta.total} Notebooks (.zip)</a>
        <a class="btn-ghost-light" href="./assets/${FORMULA_SHEET_FILENAME}" download>↓ 2-Page Formula Sheet</a>
        <a class="btn-ghost-light" href="./assets/${COURSE_SCHEDULE_FILENAME}" download>↓ Course Schedule (PDF)</a>
        <button type="button" class="btn-ghost-light" data-open-search>⌕ Search Reader (⌘K)</button>
        <a class="btn-ghost-light" href="./assets/${PDF_FILENAME}" download>↓ Revision 14 PDF</a>
      </div>
    </div>
  </section>

  <section class="home-stats-strip" aria-label="Course reader overview statistics">
    <div class="stat-tile"><div class="stat-tile-num">14 + App.</div><div class="stat-tile-label">Chapters &amp; Appendices A–E</div></div>
    <div class="stat-tile"><div class="stat-tile-num">14 Videos</div><div class="stat-tile-label">Chapter Video Overviews</div></div>
    <div class="stat-tile"><div class="stat-tile-num">${notebookMeta.total} Labs</div><div class="stat-tile-label">Python Colab Notebooks</div></div>
    <div class="stat-tile"><div class="stat-tile-num">${totals.sections}</div><div class="stat-tile-label">Numbered Sections</div></div>
    <div class="stat-tile"><div class="stat-tile-num">${totals.plainBoxes}</div><div class="stat-tile-label">In Plain English Boxes</div></div>
    <div class="stat-tile"><div class="stat-tile-num">${totals.pe}</div><div class="stat-tile-label">Inline Plain-English Guides</div></div>
    <div class="stat-tile"><div class="stat-tile-num">${totals.mathExprs.toLocaleString()}</div><div class="stat-tile-label">Typeset Math Expressions</div></div>
    <div class="stat-tile"><div class="stat-tile-num">${totals.figures}</div><div class="stat-tile-label">Zoomable Figures</div></div>
  </section>

  <section class="home-section">
    <div class="home-section-head">
      <h2 class="home-section-title">How to Use This Course Reader</h2>
    </div>
    <div class="how-to-grid">
      <div class="editorial-card">
        <h3>Expanded Edition (Revision 14)</h3>
        <p>This copy adds a shaded <strong>In Plain English</strong> box at the end of every section (and every supplementary section in Appendix B). Each box is written for readers without a mathematics background: it says what the section is about, walks through each formula, function, or method in everyday language (what it does and why practitioners need it), and ends with an example or analogy.</p>
        <p>The 14-chapter topical sequence follows the GWU SEAS 6505 syllabus (originally structured alongside Hala Nelson, <em>Essential Math for AI</em>, O’Reilly Media, 2023). All prose, derivations, Plain-English guides, interactive visualizers, figures, quizzes, and Python notebooks are original instructor-authored materials.</p>
      </div>
      <div class="editorial-card">
        <h3>Interactive Plain-English Layer</h3>
        <p><span class="pe-text">Sentences printed in this teal color are plain-English explanations woven directly into the text. After each definition, equation, or method, they say what it does, when you would use it, and why it matters.</span></p>
        <p>Use the <strong>Standard / Highlight / Plain-English</strong> toggle in the header to scan both the <strong>${totals.plainBoxes} In Plain English boxes</strong> and <strong>${totals.pe} inline teal guides</strong> first—clicking any dimmed formal paragraph reveals it immediately.</p>
      </div>
    </div>
  </section>

  <section class="home-section" id="lectures">
    <div class="home-section-head">
      <h2 class="home-section-title">Course Structure Across 8 Lectures</h2>
    </div>
    <div class="lecture-grid">
      ${lectureCards}
    </div>
  </section>

  <section class="home-section" id="toc">
    <div class="home-section-head">
      <h2 class="home-section-title">Unified Table of Contents</h2>
    </div>
    <div class="table-scroll">
      <table class="reader-table">
        <thead>
          <tr>
            <th>Ch.</th>
            <th>Chapter Title &amp; Core Mathematical / 2026 Topics</th>
            <th>Session</th>
            <th>Scope</th>
          </tr>
        </thead>
        <tbody>
          ${tocRows}
        </tbody>
      </table>
    </div>
  </section>

  <section class="home-section" id="labs-directory">
    <div class="home-section-head">
      <h2 class="home-section-title">Interactive Python Colab Labs Directory (${notebookMeta.total} Notebooks)</h2>
      <a class="notebook-btn notebook-btn-colab" href="./assets/${NOTEBOOKS_ZIP_FILENAME}" download>↓ Download All ${notebookMeta.total} Notebooks (.zip)</a>
    </div>
    <div class="table-scroll">
      <table class="reader-table">
        <thead>
          <tr>
            <th>Ch.</th>
            <th>Guided Walkthrough (17 Tutorials)</th>
            <th>Practice Lab (14 Exercise &amp; Review Notebooks)</th>
          </tr>
        </thead>
        <tbody>
          ${labsDirRows}
        </tbody>
      </table>
    </div>
  </section>

  <section class="home-section" id="notation-guide">
    <div class="home-section-head">
      <h2 class="home-section-title">Master Notation &amp; Overloaded Symbols Guide</h2>
      <a class="notebook-btn notebook-btn-colab" href="./assets/${FORMULA_SHEET_FILENAME}" download>↓ Download 2-Page Exam Formula Sheet (PDF)</a>
    </div>
    <details class="notation-guide-details" open>
      <summary class="notation-guide-summary">
        <span>Disambiguating shared mathematical symbols across Chapters 1–14</span>
        <span class="chapter-notebooks-meta">15 core symbols · click to collapse</span>
      </summary>
      <div class="notation-guide-body">
        <div class="table-scroll">
          <table class="reader-table">
            <thead>
              <tr>
                <th>Symbol</th>
                <th>Chapters</th>
                <th>Meaning(s) &amp; Disambiguation</th>
              </tr>
            </thead>
            <tbody>
              ${notationRows}
            </tbody>
          </table>
        </div>
      </div>
    </details>
  </section>
</div>`;

  return buildHtmlShell({
    title: 'SEAS 6505: Quantitative Methods in AI — Complete Course Reader (Expanded Edition, Revision 14)',
    description: `GW Engineering SEAS 6505 Complete Course Reader (December 2026 Expanded Edition, Revision 14) by Edward Ghafari — 14 chapters + Appendices A–E with ${totals.plainBoxes} In Plain English companion boxes, inline teal guides, and typeset LaTeX math.`,
    rootPrefix: './',
    bodyAttrs: 'data-chapter="home" data-chapter-title="Course Overview"',
    shellClass: 'is-home',
    crumbLabel: 'Course Overview',
    sidebarHtml: buildSidebar(chapters, 'home', './'),
    mainHtml,
    assetHashes,
  });
}

function buildChapterVideoCard(ch, video) {
  if (!video) return '';
  const watchUrl = `https://www.youtube.com/watch?v=${video.id}&list=${YOUTUBE_PLAYLIST_ID}&index=${video.index}`;
  const fullTitle = `Chapter ${ch.chapNum}: ${video.title}`;
  return `<section class="chapter-video-card" id="chapter-video" aria-label="${escapeHtml(fullTitle)} video overview">
  <div class="chapter-video-header">
    <div class="chapter-video-header-main">
      <span class="chapter-video-badge">Chapter Video</span>
      <span class="chapter-video-title">${escapeHtml(video.title)}</span>
      <span class="chapter-video-duration">${escapeHtml(video.duration)}</span>
    </div>
    <div class="chapter-video-header-actions">
      <a class="chapter-video-ext" href="${escapeHtml(watchUrl)}" target="_blank" rel="noopener noreferrer" title="Open in YouTube">YouTube ↗</a>
      <button type="button" class="chapter-video-toggle" data-video-toggle aria-expanded="true" aria-controls="chapter-video-body-${ch.slug}">Hide</button>
    </div>
  </div>
  <div class="chapter-video-body" id="chapter-video-body-${ch.slug}">
    <div class="chapter-video-stage" data-video-embed data-video-id="${video.id}" data-video-list="${YOUTUBE_PLAYLIST_ID}" data-video-title="${escapeHtml(fullTitle)}">
      <button type="button" class="chapter-video-poster" data-video-play aria-label="Play ${escapeHtml(fullTitle)} (${escapeHtml(video.duration)})">
        <img class="chapter-video-cover" src="../assets/${VIDEO_COVER_FILENAME}" alt="SEAS 6505 Chapter ${ch.chapNum} video overview cover">
        <span class="chapter-video-scrim" aria-hidden="true"></span>
        <span class="chapter-video-play-btn" aria-hidden="true">
          <span class="chapter-video-play-circle">▶</span>
          <span class="chapter-video-play-meta">
            <span class="chapter-video-play-label">Play Chapter ${ch.chapNum} Video</span>
            <span class="chapter-video-play-sub">${escapeHtml(video.duration)} · Embedded Player</span>
          </span>
        </span>
      </button>
    </div>
  </div>
</section>`;
}

function buildChapterNotebooksCard(ch, notebooks) {
  if (!notebooks || !notebooks.length) return '';
  const countLabel = `${notebooks.length} ${notebooks.length === 1 ? 'notebook' : 'notebooks'}`;
  const itemsHtml = notebooks
    .map((nb) => {
      const track = NOTEBOOK_TRACKS[nb.track] || { label: nb.track };
      const { colabUrl, githubUrl, downloadUrl } = getNotebookUrls(nb, '../');
      const ariaTitle = `${nb.title} (${track.label})`;
      return `<article class="notebook-item">
        <div class="notebook-item-grid">
          <div class="notebook-item-info">
            <div class="notebook-item-head">
              <span class="notebook-track-pill is-${escapeHtml(nb.track)}">${escapeHtml(track.label)}</span>
              <span class="notebook-item-cells">${nb.codeCells} code cells · Free Colab CPU</span>
            </div>
            <h3 class="notebook-item-title">${escapeHtml(nb.title)}</h3>
            <p class="notebook-item-summary">${escapeHtml(nb.summary)}</p>
          </div>
          <footer class="notebook-item-actions">
            <a class="notebook-btn notebook-btn-colab" href="${escapeHtml(colabUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Open ${escapeHtml(ariaTitle)} in Google Colab">▶ Open in Colab</a>
            <a class="notebook-btn notebook-btn-download" href="${escapeHtml(downloadUrl)}" download="${escapeHtml(nb.file)}" aria-label="Download ${escapeHtml(ariaTitle)} notebook file">↓ .ipynb</a>
            <a class="notebook-btn notebook-btn-github" href="${escapeHtml(githubUrl)}" target="_blank" rel="noopener noreferrer" aria-label="View ${escapeHtml(ariaTitle)} on GitHub">GitHub ↗</a>
          </footer>
        </div>
      </article>`;
    })
    .join('\n');

  return `<section class="chapter-notebooks-card" id="chapter-notebooks" aria-label="Chapter ${ch.chapNum} Python Lab Notebooks">
  <details class="chapter-notebooks-details" open>
    <summary class="chapter-notebooks-summary">
      <span class="chapter-notebooks-summary-main">
        <span class="chapter-notebooks-chevron" aria-hidden="true">▾</span>
        <span class="chapter-notebooks-badge">Python Labs</span>
        <span class="chapter-notebooks-heading">Chapter ${ch.chapNum} Interactive Colab Notebooks</span>
      </span>
      <span class="chapter-notebooks-meta">${countLabel} · Guided Walkthrough + Practice Lab</span>
    </summary>
    <div class="chapter-notebooks-list">
      ${itemsHtml}
    </div>
  </details>
</section>`;
}

function buildPrintNotebooksHtml(ch, notebooks) {
  if (!notebooks || !notebooks.length) return '';
  const links = notebooks
    .map((nb) => {
      const track = NOTEBOOK_TRACKS[nb.track]?.label || nb.track;
      const { colabUrl } = getNotebookUrls(nb, '../');
      return `<div><strong>${escapeHtml(track)}:</strong> ${escapeHtml(nb.title)} — <a href="${escapeHtml(colabUrl)}">${escapeHtml(colabUrl)}</a></div>`;
    })
    .join('');
  return `<div class="print-only-notebook-link"><strong>&lt;/&gt; Chapter ${ch.chapNum} Python Colab Notebooks:</strong>${links}</div>`;
}

function buildChapterQuizCard(ch, questions) {
  if (!questions || !questions.length) return '';
  const itemsHtml = questions
    .map((item, qIdx) => {
      const name = `quiz-${ch.slug}-q${qIdx}`;
      const optionsHtml = item.options
        .map(
          (opt, oIdx) => `<label class="quiz-option">
            <input type="radio" name="${name}" value="${oIdx}">
            <span>${escapeHtml(opt)}</span>
          </label>`
        )
        .join('\n');
      return `<fieldset class="quiz-q-card" data-answer="${item.answer}" data-explain="${escapeHtml(item.explain)}">
        <legend class="quiz-q-legend">Q${qIdx + 1}. ${escapeHtml(item.q)}</legend>
        <div class="quiz-options">
          ${optionsHtml}
        </div>
        <div class="quiz-feedback" aria-live="polite" hidden></div>
      </fieldset>`;
    })
    .join('\n');

  return `<section class="chapter-quiz-card" id="chapter-quiz" aria-label="Chapter ${ch.chapNum} Quick Self-Check Quiz">
  <div class="chapter-quiz-head">
    <div class="chapter-quiz-head-main">
      <span class="chapter-quiz-badge">Quick Quiz</span>
      <h2 class="chapter-quiz-title">Chapter ${ch.chapNum} Concept Self-Check</h2>
    </div>
    <div class="chapter-quiz-head-actions">
      <span class="quiz-score-pill" id="quiz-score-pill">${questions.length} Questions</span>
      <button type="button" class="quiz-reset-btn" data-quiz-reset>Reset</button>
    </div>
  </div>
  <div class="chapter-quiz-body">
    ${itemsHtml}
  </div>
</section>`;
}

function buildChapterPage(ch, idx, chapters, assetHashes, notebookMeta) {
  const prev = idx > 0 ? chapters[idx - 1] : null;
  const next = idx < chapters.length - 1 ? chapters[idx + 1] : null;
  const meta = CHAPTER_TOPICS[ch.slug] || { session: 'Course Reader' };
  const video = CHAPTER_VIDEOS[ch.slug] || null;
  const notebooks = notebookMeta.byChapter[ch.slug] || [];
  const quiz = CHAPTER_QUIZZES[ch.slug] || [];
  const chLabel = ch.isAppendix ? 'Appendices A–E' : `Chapter ${ch.chapNum}`;

  const hasViz = /^ch\d{2}$/.test(ch.slug);
  const tocVideoItem = video
    ? `<li class="toc-item"><a class="toc-link toc-link-video" href="#chapter-video">▶ Chapter Video (${escapeHtml(video.duration)})</a></li>\n`
    : '';
  const tocNotebookItem = notebooks.length
    ? `<li class="toc-item"><a class="toc-link toc-link-notebooks" href="#chapter-notebooks">&lt;/&gt; Python Notebooks (${notebooks.length})</a></li>\n`
    : '';
  const tocVizItem = hasViz
    ? `<li class="toc-item"><a class="toc-link toc-link-viz" href="#chapter-visualizer">∑ Interactive Visualizer</a></li>\n`
    : '';
  const tocQuizItem = quiz.length
    ? `\n<li class="toc-item"><a class="toc-link toc-link-quiz" href="#chapter-quiz">✓ Quick Self-Check Quiz (${quiz.length})</a></li>`
    : '';

  const tocItems =
    tocVideoItem +
    tocNotebookItem +
    tocVizItem +
    ch.sections
      .map(
        (s) => `<li class="${s.level === 3 ? 'toc-item-sub' : 'toc-item'}">
        <a class="toc-link" href="#${s.id}">${s.num ? `${escapeHtml(s.num)} ` : ''}${escapeHtml(s.title)}</a>
      </li>`
      )
      .join('\n') +
    tocQuizItem;

  const tocHtml = `<aside class="toc-rail" aria-label="On this page">
  <h2 class="toc-heading">On This Page</h2>
  <ul class="toc-list">
    ${tocItems}
  </ul>
  <div class="toc-actions">
    <button type="button" class="icon-btn toc-action-btn" data-complete-toggle>Mark chapter complete</button>
    <button type="button" class="icon-btn toc-action-btn" data-bookmark-current>☆ Bookmark chapter</button>
  </div>
  <div class="toc-meta-stats">
    <div><span class="toc-stat-val">${ch.stats.readingMinutes}m</span> read</div>
    <div><span class="toc-stat-val">${ch.stats.plainBoxes}</span> PE boxes</div>
    <div><span class="toc-stat-val">${ch.stats.figures}</span> figures</div>
    <div><span class="toc-stat-val">${ch.stats.mathExprs}</span> math</div>
  </div>
</aside>`;

  const pagerHtml = `<nav class="chapter-pager" aria-label="Chapter navigation">
  ${
    prev
      ? `<a class="pager-card is-prev" href="./${prev.slug}.html">
          <span class="pager-dir">← Previous</span>
          <span class="pager-title">${prev.isAppendix ? '' : `Ch. ${prev.chapNum}: `}${escapeHtml(prev.title)}</span>
        </a>`
      : `<a class="pager-card is-prev" href="../index.html">
          <span class="pager-dir">← Overview</span>
          <span class="pager-title">Course Syllabus &amp; Table of Contents</span>
        </a>`
  }
  ${
    next
      ? `<a class="pager-card is-next" href="./${next.slug}.html">
          <span class="pager-dir">Next →</span>
          <span class="pager-title">${next.isAppendix ? '' : `Ch. ${next.chapNum}: `}${escapeHtml(next.title)}</span>
        </a>`
      : `<a class="pager-card is-next" href="../index.html">
          <span class="pager-dir">Finish →</span>
          <span class="pager-title">Back to Course Overview</span>
        </a>`
  }
</nav>`;

  const videoCardHtml = buildChapterVideoCard(ch, video);
  const printVideoHtml = video
    ? `<div class="print-only-video-link"><strong>▶ Chapter ${ch.chapNum} Video (${escapeHtml(video.duration)}):</strong> ${escapeHtml(video.title)} — <a href="${escapeHtml(`https://www.youtube.com/watch?v=${video.id}&list=${YOUTUBE_PLAYLIST_ID}&index=${video.index}`)}">https://youtu.be/${escapeHtml(video.id)}</a></div>`
    : '';
  const notebooksCardHtml = buildChapterNotebooksCard(ch, notebooks);
  const printNotebooksHtml = buildPrintNotebooksHtml(ch, notebooks);
  const vizCardHtml = hasViz
    ? `<section class="chapter-viz-card no-print" id="chapter-visualizer" data-chapter-viz="${ch.slug}" aria-label="Interactive chapter visualizer">
  <div class="chapter-viz-header">
    <div class="chapter-viz-header-main">
      <span class="chapter-viz-badge">∑ Interactive Visualizer</span>
      <span class="chapter-viz-title">Loading interactive lab…</span>
    </div>
    <div class="chapter-viz-actions">
      <a class="chapter-viz-studio-btn" href="../visualizers.html">All 14 Labs ↗</a>
      <button type="button" class="chapter-viz-toggle-btn" data-viz-toggle aria-expanded="true">Hide</button>
    </div>
  </div>
  <p class="chapter-viz-sub"></p>
  <div class="chapter-viz-body"></div>
</section>`
    : '';
  const quizCardHtml = buildChapterQuizCard(ch, quiz);

  const mainHtml = `<article class="reader-article">
  <header class="chapter-header">
    <div class="chapter-eyebrow">
      <span>${chLabel}</span>
      <span class="chapter-lecture-tag">${escapeHtml(meta.session)}</span>
      <span class="chapter-readtime">~${ch.stats.readingMinutes} min read · ${ch.stats.wordCount.toLocaleString()} words · ${ch.stats.plainBoxes} Plain-English boxes</span>
    </div>
    <h1 class="chapter-title">${ch.titleHtml}</h1>
    ${
      ch.epigraph
        ? `<blockquote class="chapter-epigraph">${ch.epigraph}${ch.attribution ? `<span class="chapter-epigraph-attr">— ${ch.attribution}</span>` : ''}</blockquote>`
        : ''
    }
    <div class="chapter-header-bar">
      <button type="button" class="icon-btn" data-complete-toggle>Mark chapter complete</button>
      <button type="button" class="icon-btn" data-bookmark-current>☆ Bookmark chapter</button>
      ${hasViz ? '<a class="icon-btn" href="#chapter-visualizer">∑ Visualizer</a>' : ''}
    </div>
  </header>

  ${videoCardHtml}
  ${printVideoHtml}
  ${notebooksCardHtml}
  ${printNotebooksHtml}
  ${vizCardHtml}

  <div class="reader-body">
    ${ch.html}
  </div>

  ${quizCardHtml}

  ${pagerHtml}
</article>`;

  const pageHeadingLabel = ch.isAppendix ? ch.title : `${chLabel}: ${ch.title}`;

  return buildHtmlShell({
    title: `${pageHeadingLabel} — SEAS 6505 Course Reader`,
    description: `${pageHeadingLabel} from SEAS 6505: Quantitative Methods in AI (December 2026 Expanded Edition, Revision 14).`,
    rootPrefix: '../',
    bodyAttrs: `data-chapter="${ch.slug}" data-chapter-title="${escapeHtml(ch.title)}" data-chapter-label="${escapeHtml(chLabel)}"`,
    crumbLabel: pageHeadingLabel,
    sidebarHtml: buildSidebar(chapters, ch.slug, '../'),
    mainHtml,
    tocHtml,
    assetHashes,
    extraScripts: hasViz ? [`../assets/visualizers.js?v=${assetHashes.viz}`] : [],
  });
}

function buildVisualizersPage(chapters, assetHashes) {
  const mainHtml = `<div class="home-container" id="viz-studio">
  <section class="home-section">
    <div class="home-section-head">
      <h1 class="home-section-title" style="font-size:1.8rem">∑ SEAS 6505 Quantitative AI Visualizer Studio (14 Live SVG Labs)</h1>
    </div>
    <p class="home-section-sub">Experiment interactively with the core mathematical concepts across all 14 chapters — every visualizer below is also embedded directly inside its corresponding chapter.</p>
    <div class="sim-tabs" role="tablist" aria-label="Filter visualizers by topic" style="margin-bottom:16px">
      <button type="button" class="sim-tab is-active" data-viz-filter="all">All 14 Chapters</button>
      <button type="button" class="sim-tab" data-viz-filter="core">Foundations, Stats &amp; SVD (4)</button>
      <button type="button" class="sim-tab" data-viz-filter="deep">Deep Learning, CNN, NLP &amp; VAE (4)</button>
      <button type="button" class="sim-tab" data-viz-filter="systems">Graphs, OR, Markov, Logic, PDE &amp; DP (6)</button>
    </div>
    <div class="calc-grid" id="viz-studio-grid"></div>
  </section>
</div>`;
  return buildHtmlShell({
    title: 'Quantitative AI Visualizer Studio (14 Labs) — SEAS 6505 Course Reader',
    description: 'Interactive in-browser SVG labs for all 14 chapters of SEAS 6505: Quantitative Methods in AI.',
    rootPrefix: './',
    bodyAttrs: 'data-chapter="visualizers" data-chapter-title="Visualizer Studio"',
    shellClass: 'is-home',
    crumbLabel: 'Visualizer Studio (14)',
    sidebarHtml: buildSidebar(chapters, 'visualizers', './'),
    mainHtml,
    assetHashes,
    extraScripts: [`./assets/visualizers.js?v=${assetHashes.viz}`],
  });
}

function main() {
  const startTime = Date.now();
  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(path.join(DIST, 'chapters'), { recursive: true });
  fs.mkdirSync(path.join(DIST, 'assets', 'katex'), { recursive: true });

  // 0. Load and validate all chapter Python notebooks
  const notebookMeta = loadNotebookMetadata();

  // 1. Parse all 14 chapters + Appendices A–E from the single-file EXPANDED LaTeX source
  const singleFile = path.join(SRC_LATEX, 'SEAS6505_Reader_Rev14_EXPANDED.tex');
  const fullTex = fs.readFileSync(singleFile, 'utf8');
  const parts = splitSingleFileTex(fullTex);

  const allLabels = {};
  const chapters = parts.map((part) => {
    const parsed = parseChapterTex(part.tex, part);
    Object.assign(allLabels, parsed.labels);
    return parsed;
  });

  // 2. Pass 2: resolve all [[REF:label]] cross-references
  let unresolvedRefs = 0;
  for (const ch of chapters) {
    ch.html = ch.html.replace(/\[\[REF:([^\]]+)\]\]/g, (_, lbl) => {
      const target = allLabels[lbl];
      if (!target) {
        console.error(`Unresolved reference \\ref{${lbl}} in ${ch.slug}`);
        unresolvedRefs++;
        return lbl;
      }
      const href = target.chapterSlug === ch.slug ? `#${target.id}` : `./${target.chapterSlug}.html#${target.id}`;
      return `<a class="xref" href="${href}">${target.num}</a>`;
    });
  }
  if (unresolvedRefs > 0) {
    throw new Error(`Build aborted: ${unresolvedRefs} unresolved cross-references.`);
  }

  // 3. Validate zero stray LaTeX commands
  for (const ch of chapters) {
    const stripped = ch.html
      .replace(/data-latex="[^"]*"/g, '')
      .replace(/<annotation[^>]*>[\s\S]*?<\/annotation>/g, '');
    const stray = stripped.match(/\\[a-zA-Z]{2,}/);
    if (stray) {
      throw new Error(`Stray LaTeX command ${stray[0]} found in ${ch.slug}`);
    }
  }

  // 4. Compute totals & build search index
  const totals = chapters.reduce(
    (a, c) => ({
      words: a.words + c.stats.wordCount,
      sections: a.sections + c.stats.sections,
      equations: a.equations + c.stats.equations,
      mathExprs: a.mathExprs + c.stats.mathExprs,
      figures: a.figures + c.stats.figures,
      tables: a.tables + c.stats.tables,
      updates: a.updates + c.stats.updates,
      plainBoxes: a.plainBoxes + c.stats.plainBoxes,
      exercises: a.exercises + c.stats.exercises,
      pe: a.pe + c.stats.plainEnglish,
    }),
    { words: 0, sections: 0, equations: 0, mathExprs: 0, figures: 0, tables: 0, updates: 0, plainBoxes: 0, exercises: 0, pe: 0 }
  );

  const searchIndex = [];
  for (const ch of chapters) {
    const chLabel = ch.isAppendix ? 'App.' : `Ch. ${ch.chapNum}`;
    for (const s of ch.sections) {
      const cleanText = s.text.replace(/\[\[REF:([^\]]+)\]\]/g, (_, lbl) => allLabels[lbl]?.num || lbl);
      searchIndex.push({
        slug: ch.slug,
        chLabel,
        sectionNum: s.num,
        title: s.title,
        id: s.id,
        text: cleanText.slice(0, 3200),
      });
    }
  }

  // 5. Copy static assets (CSS, JS, KaTeX CSS & fonts, figures, PDF, Formula Sheet, notebooks)
  const cssPath = path.join(ROOT, 'src', 'styles', 'reader.css');
  const jsPath = path.join(ROOT, 'src', 'client', 'reader.js');
  const vizPath = path.join(ROOT, 'src', 'client', 'visualizers.js');
  const cssBuf = fs.readFileSync(cssPath);
  const jsBuf = fs.readFileSync(jsPath);
  const vizBuf = fs.readFileSync(vizPath);
  const assetHashes = {
    css: crypto.createHash('sha256').update(cssBuf).digest('hex').slice(0, 8),
    js: crypto.createHash('sha256').update(jsBuf).digest('hex').slice(0, 8),
    viz: crypto.createHash('sha256').update(vizBuf).digest('hex').slice(0, 8),
  };
  fs.writeFileSync(path.join(DIST, 'assets', 'reader.css'), cssBuf);
  fs.writeFileSync(path.join(DIST, 'assets', 'reader.js'), jsBuf);
  fs.writeFileSync(path.join(DIST, 'assets', 'visualizers.js'), vizBuf);
  const katexDist = path.join(ROOT, 'node_modules', 'katex', 'dist');
  fs.copyFileSync(path.join(katexDist, 'katex.min.css'), path.join(DIST, 'assets', 'katex', 'katex.min.css'));
  copyDirSync(path.join(katexDist, 'fonts'), path.join(DIST, 'assets', 'katex', 'fonts'));
  copyDirSync(path.join(SRC_LATEX, 'fig'), path.join(DIST, 'fig'));
  if (fs.existsSync(SRC_NOTEBOOKS)) {
    copyDirSync(SRC_NOTEBOOKS, path.join(DIST, 'notebooks'));
    const zipBuf = buildNotebooksZip(notebookMeta);
    fs.writeFileSync(path.join(DIST, 'assets', NOTEBOOKS_ZIP_FILENAME), zipBuf);
  }
  const pdfSrc = path.join(ROOT, 'src', 'assets', PDF_FILENAME);
  if (fs.existsSync(pdfSrc)) {
    fs.copyFileSync(pdfSrc, path.join(DIST, 'assets', PDF_FILENAME));
  }
  const formulaSrc = path.join(ROOT, 'src', 'assets', FORMULA_SHEET_FILENAME);
  if (fs.existsSync(formulaSrc)) {
    fs.copyFileSync(formulaSrc, path.join(DIST, 'assets', FORMULA_SHEET_FILENAME));
  }
  const scheduleSrc = path.join(ROOT, 'src', 'assets', COURSE_SCHEDULE_FILENAME);
  if (fs.existsSync(scheduleSrc)) {
    fs.copyFileSync(scheduleSrc, path.join(DIST, 'assets', COURSE_SCHEDULE_FILENAME));
  }
  const bookCoverSrc = path.join(ROOT, 'src', 'assets', BOOK_COVER_FILENAME);
  if (fs.existsSync(bookCoverSrc)) {
    fs.copyFileSync(bookCoverSrc, path.join(DIST, 'assets', BOOK_COVER_FILENAME));
  }
  const coverSrc = path.join(ROOT, 'src', 'assets', VIDEO_COVER_FILENAME);
  if (fs.existsSync(coverSrc)) {
    fs.copyFileSync(coverSrc, path.join(DIST, 'assets', VIDEO_COVER_FILENAME));
  }
  const searchJson = JSON.stringify(searchIndex);
  fs.writeFileSync(path.join(DIST, 'assets', 'search-index.json'), searchJson);
  fs.writeFileSync(path.join(DIST, 'assets', 'search-index.js'), `window.SEAS6505_SEARCH_INDEX=${searchJson};`);
  fs.writeFileSync(path.join(DIST, '.nojekyll'), '');

  // 6. Emit HTML pages
  fs.writeFileSync(path.join(DIST, 'index.html'), buildHomePage(chapters, totals, assetHashes, notebookMeta), 'utf8');
  fs.writeFileSync(path.join(DIST, 'visualizers.html'), buildVisualizersPage(chapters, assetHashes), 'utf8');
  chapters.forEach((ch, idx) => {
    const html = buildChapterPage(ch, idx, chapters, assetHashes, notebookMeta);
    fs.writeFileSync(path.join(DIST, 'chapters', `${ch.slug}.html`), html, 'utf8');
  });

  const elapsed = Date.now() - startTime;
  const totalQuizQs = Object.values(CHAPTER_QUIZZES).reduce((s, q) => s + q.length, 0);
  console.log(`Built SEAS 6505 Course Reader (EXPANDED) in ${elapsed}ms -> dist/`);
  console.log(
    `Pages: ${chapters.length + 1} | Words: ${totals.words.toLocaleString()} | Sections: ${totals.sections} | Math: ${totals.mathExprs} (${totals.equations} numbered) | Figures: ${totals.figures} | Notebooks: ${notebookMeta.total} | Quizzes: ${totalQuizQs} | Updates: ${totals.updates} | Plain-English Boxes: ${totals.plainBoxes} | Inline PE: ${totals.pe}`
  );
}

main();
