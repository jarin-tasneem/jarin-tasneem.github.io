// All site content lives here. Edit this file, then run `npm run build`.
// Text is plain (no HTML): the build escapes it.

export const site = {
  name: 'Jarin Tasneem',
  // Set this to the live address once deployed (e.g. 'https://jarintasneem.github.io').
  // When set, pages get canonical URLs and the build writes sitemap.xml.
  siteUrl: 'https://jarin-tasneem.github.io',
  email: 'jarintasneem248@gmail.com',
  scholar: 'https://scholar.google.com/citations?user=Gl9Eti8AAAAJ&hl=en',
  github: 'https://github.com/madnimba',
  location: 'Dhaka, Bangladesh',
  // Portrait: files live in src/static/.
  photo: 'portrait-head.jpg',
  photoCaption: 'Presenting my poster at AAAI-26 in Singapore.',
  highlight: {
    title: 'Generation Google Scholar, Asia-Pacific 2024',
    text: 'The only woman from Bangladesh to receive the Generation Google Scholarship in 2024.',
  },
  title: 'PhD Aspirant · Lecturer, BRAC University, Bangladesh',
  interests: ['Security and privacy of systems', 'Trustworthy AI'],
  description:
    'Jarin Tasneem is a PhD aspirant and Lecturer at BRAC University, Bangladesh, researching security and privacy of systems and trustworthy AI, working on Byzantine attacks and defenses in federated learning and on the security of LLM agent systems.',
  lede:
    'I study how federated learning systems and LLM agents fail when some of the parties they rely on are adversarial, and how to defend them.',
  roles: [
    { title: 'Predoctoral Research Fellow', org: 'Fatima Fellowship for Global AI Research' },
    { title: 'Lecturer', org: 'BRAC University' },
    { title: 'B.Sc. in Computer Science and Engineering', org: 'BUET, 2026' },
  ],
  bio: [
    'I work on the security and privacy of systems and on trustworthy AI. I am drawn to the point where a system’s assumptions about its participants stop holding: a party in a federation that corrupts what it shares, a client that fakes the drift a server is built to absorb, an agent whose permission is revoked while it is still reasoning. My work finds these failures, measures how much damage they do, and builds defenses against them.',
    'I completed my B.Sc. in Computer Science and Engineering at Bangladesh University of Engineering and Technology (BUET) in June 2026 with a CGPA of 3.95/4.00, advised by Dr. Muhammad Abdullah Adnan. My undergraduate research on Byzantine attacks against vertical federated learning was published at AAAI-26, where I presented it at the Undergraduate Consortium. In 2025 I was a UIUC+ research intern with Prof. Darko Marinov at the University of Illinois Urbana-Champaign, working on semantics-preserving code refactoring.',
    'I am now a Predoctoral Research Fellow with the Fatima Fellowship for Global AI Research, working with Kaveh Samiee on attacks and defenses for drift-adaptive federated learning in healthcare. I am also a full-time Lecturer at BRAC University, where I teach compiler design, machine learning and artificial intelligence, and mentor undergraduate researchers.',
  ],
  statement: [
    'My research asks what happens to learning systems when the parties they depend on cannot be trusted. Modern AI is increasingly assembled from many participants: data holders in a federation, clients whose data shifts over time, agents that call tools and talk to one another. Each participant is a new point of failure.',
    'I study these failures from both sides: as an attacker, to measure how much damage a single adversary can do, and as a defender, to build mechanisms that limit it.',
  ],
};

