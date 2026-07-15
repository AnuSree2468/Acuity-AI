// Pre-defined sample data for testing the application instantly
const PRESETS = {
  backend: {
    resume: `ALEX RIVERA
Backend Developer | alex.rivera@email.com | GitHub: github.com/alexr-dev

TECHNICAL SKILLS:
- Languages: Python, JavaScript, SQL (PostgreSQL, MySQL)
- Frameworks: Django, Django REST Framework (DRF), Express.js
- Developer Tools: Git, Postman, API documentation

PROFESSIONAL EXPERIENCE:
Backend Engineer | CloudScale Tech (2024 - Present)
- Developed and optimized RESTful APIs using Django and PostgreSQL.
- Reduced database response times by 30% through index optimization and query refactoring.
- Designed schema architectures and handled Django migrations for multiple production microservices.
- Collaborated on integration tests and unit testing workflows using pytest.

PROJECTS:
- BookCart API: A high-performance book search and cart management REST API utilizing Django and PostgreSQL.
- Real-Time Chat Engine: Single-page chat application utilizing Node.js, Express, and WebSockets.`,
    jd: `Senior Python Backend Engineer

We are seeking a senior backend engineer to join our high-growth platform team.

REQUIREMENTS:
- Strong experience with Python, Django, and Django REST Framework.
- Expertise in database design and query tuning under load (PostgreSQL).
- Mandatory experience containerizing applications using Docker.
- Experience with background task queues using Celery and Redis message brokers.
- Familiarity with CI/CD deployment pipelines (GitHub Actions, AWS).

RESPONSIBILITIES:
- Maintain core business microservices.
- Dockerize applications for staging and deployment.
- Design background task pipelines for transactional emails and report compilations.`
  },
  frontend: {
    resume: `MEGAN CHEN
Frontend Engineer | megan.chen@email.com | Portfolio: meganchen.dev

TECHNICAL SKILLS:
- Web Core: HTML5, CSS3, JavaScript (ES6+ / JS), TypeScript (TS)
- Frameworks: React, Redux Toolkit
- Layout & Design: TailwindCSS, CSS Modules, Figma translation
- Testing & Tooling: Jest, Webpack, Git

PROFESSIONAL EXPERIENCE:
Frontend Developer | PixelCraft Solutions (2023 - Present)
- Developed complex, responsive single-page applications using React and TailwindCSS.
- Managed global state hierarchies utilizing Redux Toolkit, ensuring predictable data flows.
- Partnered with UI/UX designers to implement interactive components matching high-fidelity Figma files.
- Refactored rendering loops, improving initial load score by 15%.

PROJECTS:
- FinTrack Dashboard: Interactive financial analytics dashboard plotting historical metrics using Chart.js.
- TaskFlow Board: Agile Kanban board with drag-and-drop mechanics built using React-Beautiful-DND.`,
    jd: `Senior Frontend Developer

REQUIREMENTS:
- Deep React expertise, TypeScript (TS), state management (Redux).
- Visual optimization skills (TailwindCSS, responsive layouts).
- Experience testing using Jest/React Testing Library.
- Knowledge of server-side frameworks (Next.js is a plus).
- Offline client-side cache experience (Service Workers, PWA).`
  },
  devops: {
    resume: `JORDAN TAYLOR
Junior Cloud Admin | jordan.t@email.com

TECHNICAL SKILLS:
- Systems: Linux (RedHat, Ubuntu Server)
- Containers: Docker
- Scripting: Bash, basic Python
- Automation: Git, simple webhooks
- Public Cloud: AWS (EC2, S3, Route53)

PROFESSIONAL EXPERIENCE:
Junior Infrastructure Analyst | SafeNet Systems (2024 - Present)
- Automated database backups to AWS S3 using Cron and Bash scripting.
- Configured Linux servers hosting Nginx proxy managers.
- Maintained Docker configurations for development environments.
- Maintained network access protocols (Security Groups, IAM policies).

PROJECTS:
- Watcher: A custom system health check daemon reporting uptime metrics to Slack webhooks.
- DockerDeploy: Scripted pipeline to pull git repositories and trigger automated Docker restarts.`,
    jd: `Cloud Infrastructure Engineer

REQUIREMENTS:
- Experience setting up Docker environments.
- CI/CD pipelines orchestration (GitHub Actions, Jenkins).
- Scripting (Bash, Python).
- Cloud administration experience (AWS, IAM).
- Infrastructure as Code (Terraform) is highly desirable.
- Large scale clusters management (Kubernetes / k8s).`
  }
};

