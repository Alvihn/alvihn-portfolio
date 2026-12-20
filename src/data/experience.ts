// Roles, dates and highlights, taken from the CV in /public. Keep the two in step.
export type Role = {
  title: string
  org: string
  place: string
  dates: string
  summary?: string
  groups: { name: string; stack?: string; points: string[] }[]
}

export const roles: Role[] = [
  {
    title: "Software Engineer / Full-Stack Developer",
    org: "E&M Technology House",
    place: "Kampala, Uganda",
    dates: "Jan 2026 – Present",
    summary: "E&M builds software for banks, insurers, SACCOs and agricultural lenders. I'm on the Logic Lords engineering team.",
    groups: [
      {
        name: "ECHO, AI customer support for a commercial bank",
        stack: "Python · Next.js",
        points: [
          "Wrote the Functional Requirements and Solution Architecture documents from the client's business requirements.",
          "Building staff sign-in on Microsoft Entra ID single sign-on, with re-verification before sensitive actions.",
          "Designing the complaints module that compiles monthly complaint reports for Bank of Uganda.",
          "Building a knowledge base on locally hosted language models, so bank documents never go to external AI services.",
        ],
      },
      {
        name: "UGAAP, agricultural value-chain financing",
        stack: "Spring Boot · Angular · microservices",
        points: [
          "Develop features on a platform linking farmers, cooperatives and lenders for agricultural credit.",
          "Trace production defects through the API gateway, Eureka, Redis and the database to their root cause, then ship the fix.",
          "Secure REST APIs with JWT and Keycloak role-based access control.",
        ],
      },
      {
        name: "Finacle core banking training",
        stack: "Finacle · SQL",
        points: [
          "Covered the full account lifecycle and Finacle's architecture, and wrote Finacle scripts and SQL against core banking tables.",
          "Scored 80% in the scripting assessment, among the top performers in the cohort.",
        ],
      },
    ],
  },
  {
    title: "Freelance IT Support Technician",
    org: "Self-employed",
    place: "Kampala, Uganda",
    dates: "2023 – 2025",
    groups: [
      {
        name: "Hardware, software and small-office networks",
        points: [
          "Diagnosed and repaired laptops and desktops for individuals and small businesses.",
          "Set up and troubleshot small-office networks: routers, switches, LAN and Wi-Fi.",
        ],
      },
    ],
  },
]

export const education = {
  degree: "Bachelor of Information Technology",
  school: "Victoria University, Kampala",
  year: "2024",
  detail: "CGPA 3.76 / 5.0, Second-Class Upper",
}
