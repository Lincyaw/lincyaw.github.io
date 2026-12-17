/** Everything the home page says about Aoyang Fang and his papers. Each paper's page is its document under papers/<id>/. */

export type Thread = 'incident' | 'testing' | 'agents'
export type Direction = 'llm4se' | 'se4llm'

/** The two directions of the research, and the threads each one holds. */
export const DIRECTIONS: Record<Direction, { label: string, from: string, to: string, says: string, threads: Thread[], now?: string }> = {
  llm4se: {
    label: 'LLM for SE', from: 'LLMs', to: 'Software',
    says: 'Testing large systems, recovering how they are built, and finding why they fail, more and more with LLM agents.',
    threads: ['incident', 'testing'],
  },
  se4llm: {
    label: 'SE for LLM', from: 'Software engineering', to: 'LLMs',
    says: 'Checking how LLM agents reason, step by step, not only what they answer.',
    threads: ['agents'],
    now: 'Now at Tencent Hunyuan; before, at ByteDance, analyzing and monitoring LLM agent trajectories.',
  },
}

export const THREADS: Record<Thread, { label: string, about: string }> = {
  incident: { label: 'Incident management', about: 'Telemetry sampling, root cause analysis, incident triage, benchmarks' },
  testing: { label: 'Testing & analysis', about: 'Graph database testing, cross-language dependency recovery' },
  agents: { label: 'LLM agents', about: 'Step-by-step grading of how agents reason about failures' },
}

export interface Paper {
  id: string
  venue: string
  short: string
  /** When it appeared, as a fractional year: its place on the research map. */
  at: number
  thread: Thread
  title: string
  authors: string
  /** One sentence: the claim the paper's film proves. */
  claim: string
  badge?: string
  links: { label: string, href: string }[]
  /** The film's chapters: where each starts, its name, and its section in the paper's document. */
  chapters: [string, string, string][]
}

