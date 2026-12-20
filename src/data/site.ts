// Set NEXT_PUBLIC_SITE_URL to the final domain once it exists. On Vercel the
// production URL is picked up automatically until then.
const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL

export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (vercelUrl ? `https://${vercelUrl}` : "http://localhost:3000")

export const site = {
  name: "Alvin Tamale",
  title: "Alvin Tamale — Software Engineer & Systems Builder",
  description:
    "Software engineer in Kampala building intelligent systems across AI, fintech and agritech. Explore systems for operational intelligence, agricultural finance and micro-lending.",
  tagline: "I build intelligent systems that turn complex real-world problems into usable technology.",
  role: "Full-Stack Software Engineer",
  // Hero lead, first person. Facts here come from the CV in /public.
  lead:
    "I'm a full-stack engineer at E&M Technology House in Kampala, building banking and agricultural-finance software for banks, SACCOs and lenders with Spring Boot, Angular, Python and Next.js.",
  employer: "E&M Technology House",
  timezone: "Kampala, EAT (UTC+3)",
  // How quickly you usually answer an enquiry, e.g. "within one working day". Left empty, nothing is shown.
  replyTime: "",
  location: "Kampala, Uganda",
  // Shown in the hero badge only. Update or remove once you've taken a new role.
  availability: "Available for new work",
  email: "tamalealvin001@gmail.com",
  github: "https://github.com/Alvihn",
  linkedin: "https://www.linkedin.com/in/alvin-tamale-740652211",
  // Plain <a> tags skip basePath, so prefix public files by hand
  cv: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/Alvin_Tamale_CV.pdf`,
  portrait: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/alvin-portrait.webp`,
  logo: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/at-mark.png`,
}