export const thrusts = [
  {
    id: 'federated-learning',
    title: 'Byzantine robustness in federated learning',
    summary:
      'Federated learning keeps data local, but its guarantees assume honest participants. I study what a single malicious participant can do: in vertical federated learning, where parties hold different features of the same samples, by poisoning the association between views; and in drift-adaptive federated learning, by exploiting the server’s trust in what clients report.',
  },
  {
    id: 'agent-security',
    title: 'Security of LLM agent systems',
    summary:
      'As LLM agents act through tools, protocol servers and one another, classic systems-security problems return in new forms: check-then-act races widened by model reasoning time, and adversaries that steer a group’s decision by controlling only when messages are delivered.',
  },
  {
    id: 'reliable-reasoning',
    title: 'Reliable reasoning in language models',
    summary:
      'Trustworthy AI also needs models that can catch their own mistakes. For mathematical reasoning in Bengali, a lower-resource language, I study post-training pipelines that split reasoning into generation, verification and refinement.',
  },
];

// status: 'published' | 'review' | 'preprint' | 'progress'
export const papers = [
  {
    slug: 'breaking-cross-view-associations',
    title: 'Breaking Cross-View Associations: Byzantine Model Poisoning Attack against Vertical Federated Learning',
    short: 'Breaking Cross-View Associations',
    authors: ['J. Tasneem'],
    status: 'published',
    venue: 'AAAI-26 Undergraduate Consortium',
    venueFull: 'Proceedings of the AAAI Conference on Artificial Intelligence, vol. 40, no. 48',
    year: 2026,
    thrust: 'federated-learning',
    links: [{ label: 'Paper (DOI)', href: 'https://doi.org/10.1609/aaai.v40i48.42327' }],
    keywords: ['Vertical federated learning', 'Byzantine attacks', 'Model poisoning', 'Feature-space corruption'],
    context:
      'Undergraduate research at BUET, supervised by Dr. Muhammad Abdullah Adnan. Presented as a poster and an audience talk at the AAAI-26 Undergraduate Consortium.',
    tldr:
      'A single malicious participant can sharply reduce a vertical federated learning system’s inference accuracy by corrupting its feature space and breaking cross-view associations.',
    bib: `@inproceedings{tasneem2026breaking,
  title     = {Breaking Cross-View Associations: Byzantine Model Poisoning
               Attack against Vertical Federated Learning},
  author    = {Tasneem, Jarin},
  booktitle = {Proceedings of the AAAI Conference on Artificial Intelligence},
  volume    = {40},
  number    = {48},
  year      = {2026},
  doi       = {10.1609/aaai.v40i48.42327}
}`,
    abstract: [
      'Federated learning (FL) has rapidly emerged as a pivotal framework for cross-silo collaborative training while keeping sensitive data localized, driven by growing data volumes and major privacy concerns. Within this paradigm, vertical federated learning (VFL) enables collaboration among parties holding different features of the same sample space, powering tasks like fraud detection, medical diagnosis, and credit scoring. However, the participation of multiple entities creates new vulnerabilities to malicious interference. One critical yet underexplored threat in VFL is the Byzantine poisoning attack, where an adversary intentionally corrupts training to degrade overall model performance. This work reveals a practical vulnerability showing how a single malicious participant can significantly reduce inference accuracy in a VFL system by breaking cross-view association through feature-space corruption. Our findings emphasize the urgent need for robust, VFL-specific defenses to ensure reliability in collaborative, cross-silo AI systems.',
    ],
    caption:
      'Schematic. In honest training, the features that Party A and Party B hold for each sample stay associated across views. The malicious party corrupts its feature space, breaking the cross-view association the joint model learns from.',
    results: [],
  },
  {
    slug: 'latent-cluster-reassignment',
    title: 'Poisoning Cross-View Correspondence in Vertical Federated Learning via Consistent Latent-Cluster Reassignment',
    short: 'Consistent Latent-Cluster Reassignment',
    authors: ['J. Tasneem', 'M. A. Adnan'],
    status: 'review',
    venue: 'Under review at ICLR 2027',
    year: 2026,
    thrust: 'federated-learning',
    links: [{ label: 'OpenReview', href: 'https://openreview.net/pdf?id=VeebM1PbSx' }],
    keywords: ['Vertical federated learning', 'Untargeted poisoning', 'Byzantine attacks', 'Mitigation'],
    context: 'Follow-up to the AAAI-26 paper; undergraduate research at BUET.',
    tldr:
      'Consistent latent-cluster reassignment poisons cross-view correspondence during training, so the global model fails on clean, aligned data. A reference-guided mitigation recovers much of the loss.',
    abstract: [
      'Vertical Federated Learning (VFL) is a privacy-preserving collaborative training paradigm in which participants holding disjoint feature sets over a shared sample space jointly train a global model without exposing raw data. Although VFL security has attracted growing research interest, the literature remains heavily skewed toward targeted threats, particularly backdoor and reconstruction attacks. Byzantine attacks, a family of untargeted poisoning threats that degrade global model accuracy, have been extensively studied in horizontal federated learning but remain largely unexplored in the vertical setting. This gap is especially consequential: the classical two-party design of many VFL systems allows a single compromised passive party to unilaterally destabilize the entire system. In this paper, we introduce a novel Byzantine attack strategy for vertical settings that performs consistent cluster-based swapping, constructing a poisoned cross-view association during training. The global model gets corrupted and catastrophically fails on clean, correctly aligned data at inference time. We further introduce a reference-guided mitigation that combines attribution and representation replacement, demonstrating substantial recovery under the evaluated trusted-data assumptions. Our findings establish untargeted Byzantine attacks as a real, underappreciated availability threat to VFL and motivate robustness mechanisms tailored to its unique cross-view learning dynamics.',
    ],
    caption:
      'Schematic. During training, the compromised passive party swaps representations between clusters consistently, so the model learns a poisoned pairing between views. At inference, clean and correctly aligned data no longer matches what the model learned.',
    results: [],
  },
  {
    slug: 'gonit-agent',
    title: 'Gonit Agent: A Multi-Agent Post-Training Framework for Advanced Bengali Mathematical Reasoning',
    short: 'Gonit Agent',
    authors: ['J. Tasneem', 'S. Pandit'],
    status: 'review',
    venue: 'Under review at TMLR',
    year: 2026,
    thrust: 'reliable-reasoning',
    links: [],
    keywords: ['Mathematical reasoning', 'Bengali', 'Multi-agent LLMs', 'LoRA', 'DPO', 'Post-training'],
    tldr:
      'Generator, verifier and refiner LoRA adapters on one shared 7B backbone, trained from tree-structured rollouts, raise Bengali math accuracy by more than ten points.',
    abstract: [
      'Bengali math-reasoning models still trail English models of similar size, and single-pass generation gives them no way to catch their own errors. We present Gonit-Agent, a post-training pipeline built on GanitLLM. It splits reasoning into three roles (generator, verifier, and refiner), each trained as a separate LoRA adapter on one shared 7B backbone. Training data is produced automatically: tree-structured rollouts are scored by exact-match final answers, and credit flows backward from leaf correctness to earlier verifier and generator decisions. These scored trajectories provide fine-tuning data for all three roles and DPO preference pairs for the verifier and refiner.',
      'On a Bengali translation of MGSM and on a held-out Somadhan test set, Gonit-Agent raises accuracy from 61.2% to 72.8% and from 48.5% to 59.1%, respectively. It outperforms self-consistency with 8 samples at the same inference cost by 4.3 points. Ablations show the verifier contributes most of the gain: removing it costs 7.9 points, while removing the refiner costs 2.6. The adapters add only 1.4% to the parameter count. We release code, adapters, and 38K valued trajectories.',
    ],
    caption:
      'Schematic. Generator, verifier and refiner are separate LoRA adapters on one shared 7B backbone. Training data comes from tree-structured rollouts scored by exact-match final answers, with credit flowing back to earlier decisions.',
    results: [
      {
        type: 'bars',
        title: 'Accuracy (%)',
        max: 100,
        groups: [
          { label: 'Bengali MGSM', rows: [{ label: 'Baseline', value: 61.2 }, { label: 'Gonit-Agent', value: 72.8, accent: true }] },
          { label: 'Somadhan (held-out)', rows: [{ label: 'Baseline', value: 48.5 }, { label: 'Gonit-Agent', value: 59.1, accent: true }] },
        ],
      },
      {
        type: 'bars',
        title: 'Ablation: accuracy lost when a role is removed (points)',
        max: 10,
        groups: [
          { label: '', rows: [{ label: 'Verifier', value: 7.9, accent: true }, { label: 'Refiner', value: 2.6 }] },
        ],
      },
      {
        type: 'figures',
        items: [
          { value: '+4.3 pts', label: 'over self-consistency with 8 samples, at the same inference cost' },
          { value: '1.4%', label: 'added parameters for all three adapters' },
          { value: '38K', label: 'valued trajectories released with code and adapters' },
        ],
      },
    ],
  },
  {
    slug: 'driftghost',
    title: 'DriftGhost: Fake-Drift Attacks against Drift-Adaptive Federated Learning',
    short: 'DriftGhost',
    authors: ['J. Tasneem', 'K. Samiee'],
    status: 'review',
    venue: 'Under review at IEEE S&P',
    year: 2026,
    thrust: 'federated-learning',
    links: [],
    keywords: ['Federated learning', 'Concept drift', 'Clustering', 'Poisoning attacks', 'Healthcare'],
    context:
      'Fatima Fellowship for Global AI Research, mentored by Kaveh Samiee, as part of a study of concept drift in healthcare federated learning.',
    tldr:
      'One malicious client fakes concept drift to force false cluster merges or fragment honest clients in drift-adaptive federated learning. DriftGuard keeps the damage under three points.',
    abstract: [
      'Drift-adaptive federated learning methods such as FedDrift handle concept drift by detecting clients whose data distribution has changed and regrouping them into separate cluster models. This regrouping creates an attack surface that standard poisoning analyses miss, because the server’s clustering decisions rely on what clients report.',
      'We present DriftGhost, a family of attacks in which one malicious client fakes its drift to manipulate clustering. The attacker can do two things. It can force a false merge into an honest cluster, or it can fragment honest clients into smaller, weaker cluster models. We trace both attacks to FedDrift’s shared detection-and-merge threshold and its sample-count weighting after a merge. We also identify a structural trade-off: raising the poisoning rate strengthens the attack but makes the attacker more likely to be ejected from its cluster.',
      'On SEA-4, MNIST-4, and MNIST-R with 10 clients, a single attacker that follows its group’s drift trajectory keeps its cluster membership in 94% of rounds. It lowers the honest cluster’s accuracy by 18–31 points through false merges. Through fragmentation, it raises the number of cluster models from 4 to 9 and lowers mean accuracy by 12 points. A naive label-flipping attacker is ejected within 3 rounds and causes less than 2 points of damage. We also propose DriftGuard, which checks reported drift for consistency over time. It limits damage to under 3 points while raising the false-positive rate on honest drift by only 1.5%.',
    ],
    caption:
      'Schematic. A single client fakes drift either to force a false merge into an honest cluster, or to fragment honest clients into more, weaker cluster models (from 4 to 9 in the experiments).',
    results: [
      {
        type: 'figures',
        items: [
          { value: '94%', label: 'of rounds in which the attacker keeps its cluster membership' },
          { value: '18–31 pts', label: 'accuracy lost by the honest cluster through false merges' },
          { value: '12 pts', label: 'mean accuracy lost through fragmentation' },
          { value: '< 3 pts', label: 'damage with DriftGuard, at 1.5% more false positives on honest drift' },
        ],
      },
    ],
  },
  {
    slug: 'agentrain',
    title: 'AgentRain: Check-Then-Act Races in MCP Servers and LLM Agent Frameworks',
    short: 'AgentRain',
    authors: ['J. Tasneem', 'M. Z. M. S. Sowdha', 'M. A. Adnan'],
    status: 'review',
    venue: 'Under review at IEEE S&P',
    year: 2026,
    thrust: 'agent-security',
    links: [],
    keywords: ['Model Context Protocol', 'LLM agents', 'Race conditions', 'TOCTOU', 'Measurement study'],
    tldr:
      'The first measurement study of check-then-act races in MCP servers and agent frameworks: 137 race-prone check–action pairs in 88 of 412 servers, exploited end-to-end through real agents.',
    abstract: [
      'LLM agents increasingly act through Model Context Protocol (MCP) servers and agent frameworks that enforce budgets, quotas, approvals, sharing rules, and revocation. These checks are often made in one tool call and acted on in another, leaving a window in which the permission may no longer hold.',
      'We present the first measurement study of such check-then-act races. We analyzed 412 open-source MCP servers and 9 agent frameworks. Our detector tracks permission checks and agent actions across tool calls, and it found 137 race-prone check–action pairs in 88 servers (21%). Of these, 61% exist only because an agent is in the loop: the check and the action are separate tool calls, or the model’s reasoning time widens the window. Agent reasoning extends the median race window from 4 ms with ordinary clients to 2.7 s.',
      'We exploited races end-to-end through real agents under three threat models: a malicious co-agent on a shared server, a content-only prompt injection that triggers parallel tool calls, and a principal acting across sessions. These exploits overspent budgets by up to 40×, bypassed revoked approvals, and leaked documents whose sharing had been withdrawn. As we predicted, strict per-server isolation closes 0 of the 47 races that span multiple tool calls or servers. We disclosed all findings to maintainers; 23 issues have been fixed and 6 CVEs assigned.',
    ],
    caption:
      'Schematic. A permission is checked in one tool call and used in another. The agent’s reasoning between the two widens the race window from a median of 4 ms with ordinary clients to 2.7 s, long enough for another actor to revoke or spend what was checked.',
    results: [
      {
        type: 'figures',
        items: [
          { value: '412', label: 'open-source MCP servers analyzed, plus 9 agent frameworks' },
          { value: '137', label: 'race-prone check–action pairs, in 88 servers (21%)' },
          { value: '61%', label: 'of those exist only because an agent is in the loop' },
          { value: '40×', label: 'maximum budget overspend in end-to-end exploits' },
          { value: '0 of 47', label: 'cross-call races closed by strict per-server isolation' },
          { value: '6 CVEs', label: 'assigned after disclosure; 23 issues fixed' },
        ],
      },
    ],
  },
  {
    slug: 'schedule-invariance',
    title: 'When the Schedule Decides: Schedule Invariance and Schedule-Only Attacks in Multi-Agent LLM Systems',
    short: 'When the Schedule Decides',
    authors: ['S. Pandit', 'J. Tasneem', 'M. A. Adnan'],
    status: 'progress',
    venue: '',
    year: 2026,
    thrust: 'agent-security',
    links: [],
    keywords: ['Multi-agent LLM systems', 'Asynchrony', 'Schedule invariance', 'Adversarial scheduling'],
    tldr:
      'An adversary that controls only when messages are delivered can steer multi-agent LLM debate. We formalize schedule invariance and measure this steering power.',
    abstract: [
      'Multi-agent LLM systems increasingly deliberate asynchronously: rounds close on deadlines, or agents respond to messages as they arrive. Existing robustness fixes target permutation invariance, making a single aggregation step independent of message order. We argue that deliberation needs a stronger property, schedule invariance: the distribution of group outcomes should barely change across admissible delivery schedules. Permutation invariance at every step does not imply schedule invariance, because the schedule also decides what each agent has seen when it speaks, which changes the messages of later rounds. We formalize schedule invariance under partial synchrony for barrier, deadline and event-driven protocols. We then study schedule-only adversaries that cannot alter, forge, inject or drop messages but control delivery order and timing, such as an orchestrator or message-bus operator, and a rushing participant that waits to read the other agents’ messages before answering. We measure steering power, the attack’s success beyond what benign asynchrony already causes, using matched controls that separate scheduling effects from content effects, and we evaluate a ladder of defenses.',
      'In a pilot with five GPT-4o-mini agents debating MMLU-Pro questions under a deadline protocol, a schedule-only orchestrator shifted the group’s final answer to an attacker-chosen option on 23% of questions, against an 8% baseline from random benign schedules. This shows steering power well above benign asynchrony. We are extending this to barrier and event-driven protocols and evaluating defenses.',
    ],
    caption:
      'Illustrative example. A schedule-only adversary cannot change any message, only when each one is delivered. The same messages in a different order can lead the group to a different final answer.',
    results: [
      {
        type: 'bars',
        title: 'Questions where the group’s final answer moved to the attacker’s option (%)',
        note: 'Pilot: five GPT-4o-mini agents debating MMLU-Pro questions under a deadline protocol.',
        max: 30,
        groups: [
          {
            label: '',
            rows: [
              { label: 'Schedule-only orchestrator', value: 23, accent: true },
              { label: 'Random benign schedules', value: 8 },
            ],
          },
        ],
      },
    ],
  },
];

