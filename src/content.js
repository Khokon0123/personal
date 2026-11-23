// ─────────────────────────────────────────────────────────────
//  ALL SITE CONTENT LIVES HERE. Edit words, numbers and links in
//  this file; the animation code reads everything from it.
// ─────────────────────────────────────────────────────────────
import {
  siPython, siPytorch, siLangchain, siHuggingface, siOllama, siStreamlit,
  siReact, siExpo, siSupabase, siFirebase,
  siTypescript, siNextdotjs, siNodedotjs, siVercel, siTailwindcss,
  siPostgresql, siGit, siCplusplus, siArduino, siLinux, siGithub,
} from 'simple-icons';

export const site = {
  name: 'Khokon Barua',
  word: 'KHOKON',
  role: 'Software Engineer & CTO',
  location: 'Delaware, Ohio',
  email: 'kbarua@owu.edu',
  github: 'https://github.com/Khokon0123',
  linkedin: 'https://www.linkedin.com/in/khokon-barua/',
  resume: 'khokon-barua-resume.pdf',
};

export const hero = {
  kicker: 'Khokon Barua · Software Engineer & CTO',
  title: ['I build things', 'that <em>fly.</em>'],
  sub: 'Apps, AI tools, and occasionally drones. CTO of EUNRI, 2nd place at a Princeton hackathon, Computer Science at Ohio Wesleyan.',
};

export const about = {
  kicker: 'The story',
  title: 'From a village near Chittagong to shipping software in Ohio.',
  body: 'I grew up taking devices apart in a small village in Bangladesh, then moved to the US alone on a full-tuition scholarship. Now I ship apps and AI tools people actually use, lead three campus organizations, and still love watching things get airborne.',
  stats: [
    { n: '2nd', l: 'Princeton Hackathon · $2,000' },
    { n: '245+', l: 'OnlySwap users in two weeks' },
    { n: '3.89', l: 'GPA · Computer Science' },
  ],
};

// Glass icons around the hand. `group` ties each one to a skills step.
export const icons = [
  { id: 'python', label: 'Python', icon: siPython, group: 'ai' },
  { id: 'langchain', label: 'LangChain', icon: siLangchain, group: 'ai' },
  { id: 'hf', label: 'Hugging Face', icon: siHuggingface, group: 'ai' },
  { id: 'ollama', label: 'Ollama', icon: siOllama, group: 'ai' },
  { id: 'react', label: 'React Native', icon: siReact, group: 'mobile' },
  { id: 'expo', label: 'Expo', icon: siExpo, group: 'mobile' },
  { id: 'firebase', label: 'Firebase', icon: siFirebase, group: 'mobile' },
  { id: 'ts', label: 'TypeScript', icon: siTypescript, group: 'web' },
  { id: 'next', label: 'Next.js', icon: siNextdotjs, group: 'web' },
  { id: 'node', label: 'Node.js', icon: siNodedotjs, group: 'backend' },
  { id: 'supabase', label: 'Supabase', icon: siSupabase, group: 'backend' },
  { id: 'cpp', label: 'C++', icon: siCplusplus, group: 'systems' },
  { id: 'github', label: 'GitHub', icon: siGithub, group: 'all' },
];

export const skills = [
  { group: 'ai', accent: '#8b6cff', title: 'AI & machine learning',
    tag: 'Local RAG, multi-agent systems and NLP, built to run private and free.',
    tools: [[siPython, 'Python'], [siLangchain, 'LangChain'], [siHuggingface, 'Hugging Face'], [siOllama, 'Ollama · LLaMA 3.2'], [siStreamlit, 'Streamlit'], [siPytorch, 'PyTorch']],
    proof: [['PDF Knowledge Base', 'Adopted by 30+ OWU staff'], ['AdProof', 'Top 5 · LA Hacks 2026'], ['Meeting Summarizer', '100+ meetings summarized']] },
  { group: 'mobile', accent: '#38d9ff', title: 'Mobile apps',
    tag: 'Cross-platform iOS and Android apps with real users from week one.',
    tools: [[siReact, 'React Native'], [siExpo, 'Expo'], [siFirebase, 'Firebase'], [siSupabase, 'Supabase']],
    proof: [['OnlySwap', '245+ users in two weeks'], ['EUNRI', 'CTO · AI football training app']] },
  { group: 'web', accent: '#a99bff', title: 'Web & full-stack',
    tag: 'Fast, clear web apps, from campus systems to client sites.',
    tools: [[siTypescript, 'TypeScript'], [siReact, 'React'], [siNextdotjs, 'Next.js'], [siTailwindcss, 'Tailwind'], [siVercel, 'Vercel']],
    proof: [['Room Booking', '1,000+ users · 15+ departments'], ['Green Chili', 'Restaurant site + table booking'], ['Rokto', 'Live blood donor directory']] },
  { group: 'backend', accent: '#3ddbb0', title: 'Backend & data',
    tag: 'APIs, auth, databases and dashboards that keep running after launch.',
    tools: [[siNodedotjs, 'Node.js'], [siSupabase, 'Supabase'], [siFirebase, 'Firebase'], [siPostgresql, 'SQL'], [siGit, 'Git']],
    proof: [['ByteWright', 'AI automation, Power BI & Databricks dashboards'], ['EUNRI', 'Supabase · Mux · RevenueCat']] },
  { group: 'systems', accent: '#ffc861', title: 'Systems & robotics',
    tag: 'C++, Linux and hardware. Software that leaves the ground.',
    tools: [[siCplusplus, 'C++'], [siLinux, 'Linux'], [siArduino, 'Arduino'], [siGithub, 'GitHub']],
    proof: [['OWU Robotics Club', 'Built a flying drone from scratch'], ['IT Support', '50+ tickets a week · 95%+ uptime']] },
];

