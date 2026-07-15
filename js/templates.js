// Synonym groups library mapping developer concepts
const SYNONYM_GROUPS = [
  ["drf", "django rest framework", "django-rest-framework"],
  ["js", "javascript", "es6", "es5", "ecmascript"],
  ["ts", "typescript"],
  ["ml", "machine learning", "deep learning", "ai"],
  ["k8s", "kubernetes", "kube"],
  ["aws", "amazon web services", "amazon-web-services", "ec2", "s3"],
  ["gcp", "google cloud platform", "google cloud"],
  ["ci/cd", "cicd", "continuous integration", "continuous deployment", "github actions", "jenkins", "pipelines"],
  ["postgres", "postgresql"],
  ["db", "database", "databases", "sql", "nosql"],
  ["html", "html5"],
  ["css", "css3"],
  ["rest api", "rest apis", "restful apis", "restful api", "apis"],
  ["git", "github", "gitlab"],
  ["react", "reactjs", "react.js"],
  ["node", "nodejs", "node.js"],
  ["docker", "containers", "containerization"],
  ["redis", "caching", "cache"]
];

// Fallback templates for mock evaluation when API key is not provided
const domainTemplates = {
  backend: {
    title: "Backend Development",
    keywords: ["python", "django", "node", "express", "postgresql", "mysql", "mongodb", "redis", "celery", "docker", "graphql", "rest api", "backend", "go", "golang", "java", "spring boot"],
    strengths: [
      "Solid understanding of backend architectures and data flows.",
      "Experience working with relational/non-relational databases and query optimizations.",
      "Proficient in building and documenting RESTful APIs."
    ],
    gaps: [
      "Containerization and microservices architecture deployment.",
      "Message queues and background task queue management.",
      "Caching strategies and database performance tuning under heavy loads."
    ]
  },
  frontend: {
    title: "Frontend Development",
    keywords: ["react", "vue", "angular", "nextjs", "vite", "typescript", "javascript", "css", "html", "sass", "tailwindcss", "webpack", "redux", "state management", "frontend", "spa"],
    strengths: [
      "Strong command of modern JavaScript/TypeScript and single-page applications.",
      "Experience with modern UI layout techniques (CSS Grid, Flexbox, Custom Properties).",
      "Familiarity with component-driven architectures and standard state management libraries."
    ],
    gaps: [
      "Web performance metrics optimization (LCP, FID, CLS).",
      "Client-side caching and offline capabilities (Service Workers).",
      "Comprehensive frontend testing workflows (unit, integration, E2E)."
    ]
  },
  devops: {
    title: "DevOps & Cloud Engineering",
    keywords: ["aws", "docker", "kubernetes", "k8s", "terraform", "ci/cd", "github actions", "jenkins", "ansible", "prometheus", "grafana", "devops", "cloud", "linux", "nginx", "helm"],
    strengths: [
      "Experience with containerization workflows using Docker.",
      "Familiarity with Infrastructure as Code principles.",
      "Knowledge of continuous integration and continuous deployment (CI/CD) pipelines."
    ],
    gaps: [
      "Orchestration of high-availability containers at scale (Kubernetes).",
      "Dynamic monitoring, alerting, and centralized log aggregation.",
      "Advanced network security configurations and IAM permission auditing."
    ]
  },
  generic: {
    title: "Software Engineering Core",
    keywords: [],
    strengths: [
      "Demonstrated ability to solve software development problems.",
      "Experience participating in team environments and building applications.",
      "Understands standard software lifecycle and version control operations."
    ],
    gaps: [
      "In-depth experience with large-scale distributed architectures.",
      "Writing comprehensive unit, integration, and automated system tests.",
      "Systematic debugging and bottleneck identification in complex system layers."
    ]
  }
};

/**
 * Normalizes text to simplify matching
 * @param {string} text 
 * @returns {string}
 */
