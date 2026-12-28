import { msg } from "../i18n/language.js";

export const profile = {
  name: "Yassine Cherni",
  title: msg("Full-stack software engineer"),
  email: "yassinecherni9@gmail.com",
  phone: "+216 93 634 120",
  location: msg("Tunisia"),
  github: "https://github.com/yassinecher",
  linkedin: "https://www.linkedin.com/in/yassine-cherni-0545b8254",
  // Drop the exported PDF at public/cv/Yassine_Cherni_CV.pdf; the button appears once it is there (restart npm run dev).
  cv: "cv/Yassine_Cherni_CV.pdf",
};

// Technologies by id (technologies.js); the page links each one to the projects that use it
export const stack = [
  { group: msg("Backend"), items: ["java", "spring-boot", "spring-cloud-gateway", "spring-security", "jwt", "jpa", "symfony", "node", "express", "fastapi"] },
  { group: msg("Frontend"), items: ["typescript", "nextjs", "react", "angular", "tailwind", "threejs", "r3f"] },
  { group: msg("Data"), items: ["postgresql", "mysql", "rabbitmq", "minio"] },
  { group: msg("Delivery"), items: ["docker", "github-actions", "nginx", "azure"] },
  { group: msg("AI"), items: ["llm", "whisper", "machine-learning", "sklearn"] },
  { group: msg("Mobile"), items: ["flutter", "firebase-auth"] },
];

export const languages = [
  { name: msg("Arabic"), level: msg("Native") },
  { name: msg("French"), level: "B2" },
  { name: msg("English"), level: "B2" },
];

export const experience = [
  {
    period: msg("Feb – Jul 2026"),
    title: msg("Full-stack developer, final-year project"),
    org: "Medianet, Tunis",
    text: msg("Designed, built and deployed the Medianet Incubator platform: Spring Boot microservices, two Next.js applications and an AI coach for pitches."),
    project: "medianet-incubator",
  },
  {
    period: "2025",
    title: msg("Web developer intern"),
    org: "WEBUP, Tunis",
    text: msg("Improved the front end and the back end of client applications with Angular, Spring Boot and MySQL."),
  },
  {
    period: "2024",
    title: msg("Full-stack JavaScript intern"),
    org: msg("Web development internship, Tunisia"),
    text: msg("Responsive interfaces in React and Angular. Express.js APIs on a NoSQL database."),
  },
  {
    period: "2023",
    title: msg("Full-stack developer, bachelor's final internship"),
    org: msg("Web development internship, Tunisia"),
    text: msg("A Spring Boot API with JPA, validation and security. Angular modules and reactive forms."),
    project: "appointmentease",
  },
  {
    period: msg("2019 – now"),
    title: msg("Freelance full-stack developer"),
    org: msg("Remote"),
    text: msg("Showcase sites, dashboards, e-commerce and 3D web experiences with Next.js, React and Three.js."),
  },
];

export const education = [
  { period: "2023 – 2026", title: msg("Engineering degree in Computer Science"), org: "ESPRIT, Ariana" },
  { period: "2020 – 2023", title: msg("Higher technician diploma in Computer Science"), org: "ISET Le Kef" },
];