export const PAPERS: Paper[] = [
  {
    id: 'specguardbench', venue: "ICLR'27", short: 'SpecGuardBench', at: 2027.0, thread: 'agents',
    title: 'SpecGuardBench: Can Coding Agents Construct Reliable Validation Harnesses from Natural Language Specifications?',
    authors: 'Zhiqing Zhong, Mingyu Chen, Aoyang Fang, Yuzhong Zhang, Haoye Tian, Lionel Briand, Boxi Yu, Pinjia He',
    claim: 'Asked to write the checks for a specification, coding agents copy what the reference code does rather than what the specification says.',
    links: [{ label: 'arXiv', href: 'https://arxiv.org/abs/2610.16870' }, { label: 'Code', href: 'https://github.com/coxhin/SpecGuardBench' }, { label: 'Data', href: 'https://huggingface.co/datasets/coxhin/SpecGuardBench' }],
    chapters: [['0:00', 'Tests pass, the rule breaks', 'tests-pass-the-rule-breaks'], ['0:13', 'An agent writes the checks', 'an-agent-writes-the-checks'], ['0:26', 'Three implementations, one verdict', 'three-implementations-one-verdict'], ['0:39', 'Detection is not faithfulness', 'detection-is-not-faithfulness'], ['0:51', 'Shown the wrong code', 'shown-the-wrong-code']],
  },
  {
    id: 'openrca2', venue: "ICLR'27", short: 'OpenRCA 2.0', at: 2027.0, thread: 'agents',
    title: 'OpenRCA 2.0: From Outcome Labels to Causal Process Supervision',
    authors: "Aoyang Fang, Yifan Yang, Jin'ao Shang, Qisheng Lu, Junjielong Xu, Rui Wang, Songhan Zhang, Yuzhong Zhang, Boxi Yu, Pinjia He",
    claim: "A right root cause is not a right diagnosis. OpenRCA 2.0 grades whether an agent's reasoning follows the fault the way it really spread.",
    links: [{ label: 'arXiv', href: 'https://arxiv.org/abs/2606.27154' }],
    chapters: [['0:00', 'Right answer, skipped step', 'right-answer-skipped-step'], ['0:14', 'The cause is known', 'the-cause-is-known'], ['0:27', 'Following the fault forward', 'following-the-fault-forward'], ['0:45', 'Grading the chain', 'grading-the-chain']],
  },
  {
    id: 'graphweave', venue: "arXiv'26", short: 'GraphWeave', at: 2026.85, thread: 'testing',
    title: 'Uncovering Systematic Blind Spots in Graph Database Testing through Integration and Process-Level Analysis',
    authors: 'Tinghan Li, Aoyang Fang, Longbin Lai, Zifan Xie, Hongbo Zhao, Yu Shao, Ying Zhang, Pinjia He',
    claim: 'Run together, graph-database testers mostly report false positives and duplicates, and many of their tests can never fail because the optimizer gives both queries one plan. GraphWeave filters the first and skips the second, and found 19 confirmed bugs in NeuG.',
    links: [{ label: 'arXiv', href: 'https://arxiv.org/abs/2611.07754' }],
    chapters: [['0:00', 'Four thousand reports', 'four-thousand-reports'], ['0:13', 'Both answers are right', 'both-answers-are-right'], ['0:26', 'Two queries, one plan', 'two-queries-one-plan'], ['0:39', 'Learned rules, skipped pairs', 'learned-rules-skipped-pairs'], ['0:52', 'Nineteen bugs in NeuG', 'nineteen-bugs-in-neug']],
  },
  {
    id: 'rca-trajectories', venue: "arXiv'26", short: 'RCA agent trajectories', at: 2026.62, thread: 'agents',
    title: 'Beyond Fault Localization: A Trajectory-Level Study of LLM Agents for Microservice Root Cause Analysis',
    authors: "Qisheng Lu, Aoyang Fang (co-corresponding), Junjielong Xu, Jin'ao Shang, Songhan Zhang, Yifan Yang, Xiaochuan Yan, Pinjia He",
    claim: 'Across 5,000 trajectories of RCA agents, right answers often rest on broken causal chains; the failures fall into three ways of handling evidence, and guarding against them helps every model.',
    badge: 'Co-corresponding author',
    links: [{ label: 'arXiv', href: 'https://arxiv.org/abs/2608.21310' }],
    chapters: [['0:00', 'It reached the cause, then left', 'it-reached-the-cause-then-left'], ['0:13', 'On the path or off it', 'on-the-path-or-off-it'], ['0:28', 'Three ways to miss', 'three-ways-to-miss'], ['0:44', 'Guarded runs find it', 'guarded-runs-find-it']],
  },
  {
    id: 'gleaner', venue: "ISSTA'26", short: 'Gleaner', at: 2026.3, thread: 'incident',
    title: 'Gleaner: A Semantically-Rich and Efficient Online Sampler for Microservice Diagnostics',
    authors: 'Yifan Yang, Aoyang Fang, Songhan Zhang, Pinjia He',
    claim: 'A trace that looks fine can hide the error in its logs. Gleaner reads traces and logs together, so a small sample keeps what diagnosis needs.',
    badge: 'Direct accept · 90 of 888',
    links: [{ label: 'arXiv', href: 'https://arxiv.org/abs/2604.16810' }],
    chapters: [['0:00', 'A trace that looks fine', 'a-trace-that-looks-fine'], ['0:14', 'Why samplers drop it', 'why-samplers-drop-it'], ['0:27', 'Traces as sets of pairs', 'traces-as-sets-of-pairs'], ['0:46', 'One percent, better diagnosis', 'one-percent-better-diagnosis']],
  },
  {
    id: 'fse26', venue: "FSE'26", short: 'RCA benchmark', at: 2026.0, thread: 'incident',
    title: 'Rethinking the Evaluation of Microservice RCA with a Fault Propagation-Aware Benchmark',
    authors: 'Aoyang Fang, Songhan Zhang, Yifan Yang, Haotong Wu, Junjielong Xu, Xuyang Wang, Rui Wang, Manyi Wang, Qisheng Lu, Pinjia He',
    claim: 'Public benchmarks made RCA look solved. When faults travel, 11 state-of-the-art models find the root cause first 21% of the time.',
    badge: 'Direct accept · 87 of 920',
    links: [{ label: 'PDF', href: 'https://dl.acm.org/doi/pdf/10.1145/3797100' }, { label: 'arXiv', href: 'https://arxiv.org/abs/2510.04711' }, { label: 'Project', href: 'https://operationspai.github.io/revisiting-rca-evaluation/' }],
    chapters: [['0:00', 'Who gets blamed?', 'who-gets-blamed'], ['0:13', 'The shortcut', 'the-shortcut'], ['0:31', 'Faults that travel', 'faults-that-travel'], ['0:46', 'The scores fall', 'the-scores-fall']],
  },
  {
    id: 'dynacausal', venue: "arXiv'25", short: 'DynaCausal', at: 2025.85, thread: 'incident',
    title: 'DynaCausal: Dynamic Causality-Aware Root Cause Analysis for Distributed Microservices',
    authors: 'Songhan Zhang, Aoyang Fang, Yifan Yang, Ruiyi Cheng, Xiaoying Tang, Pinjia He',
    claim: 'The loudest services are often victims. DynaCausal follows a fault upstream over a call graph rebuilt in every time window.',
    links: [{ label: 'arXiv', href: 'https://arxiv.org/abs/2510.22613' }],
    chapters: [['0:00', 'Which service broke?', 'which-service-broke'], ['0:13', 'The loudest are victims', 'the-loudest-are-victims'], ['0:27', 'Follow the fault upstream', 'follow-the-fault-upstream'], ['0:42', 'Where to look first', 'where-to-look-first']],
  },
  {
    id: 'survey', venue: "arXiv'25", short: 'RCA survey', at: 2025.62, thread: 'incident',
    title: 'A Goal-Driven Survey on Root Cause Analysis',
    authors: 'Aoyang Fang, Haowen Yang, Haoze Dong, Qisheng Lu, Junjielong Xu, Pinjia He',
    claim: '135 RCA papers, sorted by the goal they serve, each explain points of an incident. None yet returns its whole propagation path.',
    links: [{ label: 'arXiv', href: 'https://arxiv.org/abs/2510.19593' }],
    chapters: [['0:00', 'One incident, 135 papers', 'one-incident-135-papers'], ['0:15', 'Same data, different goals', 'same-data-different-goals'], ['0:30', 'Sorted by goal', 'sorted-by-goal'], ['0:43', 'Points, not the path', 'points-not-the-path']],
  },
  {
    id: 'triangle', venue: "ASE'25", short: 'Triangle', at: 2025.55, thread: 'incident',
    title: 'Triangle: Empowering Incident Triage with Multi-Agent',
    authors: 'Zhaoyang Yu, Aoyang Fang (co-first), Minghua Ma, Jaskaran Singh Walia, Chaoyun Zhang, Shu Chi, Ze Li, Murali Chintalapati, Xuchao Zhang, Rujia Wang, Chetan Bansal, Saravan Rajmohan, Qingwei Lin, Shenglin Zhang, Dan Pei, Pinjia He',
    claim: 'An incident ticket alone cannot name its owner. One LLM agent per team fetches evidence and votes, so tickets reach the right team in fewer hops.',
    badge: 'Co-first author',
    links: [{ label: 'PDF', href: 'https://profile.aoyangfang.top/assets/publications/ase25/ASE_triangle.pdf' }, { label: 'DOI', href: 'https://doi.org/10.1109/ASE63991.2025.00062' }],
    chapters: [['0:00', 'A ticket nobody owns', 'a-ticket-nobody-owns'], ['0:16', "The answer isn't in the ticket", 'the-answer-isn-t-in-the-ticket'], ['0:24', 'Agents go and look', 'agents-go-and-look'], ['0:44', 'Fewer hops, sooner', 'fewer-hops-sooner']],
  },
  {
    id: 'grev', venue: "ICSE'24", short: 'GRev', at: 2024.3, thread: 'testing',
    title: 'Testing Graph Database Systems via Equivalent Query Rewriting',
    authors: 'Qiuyang Mang, Aoyang Fang (co-first), Boxi Yu, Hanfei Chen, Pinjia He',
    claim: 'Ask a graph database one question many equivalent ways: where the answers disagree, there is a bug. GRev found 22 unknown ones.',
    badge: 'Co-first author',
    links: [{ label: 'DOI', href: 'https://doi.org/10.1145/3597503.3639200' }, { label: 'Code', href: 'https://github.com/CUHK-SE-Group/GRev' }],
    chapters: [['0:00', 'Two answers to one question', 'two-answers-to-one-question'], ['0:10', 'Why testers miss it', 'why-testers-miss-it'], ['0:22', 'The question is a graph', 'the-question-is-a-graph'], ['0:35', 'Same question, many routes', 'same-question-many-routes'], ['0:46', 'Where routes disagree', 'where-routes-disagree']],
  },
  {
    id: 'rpcover', venue: "ASE'23", short: 'RPCover', at: 2023.75, thread: 'testing',
    title: 'RPCover: Recovering gRPC Dependency in Multilingual Projects',
    authors: 'Aoyang Fang, Ruiyu Zhou, Xiaoying Tang, Pinjia He',
    claim: 'Cross-language gRPC calls can be traced from source code alone, by joining both ends of each call through the Protobuf definition they share.',
    badge: 'Distinguished Paper Award, Industry Challenge Track',
    links: [{ label: 'DOI', href: 'https://doi.org/10.1109/ASE56229.2023.00108' }, { label: 'Code', href: 'https://github.com/CUHK-SE-Group/protoc-gen-scip' }],
    chapters: [['0:00', 'A call loses its trail', 'a-call-loses-its-trail'], ['0:12', 'Tracing waits for traffic', 'tracing-waits-for-traffic'], ['0:19', 'The shared blueprint', 'the-shared-blueprint'], ['0:32', 'Every service, one map', 'every-service-one-map'], ['0:43', 'The system, drawn from source', 'the-system-drawn-from-source']],
  },
]