function normalizeText(text) {
  return text
    .toLowerCase()
    .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Searches synonym database for a technology name, stripping parentheses
 * @param {string} skill 
 * @returns {string[]}
 */
function getSynonyms(skill) {
  const norm = skill.toLowerCase().trim();
  const stripped = norm.replace(/\s*\([^)]*\)/g, '').trim();
  const group = SYNONYM_GROUPS.find(g => g.includes(norm) || g.includes(stripped));
  if (group) return group;
  return [norm, stripped].filter(Boolean);
}

/**
 * Parses resume text into segmented records using contains-based matching
 * @param {string} text 
 * @returns {object}
 */
function parseResumeText(text) {
  if (!text) {
    return { skills: [], projects: [], education: [], certifications: [], experience: [], yearsOfExperience: 0 };
  }

  const lines = text.split('\n');
  const sections = {
    skills: [],
    projects: [],
    education: [],
    certifications: [],
    experience: [],
    general: []
  };

  let currentSection = 'general';

  lines.forEach(line => {
    const trimmed = line.trim();
    if (!trimmed) return;

    const cleanLine = trimmed.replace(/^[#\-\*\s✓•▪\d\.\:\(\)]+/g, '').trim().toLowerCase();

    let matchedHeader = null;
    if (cleanLine.length < 40) {
      if (cleanLine.includes('skill') || cleanLine.includes('technolog') || cleanLine.includes('competenc') || cleanLine.includes('expertise') || cleanLine.includes('tool')) {
        matchedHeader = 'skills';
      } else if (cleanLine.includes('project') || cleanLine.includes('portfolio')) {
        matchedHeader = 'projects';
      } else if (cleanLine.includes('experienc') || cleanLine.includes('work') || cleanLine.includes('employ') || cleanLine.includes('histor')) {
        matchedHeader = 'experience';
      } else if (cleanLine.includes('educat') || cleanLine.includes('academ') || cleanLine.includes('qualific') || cleanLine.includes('school') || cleanLine.includes('college') || cleanLine.includes('university') || cleanLine.includes('degree')) {
        matchedHeader = 'education';
      } else if (cleanLine.includes('certif') || cleanLine.includes('credential') || cleanLine.includes('course') || cleanLine.includes('license')) {
        matchedHeader = 'certifications';
      }
    }

    if (matchedHeader) {
      currentSection = matchedHeader;
    } else {
      sections[currentSection].push(trimmed);
    }
  });

  // Split skill lines into specific keywords, separating parentheses (e.g. Django REST Framework (DRF))
  const skills = [];
  sections.skills.forEach(line => {
    const parts = line.includes(':') ? line.split(':').slice(1).join(':') : line;
    parts.split(/[,;\t|•\-\*▪✓]|\band\b/i).forEach(item => {
      const s = item.trim().replace(/^[•\-\*▪✓\s\d\.]+/, '').trim();
      if (s) {
        const parenMatch = s.match(/([^(]+)\(([^)]+)\)/);
        if (parenMatch) {
          const main = parenMatch[1].trim();
          const abbr = parenMatch[2].trim();
          if (main.length < 35 && main.length > 1) skills.push(main);
          if (abbr.length < 35 && abbr.length > 1) skills.push(abbr);
        } else {
          if (s.length < 35 && s.length > 1) {
            skills.push(s);
          }
        }
      }
    });
  });

  // If skills list is empty, scan text body for matching domain keywords
  if (skills.length === 0) {
    const allWords = normalizeText(text);
    const vocab = ["python", "django", "node", "express", "postgresql", "mysql", "mongodb", "redis", "celery", "docker", "graphql", "rest api", "go", "golang", "java", "spring boot", "react", "vue", "angular", "nextjs", "vite", "typescript", "javascript", "css", "html", "sass", "tailwindcss", "webpack", "redux", "aws", "kubernetes", "k8s", "terraform", "ci/cd", "github actions", "jenkins", "ansible", "prometheus", "grafana"];
    vocab.forEach(tech => {
      if (new RegExp(`\\b${tech}\\b`, 'i').test(allWords)) {
        skills.push(tech);
      }
    });
  }

  // Calculate experience years strictly by scanning experience section dates at a month-level accuracy
  let yearsOfExperience = 0;
  const experienceText = sections.experience.join('\n');
  const dateSpanRegex = /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)?[a-z]*\.?\s*(\d{4})\s*[-–to\s]+\s*(present|current|(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)?[a-z]*\.?\s*(\d{4}))\b/gi;
  let match;
  let accumulatedMonths = 0;
  const currentYear = 2026;
  const currentMonth = 6; // July (0-indexed)
  const monthMap = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };

  while ((match = dateSpanRegex.exec(experienceText)) !== null) {
    const startMonthStr = match[1] ? match[1].toLowerCase() : 'jan';
    const startYear = parseInt(match[2]);
    const startMonth = monthMap[startMonthStr] !== undefined ? monthMap[startMonthStr] : 0;
    
    let endYear, endMonth;
    const endVal = match[3].toLowerCase();
    
    if (endVal.includes('pres') || endVal.includes('curr')) {
      endYear = currentYear;
      endMonth = currentMonth;
    } else {
      const endMonthStr = match[4] ? match[4].toLowerCase() : 'dec';
      endYear = parseInt(match[5]);
      endMonth = monthMap[endMonthStr] !== undefined ? monthMap[endMonthStr] : 11;
    }
    
    const diffMonths = (endYear - startYear) * 12 + (endMonth - startMonth);
    if (diffMonths > 0) {
      accumulatedMonths += diffMonths;
    }
  }

  // If no date found in experience, check entire text as fallback but ignore education
  if (accumulatedMonths === 0) {
    const nonAcadText = [...sections.experience, ...sections.projects, ...sections.general].join('\n');
    while ((match = dateSpanRegex.exec(nonAcadText)) !== null) {
      const startMonthStr = match[1] ? match[1].toLowerCase() : 'jan';
      const startYear = parseInt(match[2]);
      const startMonth = monthMap[startMonthStr] !== undefined ? monthMap[startMonthStr] : 0;
      
      let endYear, endMonth;
      const endVal = match[3].toLowerCase();
      
      if (endVal.includes('pres') || endVal.includes('curr')) {
        endYear = currentYear;
        endMonth = currentMonth;
      } else {
        const endMonthStr = match[4] ? match[4].toLowerCase() : 'dec';
        endYear = parseInt(match[5]);
        endMonth = monthMap[endMonthStr] !== undefined ? monthMap[endMonthStr] : 11;
      }
      
      const diffMonths = (endYear - startYear) * 12 + (endMonth - startMonth);
      if (diffMonths > 0) {
        accumulatedMonths += diffMonths;
      }
    }
  }

  // Look for text-based claims like "5+ years of experience"
  const explicitYearsRegex = /\b(\d{1,2})\+?\s*years?(?:\s+of)?(?:\s+experience)?\b/gi;
  let maxExplicit = 0;
  while ((match = explicitYearsRegex.exec(text)) !== null) {
    const years = parseInt(match[1]);
    if (years > maxExplicit && years < 45) {
      maxExplicit = years;
    }
  }

  yearsOfExperience = Math.max(Math.round(accumulatedMonths / 12), maxExplicit);
  if (yearsOfExperience === 0 && sections.experience.length > 0) {
    yearsOfExperience = 1; // logical fallback if section has contents
  }

  return {
    skills,
    projects: sections.projects,
    education: sections.education,
    certifications: sections.certifications,
    experience: sections.experience,
    yearsOfExperience
  };
}

