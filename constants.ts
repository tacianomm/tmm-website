import { Experience, Project, EducationItem, SocialLink, SkillCategory, TimelineItem } from './types';

export const EXPERIENCES: Experience[] = [
  {
    id: 'exp1',
    role: 'Product Manager',
    company: 'Arteria.AI',
    period: 'Nov 2024 – Present',
    location: 'Toronto, Canada (Hybrid)',
    description: [
      'Leading product development for Arteria’s AI contract management platform, used by world’s largest banks.',
      'Collaborated strategically to reduce contract generation time by 80% and negotiation cycles from ~70 to ~30 days.',
      'Streamlined regulatory and legal workflows with AI-driven Agents, compressing review cycles by ~50%.',
      'Created technical PRDs and collaborated closely with engineering, QA, Sales, and PS teams.'
    ]
  },
  {
    id: 'exp2',
    role: 'Guest Professor',
    company: 'George Brown College',
    period: 'Sep 2025 - Present',
    location: 'Toronto, Ontario',
    description: [
      'Educate and mentor the next generation of product leaders in the postgraduate Digital Product Management program.',
      'Deliver curriculum focused on digital product development, market research, and strategic analysis.',
      'Guide students through capstone projects to define requirements and validate business benefits.'
    ]
  },
  {
    id: 'exp3',
    role: 'Group Product Manager',
    company: 'Edoo',
    period: 'Jan 2023 – Nov 2024',
    location: 'Remote (from Toronto)',
    description: [
      'Led AI/ML and engineering teams (19 people) aligning efforts with strategic expansion to Spain.',
      'Delivered AI/LLM/Agentic features to 1.2M users, contributing to 108% user growth.',
      'Established OKRs/KPIs for AI strategic initiatives (RAG / Recombee), achieving 89% of semester goals.',
      'Increased AI feature adoption by 27% through metric monitoring.'
    ]
  },
  {
    id: 'exp4',
    role: 'Sr. Product Manager',
    company: 'Staircase Inc.',
    period: 'Nov 2021 – Dec 2022',
    location: 'Remote (from Toronto)',
    description: [
      'Managed 4 international teams in development of AI-driven SaaS mortgage API platform.',
      'Led task force achieving annual savings of U$500,000 for cloud services via CI/CD automation.',
      'Directed strategic dashboards for AI/ML and Blockchain products.'
    ]
  },
  {
    id: 'exp5',
    role: 'Co-founder / CTO',
    company: 'Serenidade App',
    period: 'Dec 2019 – Nov 2021',
    location: 'Goiania, Brazil',
    description: [
      'Led development/launch achieving 136k downloads in 17 months, 4.9 rating.',
      'Achieved R$418,000 revenue in first year with 268% YoY revenue growth.',
      'Maintained top ratings on Google Play/Apple Store demonstrating robust market acceptance.'
    ]
  },
  {
    id: 'exp6',
    role: 'Trainer',
    company: 'Sempreende',
    period: 'May 2018 – Jan 2020',
    location: 'Goiania, Brazil',
    description: [
      'Delivered B2B/B2C training on Innovation, Google Design Sprint, and Agile.',
      'Customized training programs to meet specific business needs.'
    ]
  },
  {
    id: 'exp7',
    role: 'Product Manager',
    company: 'Edoo',
    period: 'Oct 2017 – Nov 2021',
    location: 'Remote (from Goiania)',
    description: [
      'First Product hire, led teams in India and Brazil growing SaaS marketplace to 300k users.',
      'Implemented AI/ML facial recognition solution reducing incorrect uploads by 92%.',
      'Ran Google Design Sprints to align strategies and OKRs.'
    ]
  }
];

export const PROJECTS: Project[] = [
  {
    id: 'proj1',
    title: 'SESI Go Lab',
    period: 'Aug 2018 - Dec 2019',
    association: 'SESI',
    description: [
      'National innovation project based on Google Design Sprint.',
      'Created format for SESI to apply to industries in all Brazilian states.'
    ],
    skills: ['Leadership', 'Design Sprint', 'Innovation'],
    image: 'https://picsum.photos/600/400?random=1'
  },
  {
    id: 'proj2',
    title: 'Harley Davidson - Apple Watch App',
    period: 'Mar 2015 - May 2015',
    association: 'Carnegie Mellon University',
    description: [
      'Prototyped a solution allowing bikers to receive weather updates.',
      'Conducted market research, user flow, and information architecture.',
      'Validated design through think-aloud testing.'
    ],
    skills: ['UX Research', 'Prototyping', 'Wearables'],
    image: 'https://picsum.photos/600/400?random=2'
  },
  {
    id: 'proj3',
    title: 'Survivable Social Network on a Chip (SSNoC)',
    period: 'Aug 2014 - Dec 2014',
    association: 'Carnegie Mellon University',
    description: [
      'Built a social network on Beaglebone Black (system-on-chip).',
      'Responsible for backend development, RESTful API, and database management.'
    ],
    skills: ['Embedded Systems', 'Backend API', 'Database'],
    image: 'https://picsum.photos/600/400?random=3'
  },
  {
    id: 'proj4',
    title: 'Brain Preference Profile Test',
    period: 'Feb 2012 - May 2012',
    association: 'IBC Coaching / Tuddo Web',
    description: [
      'App identifying behavioral profiles by mapping cerebral dominance.',
      'Most accessed Facebook app on Baixaki in its opening weekend.'
    ],
    skills: ['Product Analysis', 'Viral Growth'],
    image: 'https://picsum.photos/600/400?random=4'
  }
];