export const NEWS: [string, string][] = [
  ['2026.12', 'SpecGuardBench has been accepted to ICLR 2027! Thanks to my collaborators for building this benchmark with me.'],
  ['2026.12', 'OpenRCA 2.0 has been accepted to ICLR 2027! Many thanks to all my collaborators.'],
  ['2026.11', 'Uncovering Systematic Blind Spots in Graph Database Testing through Integration and Process-Level Analysis is on arXiv; GraphWeave found 19 confirmed bugs in NeuG.'],
  ['2026.10', 'SpecGuardBench: Can Coding Agents Construct Reliable Validation Harnesses from Natural Language Specifications? is on arXiv.'],
  ['2026.08', 'Beyond Fault Localization: A Trajectory-Level Study of LLM Agents for Microservice Root Cause Analysis is on arXiv.'],
  ['2026.06', 'OpenRCA 2.0: From Outcome Labels to Causal Process Supervision is on arXiv.'],
  ['2026.04', 'Gleaner is directly accepted by ISSTA 2026 (90 direct accepts of 888). Congrats to Yifan, whom I mainly advised on this work.'],
  ['2025.12', 'Our fault propagation-aware RCA benchmark is directly accepted by FSE 2026 (87 of 920).'],
  ['2025.10', 'DynaCausal, A Goal-Driven Survey on Root Cause Analysis and our empirical study of SOTA RCA models are on arXiv.'],
  ['2025.09', 'Triangle is directly accepted by ASE 2025.'],
  ['2024.09', 'Artifact Evaluation Committee member of TACAS 2025 and ICSE 2025.'],
  ['2024.09', 'ECOOP 2024 Distinguished Artifact Reviewer Award.'],
]