/**
 * Parses JD text into structured segments using contains-based checks
 * @param {string} text 
 * @returns {object}
 */
function parseJDText(text) {
  if (!text) {
    return { requiredSkills: [], preferredSkills: [], responsibilities: [], experienceRequired: 0 };
  }

  const lines = text.split('\n');
  const sections = {
    required: [],
    preferred: [],
    responsibilities: [],
    general: []
  };

  let currentSection = 'general';

  lines.forEach(line => {
    const trimmed = line.trim();
    if (!trimmed) return;

    const cleanLine = trimmed.replace(/^[#\-\*\s✓•▪\d\.\:\(\)]+/g, '').trim().toLowerCase();

    let matchedHeader = null;
    if (cleanLine.length < 40) {
      if (cleanLine.includes('require') || cleanLine.includes('must have') || cleanLine.includes('qualification') || cleanLine.includes('look for')) {
        matchedHeader = 'required';
      } else if (cleanLine.includes('prefer') || cleanLine.includes('nice to') || cleanLine.includes('plus') || cleanLine.includes('desir') || cleanLine.includes('bonus')) {
        matchedHeader = 'preferred';
      } else if (cleanLine.includes('responsibilit') || cleanLine.includes('duties') || cleanLine.includes('role') || cleanLine.includes('do')) {
        matchedHeader = 'responsibilities';
      }
    }

    if (matchedHeader) {
      currentSection = matchedHeader;
    } else {
      sections[currentSection].push(trimmed);
    }
  });

  const requiredSkills = [];
  const preferredSkills = [];

  const extractSkills = (sourceLines, targetArr) => {
    sourceLines.forEach(line => {
      const parts = line.includes(':') ? line.split(':').slice(1).join(':') : line;
      parts.split(/[,;\t|•\-\*▪✓]|\band\b/i).forEach(item => {
        const s = item.trim().replace(/^[•\-\*▪✓\s\d\.]+/, '').trim();
        if (s && s.length < 35 && s.length > 1) {
          targetArr.push(s);
        }
      });
    });
  };

  extractSkills(sections.required, requiredSkills);
  extractSkills(sections.preferred, preferredSkills);

  // Fallback scanner using keyword vocab list if parsing missed sections
  if (requiredSkills.length === 0) {
    const vocab = ["python", "django", "node", "express", "postgresql", "mysql", "mongodb", "redis", "celery", "docker", "graphql", "rest api", "go", "golang", "java", "spring boot", "react", "vue", "angular", "nextjs", "vite", "typescript", "javascript", "css", "html", "sass", "tailwindcss", "webpack", "redux", "aws", "kubernetes", "k8s", "terraform", "ci/cd", "github actions", "jenkins", "ansible", "prometheus", "grafana", "pandas", "scikit-learn", "tensorflow"];
    const lowercaseJd = text.toLowerCase();
    vocab.forEach(tech => {
      if (new RegExp(`\\b${tech}\\b`, 'i').test(lowercaseJd)) {
        requiredSkills.push(tech);
      }
    });
  }

  // Parse required experience years
  let experienceRequired = 0;
  const expRegex = /(?:(\d{1,2})\+?\s*years?)/gi;
  let match;
  while ((match = expRegex.exec(text)) !== null) {
    const years = parseInt(match[1]);
    if (years > experienceRequired && years < 20) {
      experienceRequired = years;
    }
  }

  return {
    requiredSkills: [...new Set(requiredSkills)],
    preferredSkills: [...new Set(preferredSkills)],
    responsibilities: sections.responsibilities,
    experienceRequired
  };
}

/**
 * Normalizes lists and matches skills using fuzzy/synonym lookups
 * @param {object} resumeData 
 * @param {object} jdData 
 * @returns {object}
 */
function matchSkillsWithSynonyms(resumeData, jdData) {
  const matched = [];
  const missing = [];

  const resumeSkillsLower = resumeData.skills.map(s => s.toLowerCase().trim());
  const resumeTextLower = [
    ...resumeData.skills,
    ...resumeData.projects,
    ...resumeData.experience
  ].join(" ").toLowerCase();

  const allJdSkills = [...new Set([...jdData.requiredSkills, ...jdData.preferredSkills])];

  allJdSkills.forEach(jdSkill => {
    const synonyms = getSynonyms(jdSkill);
    let isMatched = false;
    let confidence = 0;
    let foundSource = "";

    // 1. Direct match in skills section
    for (const syn of synonyms) {
      if (resumeSkillsLower.includes(syn)) {
        isMatched = true;
        confidence = 98;
        foundSource = "Resume Skills List";
        break;
      }
      
      // Secondary check: if any parsed resume skill contains the synonym
      for (const rSkill of resumeSkillsLower) {
        if (rSkill === syn || rSkill.includes(syn) || syn.includes(rSkill)) {
          isMatched = true;
          confidence = 90;
          foundSource = "Resume Skills List";
          break;
        }
      }
      if (isMatched) break;
    }

    // 2. Mentioned in experience or projects description (context match)
    if (!isMatched) {
      for (const syn of synonyms) {
        const regex = new RegExp(`\\b${syn.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')}\\b`, 'i');
        if (regex.test(resumeTextLower)) {
          isMatched = true;
          confidence = 80;
          foundSource = "Experience Narrative";
          break;
        }
      }
    }

    // 3. Fuzzy overlap matching
    if (!isMatched) {
      for (const s of resumeSkillsLower) {
        if (s.length > 4 && jdSkill.length > 4 && (s.includes(jdSkill.toLowerCase()) || jdSkill.toLowerCase().includes(s))) {
          isMatched = true;
          confidence = 60;
          foundSource = "Fuzzy Approximate";
          break;
        }
      }
    }

    if (isMatched) {
      matched.push({
        skill: jdSkill,
        confidence,
        source: foundSource
      });
    } else {
      missing.push(jdSkill);
    }
  });

  return { matched, missing };
}

/**
 * Calculates a multi-weighted alignment score
 * @param {object} resumeData 
 * @param {object} jdData 
 * @param {object} matchingResults 
 * @returns {number}
 */
function calculateAlignmentScore(resumeData, jdData, matchingResults) {
  const requiredJdSkills = jdData.requiredSkills.map(s => s.toLowerCase());
  if (requiredJdSkills.length === 0) return 75;

  const matchedRequired = matchingResults.matched.filter(m => requiredJdSkills.includes(m.skill.toLowerCase()));
  const totalRequired = requiredJdSkills.length;
  
  // 1. Skill Match Score (40% Weight)
  const skillRatio = totalRequired > 0 ? (matchedRequired.length / totalRequired) : 1;
  const avgConfidence = matchedRequired.length > 0
    ? (matchedRequired.reduce((sum, item) => sum + item.confidence, 0) / matchedRequired.length) / 100
    : 0.5;
  const skillScore = skillRatio * 40 * (0.4 + 0.6 * avgConfidence);

  // 2. Experience Match Score (30% Weight)
  let expScore = 30;
  if (jdData.experienceRequired > 0) {
    const ratio = resumeData.yearsOfExperience / jdData.experienceRequired;
    expScore = Math.min(30, ratio * 30);
  }

  // 3. Project Relevance Score (20% Weight)
  const projectsText = resumeData.projects.join(" ").toLowerCase();
  let projectMatchCount = 0;
  matchedRequired.forEach(m => {
    const synonyms = getSynonyms(m.skill);
    for (const syn of synonyms) {
      if (projectsText.includes(syn)) {
        projectMatchCount++;
        break;
      }
    }
  });
  const projectScore = totalRequired > 0 ? Math.min(20, (projectMatchCount / totalRequired) * 30) : 20;

  // 4. Missing Skills Penalty (Max deduction: 20 points)
  const missingRequiredCount = requiredJdSkills.filter(req => 
    !matchingResults.matched.some(m => getSynonyms(m.skill).some(syn => getSynonyms(req).includes(syn)))
  ).length;
  const penalty = Math.min(20, missingRequiredCount * 4);

  return Math.max(15, Math.min(98, Math.round(skillScore + expScore + projectScore - penalty)));
}

/**
 * Builds smart structured questions targeting gaps and technical skills dynamically
 * @param {string[]} missingSkills 
 * @param {object[]} matchedSkills 
 * @param {string} domain 
 * @returns {object[]}
 */
function createCustomizedQuestions(missingSkills, matchedSkills, domain) {
  const questions = [];

  // 1. Gaps Questions: Focus on required missing tech stack
  const cleanMissing = missingSkills.map(s => s.toUpperCase());
  
  if (cleanMissing.includes("CELERY") || cleanMissing.includes("REDIS")) {
    questions.push({
      id: `smart-q-gap-celery`,
      text: "How would you design a distributed email-processing service using a message broker like Redis and a worker system like Celery? Explain the flow.",
      difficulty: "Medium",
      type: "gap",
      expectedPoints: [
        "Broker storage roles separate from web server logs",
        "Configuring parallel Celery worker concurrency threads",
        "Writing retry strategies with backoff for API connectivity failures",
        "Handling backpressure and long-running job timeouts"
      ],
      reason: "Celery/Redis background task queues are required in the JD but missing from the resume."
    });
  }

  if (cleanMissing.includes("DOCKER") || cleanMissing.includes("CONTAINERS")) {
    questions.push({
      id: `smart-q-gap-docker`,
      text: "Describe how you would structure a multi-stage Dockerfile for a production web application. What guidelines do you follow to minimize layer sizes?",
      difficulty: "Medium",
      type: "gap",
      expectedPoints: [
        "Separating build dependencies from runtime dependencies using FROM statements",
        "Leveraging build layer caches by ordering package copying logically",
        "Using lightweight base images like Alpine or distroless",
        "Cleaning cache layers in the same RUN line they are generated"
      ],
      reason: "Docker containerization is critical for the staging flow but is not mentioned in the candidate's resume."
    });
  }

  if (cleanMissing.includes("KUBERNETES") || cleanMissing.includes("K8S")) {
    questions.push({
      id: `smart-q-gap-k8s`,
      text: "Explain how Kubernetes rolling updates achieve zero-downtime deployments. What is the role of liveness and readiness probes?",
      difficulty: "Hard",
      type: "gap",
      expectedPoints: [
        "Configuring maxSurge and maxUnavailable variables in deployment manifests",
        "Readiness probes checking if application is initialized and accepting requests",
        "Liveness probes restarting unhealthy containers automatically",
        "Service proxy router updates shifting traffic to active container replicas"
      ],
      reason: "Orchestration scale (Kubernetes) is missing from the candidate's experience profile."
    });
  }

  if (cleanMissing.includes("TERRAFORM")) {
    questions.push({
      id: `smart-q-gap-terraform`,
      text: "What is Infrastructure as Code (IaC)? How does Terraform keep track of actual infrastructure states, and how do you prevent configuration drift?",
      difficulty: "Medium",
      type: "gap",
      expectedPoints: [
        "Maintaining cloud state records in TF State files (stored in remote storage like S3)",
        "Locking database tables during execution to prevent concurrent operations",
        "Performing 'terraform plan' to evaluate delta shifts before apply cycles",
        "Importing pre-existing cloud configurations into code files"
      ],
      reason: "Infrastructure as Code requirements are highlighted in the JD but not covered in the candidate's profile."
    });
  }

  // Fallback generic gap question if no custom gap was added
  if (questions.length === 0 && cleanMissing.length > 0) {
    const primaryMissing = cleanMissing[0];
    questions.push({
      id: `smart-q-gap-generic`,
      text: `We noted that ${primaryMissing} is key to our team workflow. What is your conceptual familiarity with ${primaryMissing}, and how would you ramp up?`,
      difficulty: "Easy",
      type: "gap",
      expectedPoints: [
        `Explaining basic use cases of ${primaryMissing}`,
        "Ramping up via documentation, quickstart sandbox projects, and codebase observation",
        "Comparing with matching technologies they already know",
        "Proactively looking at existing code structures"
      ],
      reason: `${primaryMissing} is required in the job description but not highlighted on the candidate's resume.`
    });
  }

  // 2. Core Technical Questions (from matched required skills)
  const matchedRequired = matchedSkills.filter(m => m.confidence > 70);
  if (matchedRequired.length > 0) {
    const tech = matchedRequired[0].skill.toUpperCase();
    
    if (tech.includes("PYTHON") || tech.includes("DJANGO")) {
      questions.push({
        id: `smart-q-tech-django`,
        text: "A Django application's API endpoints are running slow. Explain how you would profile, diagnose, and optimize slow DB queries.",
        difficulty: "Hard",
        type: "technical",
        expectedPoints: [
          "Running 'EXPLAIN ANALYZE' on slow raw SQL statements",
          "Resolving N+1 query loops using select_related and prefetch_related",
          "Applying pagination/slicing on active QuerySets",
          "Adding model indexes on frequently queried/joined fields"
        ],
        reason: "Validates technical depth with Django/Python database optimizations, which are critical matching skills."
      });
    } else if (tech.includes("REACT") || tech.includes("JAVASCRIPT")) {
      questions.push({
        id: `smart-q-tech-react`,
        text: "How do you optimize rendering loops in a React single page application? Discuss component memoization and DOM virtualization.",
        difficulty: "Hard",
        type: "technical",
        expectedPoints: [
          "Preventing unnecessary redraws using React.memo, useMemo, and useCallback",
          "Rendering visible list cards dynamically using React-Window or React-Virtual",
          "Pinpointing heavy computation blocks using React Profiler",
          "Batching state changes to reduce DOM draw iterations"
        ],
        reason: "Verifies React/JavaScript expertise highlighted on the candidate's resume."
      });
    } else {
      questions.push({
        id: `smart-q-tech-generic`,
        text: `Explain some core performance optimization practices you follow when working with ${tech}.`,
        difficulty: "Medium",
        type: "technical",
        expectedPoints: [
          "Memory management and profiling checks",
          "Leveraging asynchronous workflows where appropriate",
          "Code structuring patterns and lint checks",
          "Avoiding common overhead anti-patterns"
        ],
        reason: `Evaluates technical optimization depth in ${tech}, which matches the candidate's profile.`
      });
    }
  }

  // 3. Project Experience Question
  questions.push({
    id: `smart-q-experience`,
    text: "Can you detail a complex scaling or integration challenge in a project listed on your resume? Explain the architecture and your debugging workflow.",
    difficulty: "Medium",
    type: "experience",
    expectedPoints: [
      "Defining clear architecture topology (servers, databases, network routes)",
      "Pinpointing a concrete engineering constraint (e.g., race conditions, lock limits)",
      "Describing automated tests or profiling routines applied to isolate the root cause",
      "Detailing trade-offs, deployment steps, and retrospect checks"
    ],
    reason: "Assesses authenticity of projects and general architectural ownership capabilities."
  });

  // 4. System Design Question
  questions.push({
    id: `smart-q-sys-design`,
    text: "How would you design a scalable public API rate limiter to prevent denial of service attacks? Discuss data stores and algorithms.",
    difficulty: "Hard",
    type: "system-design",
    expectedPoints: [
      "Choosing rate limiting algorithms (Token Bucket, Sliding Window Log)",
      "Leveraging in-memory caches (Redis) to log requests with TTLs",
      "Returning HTTP status 429 along with X-RateLimit headers",
      "Deploying checking middleware at API gateway levels"
    ],
    reason: "Evaluates standard system design and distributed architecture scalability awareness."
  });

  // 5. Problem Solving Question
  questions.push({
    id: `smart-q-prob-solving`,
    text: "You need to update a production database table containing millions of rows with a new schema field. How do you implement this safely without locks or downtime?",
    difficulty: "Hard",
    type: "problem-solving",
    expectedPoints: [
      "Running schema migrations in distinct steps (adding column first, loading data, then adding constraints)",
      "Setting default values at application levels rather than DB levels to avoid table write locks",
      "Running data backfills in small indexed batches during low traffic hours",
      "Ensuring rollback backward-compatibility configurations"
    ],
    reason: "Evaluates practical production database operations and defensive coding practices."
  });

  // Slice to guarantee exactly 5 questions are returned
  return questions.slice(0, 5);
}

/**
 * Builds matching summary report with confidence metadata
 * @param {string} resumeText 
 * @param {string} jdText 
 * @returns {object}
 */
function generateMockReport(resumeText, jdText) {
  const resumeData = parseResumeText(resumeText);
  const jdData = parseJDText(jdText);
  
  // Match skills with fuzzy synonym parser
  const matchResult = matchSkillsWithSynonyms(resumeData, jdData);
  
  // Calculate role alignment score
  const score = calculateAlignmentScore(resumeData, jdData, matchResult);

  // Classify candidate domain
  let selectedDomain = "generic";
  let maxMatches = 0;
  for (const [domainName, domain] of Object.entries(domainTemplates)) {
    if (domainName === "generic") continue;
    let matches = 0;
    domain.keywords.forEach(kw => {
      const syns = getSynonyms(kw);
      syns.forEach(syn => {
        if (jdText.toLowerCase().includes(syn)) matches += 2;
        if (resumeText.toLowerCase().includes(syn)) matches += 1;
      });
    });
    if (matches > maxMatches) {
      maxMatches = matches;
      selectedDomain = domainName;
    }
  }

  // Create strengths with confidence details
  const strengths = [];
  if (matchResult.matched.length > 0) {
    const highConf = matchResult.matched.filter(m => m.confidence > 85).slice(0, 3);
    if (highConf.length > 0) {
      highConf.forEach(m => {
        strengths.push(`${m.skill} (Verified on Resume — Confidence: ${m.confidence}%)`);
      });
    } else {
      const best = matchResult.matched.slice(0, 3);
      best.forEach(m => {
        strengths.push(`${m.skill} (Context match — Confidence: ${m.confidence}%)`);
      });
    }
  } else {
    strengths.push("General programming logic (Baseline match — Confidence: 60%)");
  }
  
  // Certifications/Education strengths
  if (resumeData.education.length > 0) {
    strengths.push(`Academic credentials verified: ${resumeData.education[0]} (Confidence: 95%)`);
  }
  if (resumeData.yearsOfExperience > 0) {
    strengths.push(`Acquired total parsed professional experience: ${resumeData.yearsOfExperience} years (Confidence: 90%)`);
  }

  // Create skills to validate (missing)
  const gaps = [];
  const requiredList = jdData.requiredSkills.map(s => s.toLowerCase());
  const missingRequired = matchResult.missing.filter(m => requiredList.includes(m.toLowerCase())).slice(0, 3);
  
  if (missingRequired.length > 0) {
    missingRequired.forEach(skill => {
      gaps.push(`${skill} (Required in JD, missing from Resume — Unclear)`);
    });
  } else {
    matchResult.missing.slice(0, 3).forEach(skill => {
      gaps.push(`${skill} (Preferred tech stack, absent on Resume — Unclear)`);
    });
  }

  if (gaps.length === 0) {
    gaps.push("No major skill gaps identified in JD requirements. Validate depth of core tech stack.");
  }

  // Generate customized non-duplicate questions
  const questions = createCustomizedQuestions(matchResult.missing, matchResult.matched, selectedDomain);

  return {
    alignmentScore: score,
    strengths: strengths.slice(0, 4),
    gaps: gaps.slice(0, 4),
    questions
  };
}
