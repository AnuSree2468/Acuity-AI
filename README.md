# Acuity AI

An AI-powered Interview Question Recommendation Engine that analyzes a candidate's resume against a job description, calculates role alignment, identifies skill gaps, and generates personalized interview questions with expected answer points.

---

## Overview

Acuity AI helps recruiters, interviewers, and job seekers quickly understand how well a candidate matches a specific job role.

The application compares a candidate's resume with a job description, identifies matching and missing skills, calculates a role alignment score, and generates relevant technical interview questions based on the candidate's profile and the job requirements.

The application runs entirely in the browser using HTML, CSS, and JavaScript without requiring any backend or external APIs.

---

## Features

- Resume parsing
- Job Description parsing
- Skill extraction and normalization
- Role Alignment Score calculation
- Candidate strengths identification
- Missing skills detection
- Personalized interview question generation
- Expected answer elements for each interview question
- Question categorization:
  - Core Technical
  - Missing Skills
  - Project Experience
  - System Design
  - Problem Solving
- Export interview plan as Markdown
- Export interview plan as PDF
- Responsive modern UI
- Runs completely offline

---

## Technology Stack

### Frontend

- HTML5
- CSS3
- JavaScript (ES6)

### Browser APIs

- DOM API
- Local Storage (if used)
- Canvas / Print API (for PDF export)

---

## How It Works

1. Paste the candidate's resume.
2. Paste the job description.
3. Click **Generate Interview Plan**.
4. The application:
   - Extracts skills and experience from the resume.
   - Extracts required skills from the job description.
   - Matches resume skills against job requirements.
   - Calculates the Role Alignment Score.
   - Identifies strengths and missing skills.
   - Generates interview questions focused on:
     - Core Technical Skills
     - Missing Skills
     - Project Experience
     - System Design
     - Problem Solving
5. Export the generated interview plan as Markdown or PDF.

---

## Project Structure

```
Acuity-AI/
│
├── index.html
├── style.css
├── script.js
├── assets/
│
├── README.md
└── sample-data/
```

---

## Setup Instructions

### Option 1 (Recommended)

Clone the repository

```bash
git clone https://github.com/yourusername/Acuity-AI.git
```

Open the project folder.

Open `index.html` in your browser.

---

### Option 2

Open the project using Visual Studio Code.

Install the Live Server extension.

Right-click on `index.html`

Select

```
Open with Live Server
```

The application will open in your browser.

No additional installation is required.

---

## Example Workflow

Resume

↓

Resume Parser

↓

Job Description Parser

↓

Skill Matching Engine

↓

Role Alignment Score

↓

Gap Analysis

↓

Interview Question Generator

↓

Expected Answer Elements

↓

Export

---

## Assumptions

- Resume is provided as plain text.
- Job description is provided as plain text.
- Skill extraction is based on keyword matching and normalization.
- Candidate experience is estimated from the resume content.
- Missing skills are used to generate interview questions.
- The application is designed primarily for software engineering roles.
- All processing is performed locally in the browser.

---

## Trade-offs

- The application uses rule-based parsing instead of large language models.
- Resume parsing accuracy depends on the quality of the input text.
- Synonym matching covers common technical terms but is not exhaustive.
- Role alignment scoring is heuristic-based and may differ from recruiter evaluations.
- No backend database is used.
- Offline execution was prioritized over cloud-based AI services.

---

## AI Tools Used

The following AI tools were used during development:

### ChatGPT

Used for:

- Brainstorming application architecture
- Improving resume parsing logic
- Designing skill matching algorithms
- Creating interview question templates
- Improving expected answer generation
- Debugging JavaScript code
- UI improvement suggestions
- Documentation and README preparation

All AI-generated suggestions were manually reviewed, modified, tested, and integrated into the final application.

---

## Testing

The following scenarios were tested manually.

### Resume Parsing

- Simple resumes
- Multi-section resumes
- Bullet-point resumes
- Plain text resumes

### Job Description Parsing

- Backend roles
- Frontend roles
- AI/ML roles
- Full Stack roles

### Skill Matching

- Exact matches
- Partial matches
- Missing skills
- Synonym matching

### Role Alignment

Verified that the alignment score changes appropriately based on matching skills and experience.

### Interview Question Generation

Verified:

- Relevant questions are generated.
- Missing skills produce validation questions.
- Duplicate questions are avoided.
- Questions are categorized correctly.

### Export Features

- Markdown export
- PDF export

### Error Handling

Tested:

- Empty resume
- Empty job description
- Empty inputs
- Large resumes
- Large job descriptions

---

## Limitations

- Optimized for technical software engineering roles.
- Works best with structured resumes.
- Does not currently support PDF or DOCX parsing directly.
- Does not integrate with external ATS systems.
- Role scoring is heuristic-based rather than machine-learning based.

---

## Future Improvements

- PDF and DOCX upload support
- NLP-based resume parsing
- Semantic skill matching using embeddings
- ATS compatibility score
- Recruiter dashboard
- Interview answer evaluation
- AI-powered feedback after interviews
- Multi-language resume support
- LLM-based interview question generation

---

## License

This project was developed as part of a technical assessment.

It is intended for educational and demonstration purposes.

---

## Author

**Your Name**

GitHub: https://github.com/AnuSree2468

