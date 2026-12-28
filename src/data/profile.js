export const profile = {
  name: "Yassine Cherni",
  title: "Full-stack software engineer",
  email: "yassinecherni9@gmail.com",
  phone: "+216 93 634 120",
  location: "Tunisia",
  github: "https://github.com/yassinecher",
  linkedin: "https://www.linkedin.com/in/yassine-cherni-0545b8254",
  // Drop the exported PDF at public/cv/Yassine_Cherni_CV.pdf; the button appears once it is there (restart npm run dev).
  cv: "cv/Yassine_Cherni_CV.pdf",
};

// Technologies by id (technologies.js); the page links each one to the projects that use it
export const stack = [
  { group: "Backend", items: ["java", "spring-boot", "spring-cloud-gateway", "spring-security", "jwt", "jpa", "symfony", "node", "express", "fastapi"] },
  { group: "Frontend", items: ["typescript", "nextjs", "react", "angular", "tailwind", "threejs", "r3f"] },
  { group: "Data", items: ["postgresql", "mysql", "rabbitmq", "minio"] },
  { group: "Delivery", items: ["docker", "github-actions", "nginx", "azure"] },
  { group: "AI", items: ["llm", "whisper", "machine-learning", "sklearn"] },
  { group: "Mobile", items: ["flutter", "firebase-auth"] },
];

export const languages = [
  { name: "Arabic", level: "Native" },
  { name: "French", level: "B2" },
  { name: "English", level: "B2" },
];

export const experience = [
  {
    period: "Feb – Jul 2026",
    title: "Full-stack developer, final-year project",
    org: "Medianet, Tunis",
    text: "Designed, built and deployed the Medianet Incubator platform: Spring Boot microservices, two Next.js applications and an AI coach for pitches.",
    project: "medianet-incubator",
  },
  {
    period: "2025",
    title: "Web developer intern",
    org: "WEBUP, Tunis",
    text: "Improved the front end and the back end of client applications with Angular, Spring Boot and MySQL.",
  },
  {
    period: "2024",
    title: "Full-stack JavaScript intern",
    org: "Web development internship, Tunisia",
    text: "Responsive interfaces in React and Angular. Express.js APIs on a NoSQL database.",
  },
  {
    period: "2023",
    title: "Full-stack developer, bachelor's final internship",
    org: "Web development internship, Tunisia",
    text: "A Spring Boot API with JPA, validation and security. Angular modules and reactive forms.",
    project: "appointmentease",
  },
  {
    period: "2019 – now",
    title: "Freelance full-stack developer",
    org: "Remote",
    text: "Showcase sites, dashboards, e-commerce and 3D web experiences with Next.js, React and Three.js.",
  },
];

export const education = [
  { period: "2023 – 2026", title: "Engineering degree in Computer Science", org: "ESPRIT, Ariana" },
  { period: "2020 – 2023", title: "Higher technician diploma in Computer Science", org: "ISET Le Kef" },
];