export const ABOUT: { label: string, summary: string, items: [string, string][] }[] = [
  { label: 'Experience', summary: 'Tencent Hunyuan · ByteDance · MSRA · Shopee', items: [
    ['2026.09–now', 'Research intern, Tencent Hunyuan (Tencent Qingyun Program, 青云计划)'],
    ['2025.08–2026.08', 'Research intern, ByteDance Byte Brain'],
    ['2025.01–2025.05', 'Research intern, Microsoft Research Asia'],
    ['2022.03–2022.09', 'Backend software engineer, Shopee'],
  ] },
  { label: 'Education', summary: 'PhD · MPhil · BSc', items: [
    ['2024.09–now', 'PhD in Computer Science, CUHK-Shenzhen'],
    ['2023.01–2024.07', 'MPhil in Computer Information and Engineering, CUHK-Shenzhen'],
    ['2018.09–2022.06', 'BSc in Computer Science, Harbin Institute of Technology (Shenzhen)'],
  ] },
  { label: 'Honors', summary: 'ECOOP · ASE', items: [
    ['2024.09', 'Distinguished Artifact Reviewer Award, ECOOP'],
    ['2023.09', 'Distinguished Paper Award, ASE Industry Challenge Track'],
  ] },
  { label: 'Service', summary: 'ICSE 2027 Shadow PC · TOSEM · OSDI · ATC …', items: [
    ['Shadow PC', 'ICSE 2027'],
    ['Reviewer', 'TOSEM 2024, TOSEM 2025, TOSEM 2026'],
    ['Artifacts', 'USENIX Security 2025, TACAS 2025, ICSE 2025, ISSRE 2024, ATC 2024, OSDI 2024, ISSTA 2024, ECOOP 2024, TACAS 2024'],
  ] },
  { label: 'Teaching', summary: '5 courses', items: [
    ['2026 Fall', 'TA, CSC4130 Human-Machine Interaction'],
    ['2026 Spring', 'TA, CSC4001 Software Engineering'],
    ['2025 Fall', 'Lead TA, AIE1001 Introduction to AI Programming'],
    ['2025 Fall', 'TA, CSC1001 Programming Methodology'],
    ['2025 Spring', 'TA, CSC4001 Software Engineering'],
  ] },
]