export const news = [
  { date: 'Sep 2026', text: 'Joined BRAC University as a full-time Lecturer.' },
  { date: 'Jun 2026', text: 'Began the Fatima Fellowship for Global AI Research as a Predoctoral Research Fellow, mentored by Kaveh Samiee.' },
  { date: 'Jun 2026', text: 'Graduated from BUET with a B.Sc. in Computer Science and Engineering (CGPA 3.95/4.00).' },
  { date: 'Jan 2026', text: 'Presented “Breaking Cross-View Associations” as a poster and talk at the AAAI-26 Undergraduate Consortium.', paper: 'breaking-cross-view-associations' },
  { date: 'Jul 2025', text: 'Started a UIUC+ summer research internship with Prof. Darko Marinov at UIUC.' },
  { date: 'Apr 2025', text: 'Began undergraduate research on federated learning security with Dr. Muhammad Abdullah Adnan at BUET.' },
];

export const awards = [
  { year: '2025', name: 'MIST Cyber Raid 2025 (CTF)', detail: 'Runners-up, team' },
  { year: '2024', name: 'Generation Google Scholarship', detail: 'Asia-Pacific · the only woman from Bangladesh selected in 2024', featured: true },
  { year: '2024', name: 'UAP Cyber Siege (CTF)', detail: 'Champion' },
  { year: '2023–24', name: 'University Dean’s List Scholarship', detail: 'BUET' },
  { year: '2023', name: 'NASA Space Apps Challenge', detail: 'Regional runners-up' },
];

