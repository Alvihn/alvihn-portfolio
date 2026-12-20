export type Project = {
  slug: string
  code: string
  title: string
  eyebrow: string
  description: string
  role: string
  status: string
  technologies: string[]
  themes: string[]
  flow: string[]
  problem: string
  approach: string
  architecture: string[]
  outcome: string
  // Who it was for and in what setting. Shown on the card and the case study when set.
  context?: string
  // What you personally did, one line each. Shown when set.
  contributions?: string[]
  // Concrete results: numbers, users, time saved, what shipped. Shown when set; leave out rather than guess.
  results?: string[]
  featured?: boolean
}

export const projects: Project[] = [
  {
    slug: "knowledge-engine",
    code: "01",
    title: "KNOWLEDGE ENGINE",
    eyebrow: "Operational Intelligence",
    description:
      "Turns scattered organizational knowledge into context, evidence and decisions teams can act on.",
    role: "Systems design · Full-stack engineering · AI integration",
    status: "Flagship system",
    technologies: ["Python", "Next.js", "AI / RAG", "PostgreSQL", "APIs", "Orchestration"],
    themes: ["AI", "Automation", "Knowledge", "Decision systems"],
    flow: ["INFORMATION", "PROCESSING", "INTELLIGENCE", "DECISION", "ACTION"],
    problem:
      "Important organizational knowledge often exists across documents, systems and people, but remains difficult to discover, connect and operationalize.",
    approach:
      "Model information as a system rather than a document repository: ingest knowledge, structure context, retrieve relevant evidence, generate intelligence and expose the result through an operational interface.",
    architecture: ["Knowledge sources", "Ingestion & processing", "Retrieval / intelligence", "Application layer", "Human decision"],
    outcome:
      "A foundation for enterprise intelligence where organizational information can become searchable, contextual, explainable and actionable.",
    featured: true,
  },
  {
    slug: "agri-finance",
    code: "02",
    title: "AGRI-FINANCE",
    eyebrow: "Agricultural Finance Infrastructure",
    description:
      "Connects banks, cooperatives, farmers and buyers through one traceable workflow — from financing to farmer settlement.",
    role: "Solution architecture · Full-stack engineering · Domain modelling",
    status: "Built at E&M",
    technologies: ["Spring Boot", "Angular", "PostgreSQL"],
    themes: ["Fintech", "Agritech", "Aggregation", "Settlement"],
    flow: ["BANK", "ANCHOR", "FARMERS", "AGGREGATION", "SALE", "SETTLEMENT"],
    problem:
      "Agricultural finance becomes difficult to govern when financing, production, aggregation, inventory, sales and farmer settlement are handled as disconnected processes.",
    approach:
      "Build around the anchor relationship and model the value chain end-to-end, including tenant isolation, inventory, financing, wallets, settlement and payment reconciliation.",
    architecture: ["Actors & tenancy", "Financing", "Aggregation / inventory", "Settlement", "External payments"],
    outcome:
      "A reusable model for connecting agricultural operations with financing and controlled downstream settlement.",
    context: "Built at E&M Technology House as part of UGAAP, its agricultural value-chain financing platform for farmers, cooperatives and lenders.",
    contributions: [
      "Developed features across the Spring Boot microservices and the Angular frontend.",
      "Traced defects through the API gateway, Eureka, Redis and the database to their root cause, then shipped fixes.",
      "Fixed integration errors between services and the frontend, including request and response mismatches and token failures.",
      "Took GitHub issues end to end: reproduce, fix, raise the pull request, support QA.",
    ],
    featured: true,
  },
  {
    slug: "micro-lending",
    code: "03",
    title: "MICRO-LENDING",
    eyebrow: "Credit Decisioning",
    description:
      "Evaluates borrowers beyond credit history — combining identity, device, telecom and financial signals into explainable loan decisions.",
    role: "Backend architecture · Scoring model · Integration design",
    status: "Team research · architecture",
    technologies: ["Angular", "FastAPI", "Python", "PostgreSQL", "Redis", "RabbitMQ"],
    themes: ["Fintech", "Risk", "Scoring", "Automation"],
    flow: ["USER", "IDENTITY", "DEVICE", "TELECOM", "FINANCIAL DATA", "DECISION"],
    problem:
      "Small-ticket borrowers need fast access to credit, while lenders need consistent, configurable and auditable risk decisions.",
    approach:
      "Separate data collection from policy evaluation so scoring weights, thresholds and loan products can evolve without rewriting the entire platform.",
    architecture: ["Mobile onboarding", "Data integrations", "Scoring engine", "Policy layer", "Loan operations"],
    outcome:
      "An architecture for policy-driven lending decisions with a clear path toward monitoring, auditability and model evolution.",
    context: "Team research at E&M Technology House for a digital mobile loan management product, analysing requirements against the problem statement.",
    featured: true,
  },
]

export function getProject(slug: string) {
  return projects.find((project) => project.slug === slug)
}