export interface Project { name: string, lang: string, does: string, why: string }

/** Open-source tools I built for my own research and daily work. */
export const PROJECTS: Project[] = [
  {
    name: 'agent-env', lang: 'Go',
    does: 'Kubernetes sandboxes for agentic RL, with warm pools, sidecar execution and a Python SDK.',
    why: 'Agent training waits on environments more than on models; a pool of ready sandboxes keeps rollouts cheap.',
  },
  {
    name: 'agentmesh', lang: 'Rust',
    does: 'Connects Claude Code and Codex sessions across machines with iroh and MCP: one invite, then direct messages and broadcasts.',
    why: 'My agents run on several servers at once; they should talk to each other, not only to me.',
  },
  {
    name: 'ig', lang: 'Rust',
    does: 'Peer-to-peer port forwarding over iroh: reach a machine\'s internal network with no open port or public IP.',
    why: 'Lab machines sit behind NAT; both sides dial out, so nothing needs to be exposed.',
  },
  {
    name: 'presmium', lang: 'TypeScript',
    does: 'One lecture document becomes a website, slides, a notebook and a narrated video. This site is built with it.',
    why: 'A paper should take a minute to grasp and an hour to check; one source keeps every form in sync.',
  },
  {
    name: 'logwatch', lang: 'Go',
    does: 'A single-binary log monitor: tail, multi-line merge, Drain templates, sliding-window alerts and webhooks.',
    why: 'Template mining turns noisy logs into countable events without running a log platform.',
  },
]
