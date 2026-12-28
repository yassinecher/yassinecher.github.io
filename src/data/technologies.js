import { msg, named } from "../i18n/language.js";

// Every technology on the site, once. Projects (src/projects/*), their architectures and the list
// of what I work with all refer to these ids, so a name is never written two ways;
// `npm run check` (part of the build) fails if an id is unknown.

export const groups = [
  {
    name: msg("Languages"),
    items: {
      java: "Java",
      typescript: "TypeScript",
      python: "Python",
      php: "PHP",
      dart: "Dart",
    },
  },
  {
    name: msg("Back end"),
    items: {
      "spring-boot": "Spring Boot",
      "spring-cloud-gateway": "Spring Cloud Gateway",
      eureka: "Eureka",
      "spring-security": "Spring Security",
      jwt: "JWT",
      jpa: "JPA / Hibernate",
      symfony: "Symfony",
      doctrine: "Doctrine",
      twig: "Twig",
      node: "Node.js",
      express: "Express",
      fastapi: "FastAPI",
      flask: "Flask",
      n8n: "n8n",
    },
  },
  {
    name: msg("Front end"),
    items: {
      nextjs: "Next.js",
      react: "React",
      angular: "Angular",
      "angular-material": "Angular Material",
      "angular-ssr": "Angular Universal",
      primeng: "PrimeNG",
      tailwind: "Tailwind CSS",
      radix: "Radix UI",
      zustand: "Zustand",
      jotai: "Jotai",
      chartjs: "Chart.js",
      leaflet: "Leaflet",
      mapbox: "Mapbox",
      threejs: "Three.js",
      r3f: "React Three Fiber",
      lenis: "Lenis",
      mdx: "MDX",
      vite: "Vite",
      wordpress: "WordPress",
      elementor: "Elementor",
    },
  },
  {
    name: msg("Data and messages"),
    items: {
      postgresql: "PostgreSQL",
      mysql: "MySQL",
      sqlite: "SQLite",
      firestore: "Cloud Firestore",
      firebase: "Firebase Realtime Database",
      prisma: "Prisma",
      rabbitmq: "RabbitMQ",
      minio: "MinIO",
      cloudinary: "Cloudinary",
      "realtime-cloud": msg("Real-time cloud"),
    },
  },
  {
    name: msg("Accounts and calls"),
    items: {
      nextauth: "NextAuth",
      "firebase-auth": "Firebase Auth",
      apirtc: "ApiRTC",
    },
  },
  {
    name: msg("Building and running"),
    items: {
      docker: "Docker",
      kubernetes: "Kubernetes",
      helm: "Helm",
      jenkins: "Jenkins",
      "github-actions": "GitHub Actions",
      "github-pages": "GitHub Pages",
      nginx: "nginx",
      sonarqube: "SonarQube",
      azure: "Azure",
    },
  },
  {
    name: msg("AI and machine learning"),
    items: {
      llm: msg("Language models"),
      openai: "OpenAI API",
      gemini: "Gemini",
      whisper: "faster-whisper",
      "machine-learning": msg("Machine learning"),
      sklearn: "scikit-learn",
      pandas: "pandas",
      numpy: "NumPy",
      jupyter: "Jupyter",
      selenium: "Selenium",
    },
  },
  {
    name: msg("Mobile and devices"),
    items: {
      flutter: "Flutter",
      getx: "GetX",
      "fl-chart": "fl_chart",
      sensors: msg("Sensors"),
      microcontrollers: msg("Microcontrollers"),
    },
  },
];

/** id → name */
export const technologies = Object.assign({}, ...groups.map((group) => group.items));

/** Its name in the language of the page */
export const nameOf = (id) => named(technologies[id]);

/** Written on a part only when it has nothing more precise: "Spring Boot" already says Java. */
export const isLanguage = (id) => id in groups[0].items;

/** "spring-boot@3" → { id: "spring-boot", name: "Spring Boot", label: "Spring Boot 3" } */
export const tech = (reference) => {
  const [id, version] = reference.split("@");
  const name = nameOf(id);
  if (!name) throw new Error(`Unknown technology "${reference}"`);
  return { id, name, label: version ? `${name} ${version}` : name };
};