// The hand pinches each card; videos play inside it.
export const work = [
  { name: 'OnlySwap', accent: '#38d9ff', kind: 'Student marketplace · iOS & Android', role: 'Founder & Lead Developer',
    stat: '245+', statLabel: 'users in two weeks · 25+ trades at launch',
    body: 'A verified, student-only trading app for OWU. Won 2nd place and $2,000 at the Princeton University hackathon.',
    tags: ['React Native', 'Node.js', 'Firebase'], video: 'onlyswap', link: 'https://github.com/Khokon0123' },
  { name: 'Room Booking', accent: '#8b6cff', kind: 'Campus system · Ohio Wesleyan', role: 'Full-stack build',
    stat: '1,000+', statLabel: 'users across 15+ departments',
    body: 'Real-time availability, conflict detection, approval workflows, audit log and instant notifications. 30% fewer booking conflicts.',
    tags: ['React', 'Node.js', 'Firebase'], video: 'roombooking', link: 'https://github.com/Khokon0123' },
  { name: 'AdProof', accent: '#ffc861', kind: 'Multi-agent AI · LA Hacks 2026', role: 'Top 5 team',
    stat: '43', statLabel: 'automated tests behind 3 agents',
    body: 'Orchestrator, verifier and remediator agents check AI-generated ads against product pages, with exact price math and human review for uncertain cases.',
    tags: ['Python', 'Fetch.ai', 'Gemini'], link: 'https://github.com/Khokon0123' },
  { name: 'PDF Knowledge Base', accent: '#3ddbb0', kind: 'Local RAG application', role: 'Personal project',
    stat: '30+', statLabel: 'staff using it across 3 OWU offices',
    body: 'Ask questions in plain English over internal PDFs and get cited answers. Fully offline, private and free to run.',
    tags: ['LangChain', 'ChromaDB', 'LLaMA 3.2'], link: 'https://github.com/Khokon0123/PDF-Knowledge-Base-RAG-' },
  { name: 'Green Chili', accent: '#ff7a59', kind: 'Restaurant website', role: 'Design & build',
    stat: '1', statLabel: 'site for a Bengali & Indian kitchen',
    body: 'Brand story, signature dishes and table booking for a local restaurant.',
    tags: ['Web design', 'Booking'], video: 'greenchili', link: 'https://github.com/Khokon0123' },
  { name: 'Rokto', accent: '#ff5f7a', kind: 'Blood donor directory · Bangladesh', role: 'Solo builder',
    stat: 'Live', statLabel: 'covering all of Chittagong District',
    body: 'Find a blood donor by area with no sign-up. Donors verify once by phone and flip an "available now" switch.',
    tags: ['Next.js', 'Firebase', 'Vercel'], link: 'https://rokto-bd.vercel.app' },
];

export const experience = [
  { when: 'Aug 2026 to now', role: 'Chief Technology Officer', org: 'EUNRI', note: 'Own all technical operations for an AI-powered iOS football training platform.' },
  { when: 'Aug 2026 to now', role: 'Career Connections Intern', org: 'Ohio Wesleyan University', note: 'Website administration and alumni-partner onboarding, reporting to the director.' },
  { when: 'Jun to Aug 2026', role: 'Software Development Intern', org: 'ByteWright LLC', note: 'AI automation tools, client web apps and Power BI / Databricks dashboards.' },
  { when: 'Dec 2025 to Aug 2026', role: 'Founder & Lead Developer', org: 'OnlySwap', note: '245+ users and 25+ trades within two weeks of launch.' },
  { when: 'Sep 2025 to now', role: 'IT Support Technician', org: 'Ohio Wesleyan University', note: '50+ tickets a week for 1,000+ people · ~20% fewer interruptions.' },
];

export const campus = [
  { role: 'President', org: 'Robotics Club', note: '15+ members · built a flying drone from scratch', img: 'media/drone.jpg' },
  { role: 'Founding President', org: 'Debate Club', note: 'Grew from 0 to 20+ members and 5+ events in one semester' },
  { role: 'Student Representative', org: 'AI Workforce Committee', note: 'Campus AI policy across 3+ departments' },
];

export const process = [
  { title: 'Listen', kicker: 'Before any code', body: 'Sit with the people who will use it. Find the one thing that has to get better.' },
  { title: 'Shape', kicker: 'Cheap to change', body: 'Flows, screens and data model first. Sketched fast, tested early.' },
  { title: 'Build', kicker: 'Ship weekly', body: 'Simple architecture, clear error messages, rollback-friendly deploys.' },
  { title: 'Ship & keep going', kicker: 'Launch is the start', body: 'Measure what people actually do, then fix and improve.' },
];

export const ways = {
  title: 'Three ways to work with me.',
  options: [
    { name: 'Internship', when: 'Summer 2027', note: 'SWE · AI/ML', icon: siPython,
      blurb: 'Looking for Summer 2027 software engineering and AI/ML internships in the US.',
      points: ['Full-stack, mobile or AI teams', 'Ships independently, learns fast', 'Available May to August 2027'] },
    { name: 'Freelance build', when: 'Per project', note: 'Web & apps', icon: siReact,
      blurb: 'Websites and web apps for startups, clubs and local businesses.',
      points: ['Design to deploy', 'Weekly progress updates', 'Clean handover'] },
    { name: 'Collaborate', when: 'Open', note: 'Research & startups', icon: siGithub,
      blurb: 'Hackathons, research and early-stage ideas, especially AI and robotics.',
      points: ['AI agents & RAG', 'Robotics & drones', 'Ed-tech & social impact'] },
  ],
};

export const contact = {
  title: 'Tell me what you need.',
  topics: ['Internship', 'Full-time role', 'Freelance project', 'Collaboration', 'Speaking', 'Just saying hi'],
};