export const EDUCATION: EducationItem[] = [
  {
    id: 'edu1',
    degree: 'Master’s degree in Software Management',
    institution: 'Carnegie Mellon University - Silicon Valley',
    year: '2015',
    details: 'Mountain View, USA'
  },
  {
    id: 'edu2',
    degree: 'Bachelor’s degree in Computer Science',
    institution: 'Goias Federal University (UFG)',
    year: '2012',
    details: 'Goiania, Brazil'
  }
];

export const CERTIFICATIONS: EducationItem[] = [
  {
    id: 'cert1',
    degree: 'Google Design Sprint Nanodegree',
    institution: 'Udacity',
    year: 'Aug 2018'
  },
  {
    id: 'cert2',
    degree: 'Project Leadership',
    institution: 'Project Management Institute - PMI GO',
    year: 'Oct 2017'
  },
  {
    id: 'cert3',
    degree: 'Design Thinking Crash Course',
    institution: 'Stanford University',
    year: 'Sep 2015'
  }
];

export const SKILLS: SkillCategory[] = [
  {
    category: 'Technical',
    skills: ['Python', 'NodeJS', 'Java', 'SQL', 'AWS', 'GCP', 'CI/CD', 'DevOps', 'Microservices', 'Blockchain']
  },
  {
    category: 'Product & Leadership',
    skills: ['Scrum', 'OKRs', 'KPIs', 'Design Thinking', 'Agile', 'Product Strategy', 'Team Mentorship']
  },
  {
    category: 'AI / Data',
    skills: ['TensorFlow', 'LLMs', 'RAG', 'LangChain', 'Power BI', 'Google Analytics', 'Tableau', 'Pandas']
  }
];

export const SOCIALS: SocialLink[] = [
  { platform: 'LinkedIn', url: 'https://www.linkedin.com/in/tacianomm', icon: 'linkedin' },
  { platform: 'Instagram', url: 'http://instagram.com/tacianomm', icon: 'instagram' },
  { platform: 'YouTube', url: 'http://www.youtube.com/user/tacianobacteria', icon: 'youtube' },
  { platform: 'Facebook', url: 'https://www.facebook.com/tacianomm', icon: 'facebook' },
  { platform: 'Goodreads', url: 'https://www.goodreads.com/user/show/45270418-taciano-moraes', icon: 'book' }
];

export const TIMELINE_DATA: TimelineItem[] = [
    { id: 't1', year: '2025', title: 'Guest Professor', subtitle: 'George Brown College', type: 'work' },
    { id: 't2', year: '2024', title: 'Product Manager', subtitle: 'Arteria.AI', type: 'work' },
    { id: 't3', year: '2023', title: 'Group Product Manager', subtitle: 'Edoo', type: 'work' },
    { id: 't4', year: '2021', title: 'Sr. Product Manager', subtitle: 'Staircase Inc.', type: 'work' },
    { id: 't5', year: '2019', title: 'Co-founder / CTO', subtitle: 'Serenidade App', type: 'work' },
    { id: 't6', year: '2018', title: 'SESI Go Lab', subtitle: 'Innovation Project', type: 'project' },
    { id: 't7', year: '2018', title: 'Trainer', subtitle: 'Sempreende', type: 'work' },
    { id: 't8', year: '2017', title: 'Product Manager', subtitle: 'Edoo', type: 'work' },
    { id: 't9', year: '2015', title: 'Master’s Degree', subtitle: 'Carnegie Mellon University', type: 'education' },
    { id: 't10', year: '2015', title: 'Harley Davidson App', subtitle: 'Project', type: 'project' },
    { id: 't11', year: '2014', title: 'SSNoC', subtitle: 'Project', type: 'project' },
    { id: 't12', year: '2012', title: 'Bachelor’s Degree', subtitle: 'UFG Brazil', type: 'education' },
    { id: 't13', year: '2012', title: 'Brain Preference Test', subtitle: 'Project', type: 'project' },
    { id: 't14', year: '2008', title: 'e-Proinfo', subtitle: 'MEC Project', type: 'project' }
];