export const teachingIntro =
  'I teach core systems and AI courses and mentor undergraduates toward research. Before teaching, I helped lead the technical program of the IEEE Computer Society student chapter at BUET.';

export const cv = {
  education: [
    {
      org: 'Bangladesh University of Engineering and Technology (BUET)',
      where: 'Dhaka, Bangladesh',
      role: 'Bachelor of Science in Computer Science and Engineering',
      when: 'June 2026',
      points: ['CGPA: 3.95 / 4.00', 'Advisor: Dr. Muhammad Abdullah Adnan'],
    },
  ],
  research: [
    {
      org: 'Fatima Fellowship for Global AI Research',
      where: 'San Francisco, CA',
      role: 'Predoctoral Research Fellow · Mentor: Kaveh Samiee',
      papers: ['driftghost'],
      when: 'June 2026 – Present',
      points: [
        'Conducting research on privacy-preserving federated learning for healthcare applications.',
        'Investigating concept drift in healthcare data and flaws in drift-adaptive federated learning systems.',
        'Designing fake-drift attacks that exploit drift-adaptation mechanisms to degrade model performance.',
        'Developing defenses to detect and mitigate such attacks, improving system robustness.',
      ],
    },
    {
      org: 'Bangladesh University of Engineering and Technology (BUET)',
      where: 'Dhaka, Bangladesh',
      role: 'Undergraduate Researcher · Supervisor: Dr. Muhammad Abdullah Adnan',
      papers: ['breaking-cross-view-associations', 'latent-cluster-reassignment'],
      when: 'April 2025 – June 2026',
      points: [
        'Proposed a Byzantine model poisoning attack on vertical federated learning that breaks cross-view associations through adversarial feature manipulation (AAAI-26).',
        'Presented the work as a poster and audience talk at the AAAI-26 Undergraduate Consortium.',
        'Developed Consistent Latent-Cluster Reassignment, a follow-up attack that poisons cross-view correspondence (under review, ICLR 2027).',
      ],
    },
    {
      org: 'University of Illinois Urbana-Champaign (UIUC)',
      where: 'Urbana-Champaign, IL',
      role: 'UIUC+ Summer Undergraduate Research Intern · Supervisor: Prof. Darko Marinov',
      when: 'July 2025 – October 2025',
      points: [
        'Contributed to a crowd-sourced research project on semantics-preserving code refactoring.',
        'Curated and annotated Java refactoring candidates for preference-based model fine-tuning.',
        'Developed an automated testing pipeline to verify functional correctness and behavioral equivalence.',
        'Conducted pairwise evaluations of refactoring candidates for semantic equivalence, structural simplification and code quality to establish preference rankings.',
      ],
    },
  ],
  teaching: [
    {
      org: 'BRAC University',
      where: 'Dhaka, Bangladesh',
      role: 'Full-time Lecturer',
      when: 'September 2026 – Present',
      points: [
        'Teaching Compiler Design and its lab: lexical analysis, parsing, code generation and optimization.',
        'Teaching courses on Machine Learning and Artificial Intelligence.',
        'Mentoring undergraduate students on machine learning projects, with guidance toward research.',
      ],
    },
    {
      org: 'United International University',
      where: 'Dhaka, Bangladesh',
      role: 'Full-time Lecturer',
      when: 'July 2026 – August 2026',
      points: [
        'Taught Structured Programming and Operating Systems through theory and lab sessions.',
        'Covered core C topics and OS concepts, including processes, synchronization, memory and file systems.',
        'Held regular counseling hours to support student learning.',
      ],
    },
  ],
  service: [
    {
      org: 'IEEE Computer Society BUET Student Branch Chapter',
      where: 'Dhaka, Bangladesh',
      role: 'Vice Chairperson (Technical)',
      when: 'February 2025 – March 2026',
      points: [
        'Led the technical operations of the chapter and set its technical agenda.',
        'Organized the Hackathon, DL Sprint and GameJam at BUET CSE Fest 2026.',
        'Planned and ran regular workshops and seminars for the BUET student community.',
      ],
    },
  ],
  skills: [
    { label: 'Frameworks and libraries', items: ['PyTorch', 'Scikit-Learn', 'NumPy', 'Pandas', 'OpenCV', 'Matplotlib'] },
    { label: 'Federated learning', items: ['Vertical FL', 'Privacy-preserving FL', 'Drift-adaptive FL'] },
    { label: 'Adversarial and secure ML', items: ['Byzantine model poisoning', 'Gradient leakage', 'Trustworthy AI'] },
    { label: 'LLM agents', items: ['Multi-agent systems', 'Post-training', 'Preference tuning', 'Multi-agent security'] },
  ],
  coursework: [
    'ML Systems', 'Machine Learning', 'Artificial Intelligence', 'Neural Networks', 'Computer Security',
    'Computer Networks', 'Compiler Design', 'Software Engineering', 'Simulation and Modeling',
    'Data Structures and Algorithms', 'Operating Systems', 'Concrete and Discrete Mathematics',
    'Computer Graphics', 'Computer Architecture',
  ],
};