class App {
  constructor() {
    this.state = {
      apiKey: localStorage.getItem('gemini_api_key') || '',
      resumeText: '',
      jdText: '',
      focusArea: 'all',
      strengths: [],
      gaps: [],
      questions: [],
      activeFilter: 'all',
      theme: localStorage.getItem('app_theme') || 'dark',
      alignmentScore: 0
    };
  }

  init() {
    // Apply styling theme
    document.documentElement.setAttribute('data-theme', this.state.theme);
    this.updateThemeButton();

    // Theme toggle listener
    const themeBtn = document.getElementById('themeToggleBtn');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => this.toggleTheme());
    }

    // Populate API Key input in modal if stored
    const apiKeyInput = document.getElementById('apiKeyInput');
    if (apiKeyInput) {
      apiKeyInput.value = this.state.apiKey;
    }
    this.updateApiKeyBadge();

    // Setup filter tab click listeners
    const filterTabs = document.getElementById('filterTabs');
    if (filterTabs) {
      filterTabs.addEventListener('click', (e) => {
        const tab = e.target.closest('.filter-tab');
        if (tab) {
          document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
          tab.classList.add('active');
          this.state.activeFilter = tab.dataset.filter;
          this.renderQuestions();
        }
      });
    }

    // Pre-populate with backend preset by default
    this.loadPreset('backend');
  }

  // --- Theme Management ---
  toggleTheme() {
    this.state.theme = this.state.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', this.state.theme);
    localStorage.setItem('app_theme', this.state.theme);
    this.updateThemeButton();
    this.showToast(`Switched to ${this.state.theme} mode`, 'success');
  }

  updateThemeButton() {
    const btn = document.getElementById('themeToggleBtn');
    if (btn) {
      btn.innerHTML = this.state.theme === 'dark' 
        ? '<i class="fa-solid fa-sun"></i>' 
        : '<i class="fa-solid fa-moon"></i>';
    }
  }

  // --- API Key Management ---
  openApiKeyModal() {
    document.getElementById('apiKeyModal').style.display = 'flex';
  }

  closeApiKeyModal(e) {
    if (!e || e.target === document.getElementById('apiKeyModal') || e.target.classList.contains('close-btn') || e.target.innerText === 'Cancel') {
      document.getElementById('apiKeyModal').style.display = 'none';
    }
  }

  saveApiKey() {
    const key = document.getElementById('apiKeyInput').value.trim();
    this.state.apiKey = key;
    if (key) {
      localStorage.setItem('gemini_api_key', key);
      this.showToast('API Key saved successfully!', 'success');
    } else {
      localStorage.removeItem('gemini_api_key');
      this.showToast('API Key cleared. Sandbox mode active.', 'success');
    }
    this.updateApiKeyBadge();
    this.closeApiKeyModal();
  }

  updateApiKeyBadge() {
    const badge = document.getElementById('apiKeyBadge');
    if (badge) {
      if (this.state.apiKey) {
        badge.className = "api-key-indicator";
        badge.innerHTML = '<i class="fa-solid fa-circle-check"></i> <span>API Connected</span>';
      } else {
        badge.className = "api-key-indicator missing";
        badge.innerHTML = '<i class="fa-solid fa-circle-dot"></i> <span>Local Sandbox Active</span>';
      }
    }
  }

  // --- Presets ---
  loadPreset(type) {
    const preset = PRESETS[type];
    if (preset) {
      document.getElementById('resumeText').value = preset.resume;
      document.getElementById('jdText').value = preset.jd;
      this.showToast(`Loaded ${type.toUpperCase()} preset values`, 'success');
    }
  }

  // --- Helper to show/hide loading screen ---
  toggleLoadingScreen(show) {
    document.getElementById('inputPhase').style.display = show ? 'none' : 'block';
    document.getElementById('loadingPhase').style.display = show ? 'flex' : 'none';
  }

  // --- Analysis Trigger & Processing Screen ---
  async startAnalysis() {
    const resume = document.getElementById('resumeText').value.trim();
    const jd = document.getElementById('jdText').value.trim();
    const focus = document.getElementById('focusArea').value;

    // Validation checks
    if (!resume || !jd) {
      this.showToast('Please fill out both the Candidate Resume and Job Description inputs.', 'error');
      return;
    }

    this.state.resumeText = resume;
    this.state.jdText = jd;
    this.state.focusArea = focus;

    // Show Loader Screen
    this.toggleLoadingScreen(true);
    document.getElementById('dashboardPhase').style.display = 'none';
    document.getElementById('exportFloatingPanel').style.display = 'none';

    const steps = ['step1', 'step2', 'step3', 'step4'];
    let currentStep = 0;

    // Pulse step items sequentially for user feedback
    const stepInterval = setInterval(() => {
      if (currentStep < steps.length) {
        if (currentStep > 0) {
          const prevEl = document.getElementById(steps[currentStep - 1]);
          prevEl.classList.remove('active');
          prevEl.classList.add('completed');
          prevEl.querySelector('div').innerHTML = '<i class="fa-solid fa-check"></i>';
        }
        document.getElementById(steps[currentStep]).classList.add('active');
        currentStep++;
      }
    }, 400);

    try {
      const data = await analyzeResumeAndJD(resume, jd, focus, this.state.apiKey);
      
      clearInterval(stepInterval);
      
      // Mark all steps completed
      steps.forEach(step => {
        const el = document.getElementById(step);
        el.className = "step-item completed";
        el.querySelector('div').innerHTML = '<i class="fa-solid fa-check"></i>';
      });

      // Update state data structures
      this.state.alignmentScore = data.alignmentScore || 70;
      this.state.strengths = data.strengths || [];
      this.state.gaps = data.gaps || [];
      this.state.questions = (data.questions || []).map(q => ({
        ...q,
        status: 'pending',
        checkedPoints: []
      }));

      // Render dashboard layout
      setTimeout(() => {
        document.getElementById('loadingPhase').style.display = 'none';
        document.getElementById('dashboardPhase').style.display = 'grid';
        document.getElementById('exportFloatingPanel').style.display = 'flex';
        
        this.renderSidebar();
        this.renderQuestions();
        this.showToast('Interview Plan generated successfully!', 'success');
      }, 500);

    } catch (err) {
      clearInterval(stepInterval);
      console.error(err);
      this.showToast('Analysis failed. Reverting to sandbox mode.', 'error');
      this.showInputPhase();
    }
  }

  showInputPhase() {
    this.toggleLoadingScreen(false);
    document.getElementById('dashboardPhase').style.display = 'none';
    document.getElementById('exportFloatingPanel').style.display = 'none';
    
    // Reset steps UI bullets
    const steps = ['step1', 'step2', 'step3', 'step4'];
    steps.forEach(step => {
      const el = document.getElementById(step);
      el.className = "step-item";
      el.querySelector('div').className = "step-bullet";
      el.querySelector('div').innerHTML = "";
    });
  }

  // --- Sidebar Render (Strengths, Gaps, Score) ---
  renderSidebar() {
    // Render list helper
    const buildListHTML = (items) => items.map(item => `<li>${item}</li>`).join('');

    // Strengths
    document.getElementById('strengthsList').innerHTML = buildListHTML(this.state.strengths);

    // Gaps
    document.getElementById('gapsList').innerHTML = buildListHTML(this.state.gaps);

    // Conic gradient alignment score configuration
    const scoreVal = this.state.alignmentScore;
    const circle = document.getElementById('alignmentScoreCircle');
    if (circle) {
      circle.style.setProperty('--progress', `${scoreVal}%`);
    }
    
    // Pulse animation logic
    let currentScore = 0;
    const scoreValEl = document.getElementById('alignmentScoreVal');
    const timer = setInterval(() => {
      if (currentScore >= scoreVal) {
        clearInterval(timer);
        scoreValEl.innerText = `${scoreVal}%`;
      } else {
        currentScore += 2;
        scoreValEl.innerText = `${currentScore}%`;
      }
    }, 12);
  }

  // --- Questions List Render ---
  renderQuestions() {
    const container = document.getElementById('questionsContainer');
    container.innerHTML = "";

    const filter = this.state.activeFilter;
    const filteredQuestions = this.state.questions.filter(q => {
      if (filter === 'all') return q.status !== 'rejected';
      if (filter === 'approved') return q.status === 'approved';
      if (filter === 'rejected') return q.status === 'rejected';
      
      // Categorization groupings support (Gaps tab routing)
      if (filter === 'gap') {
        return (q.type === 'gap' || q.type === 'missing-skills') && q.status !== 'rejected';
      }
      // System Design tab routing (maps problem-solving & system-design together)
      if (filter === 'problem-solving') {
        return (q.type === 'problem-solving' || q.type === 'system-design') && q.status !== 'rejected';
      }
      if (filter === 'technical') {
        return q.type === 'technical' && q.status !== 'rejected';
      }
      return q.type === filter && q.status !== 'rejected';
    });

    this.updateCategoryCounts();

    if (filteredQuestions.length === 0) {
      container.innerHTML = `
        <div class="panel" style="text-align: center; color: var(--text-secondary); padding: 3rem 1.5rem;">
          <i class="fa-solid fa-list-check" style="font-size: 2.5rem; margin-bottom: 1rem; color: var(--text-muted);"></i>
          <h3>No Questions Found</h3>
          <p style="font-size: 0.9rem; margin-top: 0.25rem;">No items match the active filter or all generated questions were archived.</p>
        </div>
      `;
      return;
    }

    filteredQuestions.forEach(q => {
      const card = document.createElement('div');
      card.className = `question-card ${q.status}`;
      card.id = `card-${q.id}`;

      const diffClass = `badge-${q.difficulty.toLowerCase()}`;

      // Answer key checkboxes
      const pointsHTML = q.expectedPoints.map((point, idx) => {
        const isChecked = q.checkedPoints.includes(idx);
        return `
          <li class="point-item ${isChecked ? 'checked' : ''}" onclick="app.togglePoint('${q.id}', ${idx})">
            <input type="checkbox" ${isChecked ? 'checked' : ''} onclick="event.stopPropagation()">
            <span>${point}</span>
          </li>
        `;
      }).join('');

      card.innerHTML = `
        <div class="card-header">
          <div class="question-meta">
            <span class="badge ${diffClass}">${q.difficulty}</span>
            <span class="badge badge-type">${this.translateTypeLabel(q.type)}</span>
          </div>
          <div style="display: flex; gap: 0.25rem;">
            <button class="btn btn-secondary btn-icon btn-card" title="Edit Question" onclick="app.openEditModal('${q.id}')">
              <i class="fa-solid fa-pen-to-square"></i>
            </button>
            <button class="btn btn-secondary btn-icon btn-card" title="Regenerate this question with AI" onclick="app.triggerRegen('${q.id}')">
              <i class="fa-solid fa-rotate"></i>
            </button>
          </div>
        </div>

        <div class="question-text">${q.text}</div>

        <div class="expected-points-container">
          <h4>Expected Answer Elements <span>(${q.checkedPoints.length}/${q.expectedPoints.length} Checked)</span></h4>
          <ul class="points-list">
            ${pointsHTML}
          </ul>
        </div>

        <div class="question-reason">
          <strong>Why this question:</strong> ${q.reason}
        </div>

        <div class="card-actions">
          ${q.status !== 'rejected' ? `
            <button class="btn btn-card btn-card-reject" onclick="app.rejectQuestion('${q.id}')">
              <i class="fa-solid fa-box-archive"></i> Archive
            </button>
          ` : `
            <button class="btn btn-card btn-card-approve" onclick="app.restoreQuestion('${q.id}')" style="color: var(--text-secondary)">
              <i class="fa-solid fa-trash-arrow-up"></i> Restore
            </button>
          `}
          ${q.status !== 'approved' ? `
            <button class="btn btn-card btn-card-approve" onclick="app.approveQuestion('${q.id}')">
              <i class="fa-solid fa-circle-check"></i> Approve
            </button>
          ` : `
            <button class="btn btn-card btn-card-reject" onclick="app.unapproveQuestion('${q.id}')" style="color: var(--text-secondary)">
              <i class="fa-solid fa-rotate-left"></i> Unapprove
            </button>
          `}
        </div>
      `;

      container.appendChild(card);
    });
  }

  translateTypeLabel(type) {
    const mapping = {
      'technical': 'Core Technical',
      'experience': 'Project Experience',
      'gap': 'Missing Skills',
      'system-design': 'System Design',
      'problem-solving': 'Problem Solving'
    };
    return mapping[type] || type;
  }

  updateCategoryCounts() {
    const allCount = this.state.questions.filter(q => q.status !== 'rejected').length;
    const approvedCount = this.state.questions.filter(q => q.status === 'approved').length;
    const rejectedCount = this.state.questions.filter(q => q.status === 'rejected').length;

    document.getElementById('count-all').innerText = allCount;
    document.getElementById('count-approved').innerText = approvedCount;
    document.getElementById('count-rejected').innerText = rejectedCount;
  }

  // --- Toggle Question Status Helper ---
  toggleQuestionStatus(id, targetStatus, message) {
    const q = this.state.questions.find(item => item.id === id);
    if (q) {
      q.status = targetStatus;
      if (message) this.showToast(message, 'success');
      this.renderQuestions();
    }
  }

  approveQuestion(id) {
    this.toggleQuestionStatus(id, 'approved', 'Question Approved');
  }

  unapproveQuestion(id) {
    this.toggleQuestionStatus(id, 'pending', '');
  }

  rejectQuestion(id) {
    const q = this.state.questions.find(item => item.id === id);
    if (q) {
      q.status = 'rejected';
      
      const card = document.getElementById(`card-${id}`);
      if (card) {
        card.style.transform = 'translateX(-25px)';
        card.style.opacity = '0';
        setTimeout(() => {
          this.renderQuestions();
          this.showToast('Question moved to Archive', 'success');
        }, 250);
      } else {
        this.renderQuestions();
      }
    }
  }

  restoreQuestion(id) {
    this.toggleQuestionStatus(id, 'pending', 'Question restored');
  }

  togglePoint(qId, pointIndex) {
    const q = this.state.questions.find(item => item.id === qId);
    if (q) {
      const idx = q.checkedPoints.indexOf(pointIndex);
      if (idx > -1) {
        q.checkedPoints.splice(idx, 1);
      } else {
        q.checkedPoints.push(pointIndex);
      }
      this.renderQuestions();
    }
  }

  // --- Dynamic Single Card Regeneration ---
  async triggerRegen(id) {
    const card = document.getElementById(`card-${id}`);
    if (card) {
      card.style.opacity = '0.5';
      const icon = card.querySelector('.fa-rotate');
      if (icon) icon.className = "fa-solid fa-spinner fa-spin";
    }

    try {
      this.showToast('Regenerating alternate question...', 'success');
      const freshQ = await regenerateSingleQuestion(
        this.state.resumeText,
        this.state.jdText,
        this.state.questions,
        this.state.apiKey
      );

      const idx = this.state.questions.findIndex(item => item.id === id);
      if (idx > -1 && freshQ) {
        freshQ.status = 'pending';
        freshQ.checkedPoints = [];
        this.state.questions[idx] = freshQ;
        this.showToast('Question replaced successfully!', 'success');
      }
    } catch (err) {
      console.error(err);
      this.showToast('Failed to regenerate question.', 'error');
    } finally {
      this.renderQuestions();
    }
  }

  // --- Add/Edit Question Modal Actions ---
  openEditModal(id = null) {
    const modal = document.getElementById('editQuestionModal');
    const titleEl = document.getElementById('modalTitle');
    
    if (id) {
      const q = this.state.questions.find(item => item.id === id);
      if (q) {
        titleEl.innerHTML = '<i class="fa-solid fa-pen-to-square"></i> Edit Question';
        document.getElementById('edit-q-id').value = q.id;
        document.getElementById('edit-q-text').value = q.text;
        document.getElementById('edit-q-difficulty').value = q.difficulty;
        document.getElementById('edit-q-type').value = q.type;
        document.getElementById('edit-q-points').value = q.expectedPoints.join('\n');
        document.getElementById('edit-q-reason').value = q.reason;
      }
    } else {
      titleEl.innerHTML = '<i class="fa-solid fa-plus-circle"></i> Create Custom Question';
      document.getElementById('edit-q-id').value = "";
      document.getElementById('edit-q-text').value = "";
      document.getElementById('edit-q-difficulty').value = "Medium";
      document.getElementById('edit-q-type').value = "technical";
      document.getElementById('edit-q-points').value = "";
      document.getElementById('edit-q-reason').value = "Manually created custom question.";
    }

    modal.style.display = 'flex';
  }

  closeEditModal(e) {
    if (!e || e.target === document.getElementById('editQuestionModal') || e.target.classList.contains('close-btn') || e.target.innerText === 'Cancel') {
      document.getElementById('editQuestionModal').style.display = 'none';
    }
  }

  saveQuestion() {
    const id = document.getElementById('edit-q-id').value;
    const text = document.getElementById('edit-q-text').value.trim();
    const difficulty = document.getElementById('edit-q-difficulty').value;
    const type = document.getElementById('edit-q-type').value;
    const pointsText = document.getElementById('edit-q-points').value.trim();
    const reason = document.getElementById('edit-q-reason').value.trim();

    if (!text) {
      this.showToast('Question text cannot be empty.', 'error');
      return;
    }

    const expectedPoints = pointsText ? pointsText.split('\n').map(p => p.trim()).filter(p => p.length > 0) : [];

    if (id) {
      const q = this.state.questions.find(item => item.id === id);
      if (q) {
        q.text = text;
        q.difficulty = difficulty;
        q.type = type;
        q.expectedPoints = expectedPoints;
        q.reason = reason;
        q.checkedPoints = q.checkedPoints.filter(idx => idx < expectedPoints.length);
        this.showToast('Question updated', 'success');
      }
    } else {
      const newQ = {
        id: `custom-q-${Date.now()}`,
        text,
        difficulty,
        type,
        expectedPoints,
        checkedPoints: [],
        reason,
        status: 'approved'
      };
      this.state.questions.push(newQ);
      this.showToast('Custom question added', 'success');
    }

    this.renderQuestions();
    this.closeEditModal();
  }

  // --- Export Actions ---
  exportMarkdown() {
    const approvedQ = this.state.questions.filter(q => q.status === 'approved');
    
    if (approvedQ.length === 0) {
      this.showToast('You must approve at least one question to export a report.', 'error');
      return;
    }

    let markdown = `# Interview Plan Report — Acuity AI\n`;
    markdown += `Generated on: ${new Date().toLocaleDateString()}\n`;
    markdown += `Alignment Score: ${this.state.alignmentScore}%\n\n`;
    
    markdown += `## Candidate Alignment Strengths\n`;
    this.state.strengths.forEach(s => markdown += `- ${s}\n`);
    markdown += `\n`;

    markdown += `## Skills to Validate\n`;
    this.state.gaps.forEach(g => markdown += `- ${g}\n`);
    markdown += `\n`;

    markdown += `## Recommended Interview Questions\n\n`;
    
    approvedQ.forEach((q, idx) => {
      markdown += `### Question ${idx + 1} [${q.difficulty}] - ${this.translateTypeLabel(q.type)}\n`;
      markdown += `**Question:** ${q.text}\n\n`;
      markdown += `**Why Selected:** ${q.reason}\n\n`;
      markdown += `**Expected Answer Checklist:**\n`;
      q.expectedPoints.forEach(p => markdown += `- [ ] ${p}\n`);
      markdown += `\n---\n\n`;
    });

    // Write to clipboard
    navigator.clipboard.writeText(markdown).then(() => {
      this.showToast('Markdown plan copied to clipboard!', 'success');
    }).catch(err => {
      console.error('Could not copy text: ', err);
    });

    // Trigger file download
    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `interview_plan_${Date.now()}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  printPdf() {
    const approvedQ = this.state.questions.filter(q => q.status === 'approved');
    if (approvedQ.length === 0) {
      this.showToast('Please approve some questions before printing your report.', 'error');
      return;
    }
    const oldFilter = this.state.activeFilter;
    this.state.activeFilter = 'approved';
    this.renderQuestions();

    setTimeout(() => {
      window.print();
      this.state.activeFilter = oldFilter;
      this.renderQuestions();
    }, 250);
  }

  // --- Alert Toast Utility ---
  showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let iconClass = "fa-circle-check";
    if (type === "error") iconClass = "fa-circle-xmark";
    
    toast.innerHTML = `<i class="fa-solid ${iconClass}"></i> <span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(-10px)';
      setTimeout(() => {
        if (container.contains(toast)) container.removeChild(toast);
      }, 300);
    }, 3000);
  }
}

// Create globally accessible reference
const app = new App();
window.app = app;

document.addEventListener('DOMContentLoaded', () => {
  app.init();
});
