type SocialLink = {
  id: "email" | "linkedin" | "twitter" | "github"
  label: string
  href: string
}

type ProjectLink = {
  label: string
  href: string
}

type Project = {
  id: string
  category: string
  title: string
  summary: string
  details: string[]
  tech: string[]
  links: ProjectLink[]
}

type Role = {
  title: string
  dates: string
  current?: boolean
}

type ExperienceItem = {
  company: string
  roles: Role[]
  intro?: string
  highlights: string[]
}

type EducationItem = {
  school: string
  program: string
}

const SOCIAL_LINKS: SocialLink[] = [
  { id: "email", label: "Email", href: "mailto:eugene@michasiw.com" },
  {
    id: "linkedin",
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/eugenefm/",
  },
  { id: "twitter", label: "Twitter", href: "https://twitter.com/eugene_fm" },
  { id: "github", label: "GitHub", href: "https://github.com/eugenefm/" },
]

const EXPERTISE = [
  "Generative UI",
  "AI Chat Interfaces",
  "AI-Assisted Development",
  "Agent Tooling",
  "Agent-Ready Accessibility",
  "AI Guardrails",
  "Design Systems",
  "Design Tokens",
  "Dynamic Theming",
  "Frontend Architecture",
  "Web Components",
  "Accessibility",
  "Legacy Migrations",
  "Developer Tooling",
  "Serverless Architecture",
  "Technical Leadership",
  "Innersource",
  "Developer Documentation",
]

const PROJECTS: Project[] = [
  {
    id: "dealmaker",
    category: "Frontend Modernization",
    title: "DealMaker",
    summary:
      "I lead the modernization of DealMaker's frontend platform, building the architecture, design system, and tooling that let teams ship fast and stay consistent.",
    details: [
      "I migrated legacy Rails views to a SvelteKit SPA and built embeddable web components with dynamic white-label theming that blend seamlessly into any host site. I've also shipped AI chat and generative UI experiences, and led major migrations of core frontend dependencies across the platform.",
    ],
    tech: [
      "Svelte / SvelteKit",
      "Web Components",
      "Design Systems",
      "Dynamic Theming",
      "AI / Generative UI",
      "Rails",
    ],
    links: [],
  },
  {
    id: "vts",
    category: "React Design System",
    title: "VTS",
    summary:
      "As the lead engineer on VTS's Front-end Services Squad, I worked to unify the company's applications on a single design system.",
    details: [
      "I developed new components, implemented a strategy for theming, supported innersource contributions and assisted in implementations.",
    ],
    tech: ["React/React-Native", "Tailwind"],
    links: [{ label: "Documentation Website", href: "https://terra.vts.com/" }],
  },
  {
    id: "telus",
    category: "React Design System",
    title: "TELUS Digital",
    summary:
      "As the Technical Lead on TELUS Digital's Allium Design System, I supported the rollout of the system to engineering teams across the organization.",
    details: [
      "I led a team of developers to build components, features and bug fixes. I supported adoption through educational sessions, documentation and triaging support requests.",
    ],
    tech: ["React/React-Native", "Styled-Components"],
    links: [
      {
        label: "Documentation Website",
        href: "https://telus.github.io/allium-design-system/",
      },
    ],
  },
]

const EXPERIENCE: ExperienceItem[] = [
  {
    company: "DealMaker",
    roles: [
      {
        title: "Front-end Technical Lead",
        dates: "October 2024 - Present",
        current: true,
      },
    ],
    highlights: [
      "Led strategy to modernize and standardize the front-end platform at the company.",
      "Built embeddable Svelte web components.",
      "Migrated legacy rails views to modern Svelte components rendered by a SvelteKit SPA.",
      "Built advanced white-labeling functionality to improve the visual cohesion of the company’s embeddable components with their host site.",
      "Expanded Svelte design system component library and supported other engineers to contribute to it.",
    ],
  },
  {
    company: "VTS",
    roles: [
      {
        title: "Senior Full-stack Engineer",
        dates: "January 2023 - October 2025",
      },
    ],
    highlights: [
      "Engineering lead for the Front-end Services Squad.",
      "Led effort to standardize UI across VTS’ products and platforms.",
      "Decoupled front-end components from applications into reusable libraries.",
      "Built complex front-end components such as a data table that are widely used across VTS’ products.",
      "Supported innersource contributions to design system libraries from feature squads.",
    ],
  },
  {
    company: "TELUS Digital",
    roles: [
      {
        title: "Senior Full-stack Developer (Contract)",
        dates: "September 2021 - December 2022",
      },
    ],
    highlights: [
      "Technical Lead on TELUS' Allium Design System.",
      "Supported the rollout of a new design system across TELUS Digital.",
      "Led a team of developers to ship new components, features and bug fixes.",
      "Produced documentation, tutorials and video content to drive developer adoption.",
      "Gave live presentations to TELUS Digital's various stakeholders and engineering teams to educate them about the system.",
      "Supported an innersource contribution model which enabled teams across the organization to contribute to the design system.",
      "Technologies I worked with included: JavaScript, React, React-Native, Node, Design Tokens, Styled-Components, and GitHub Actions.",
    ],
  },
  {
    company: "EnPowered",
    roles: [
      { title: "Software Developer", dates: "June 2020 - September 2021" },
    ],
    highlights: [
      "Led the redevelopment of EnPowered's marketing website using React, Gatsby, and NetlifyCMS. Built CI/CD pipelines to trigger new builds from content changes and deploy static assets to Amazon S3.",
      "Worked on a rebuild of EnPowered's customer portal, a React app that uses Tailwind for styling and React-Query for data fetching.",
      "Built serverless microservices using AWS Lambda, S3, Cloudformation, HTTPGateway, SES and DynamoDB.",
    ],
  },
  {
    company: "Climax Media",
    roles: [{ title: "Front-end Developer", dates: "Sep 2019 - Apr 2020" }],
    intro:
      "I worked on an agile team building consumer-facing React applications for clients like Honda, Acura and Canon at this enterprise development agency.",
    highlights: [
      "Built a design system for a major consumer website using React, Styled-components, Styled-system, and Storybook.",
      "Worked with the client and an analytics agency to lead the custom Google Tag Manager implementation on Honda's Online Credit Application.",
      "Completed an accessibility revamp of Canon Canada's React component library.",
      "Helped recruit, interview and evaluate new developers for the company.",
    ],
  },
]

const EDUCATION: EducationItem[] = [
  {
    school: "Juno College of Technology (HackerYou)",
    program: "Web Development Bootcamp",
  },
  {
    school: "Queen's University",
    program: "BA, Honours | Film and Media",
  },
]

export {
  EDUCATION,
  EXPERIENCE,
  EXPERTISE,
  PROJECTS,
  SOCIAL_LINKS,
  type EducationItem,
  type ExperienceItem,
  type Project,
  type SocialLink,
}
