/* ============================================
   MADYSON LEARNING PLATFORM - JavaScript
   ============================================ */

// ============================================
// PROGRESS MANAGEMENT
// ============================================

const ProgressManager = {
  STORAGE_KEY: 'madyson_progress',

  getProgress() {
    const data = localStorage.getItem(this.STORAGE_KEY);
    return data ? JSON.parse(data) : this.getDefaultProgress();
  },

  getDefaultProgress() {
    return {
      completedModules: [],
      currentModule: 1,
      checklist: {},
      quizScores: {},
      lastVisit: null
    };
  },

  saveProgress(progress) {
    progress.lastVisit = new Date().toISOString();
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(progress));
    this.updateUI();
  },

  markModuleComplete(moduleNum) {
    const progress = this.getProgress();
    if (!progress.completedModules.includes(moduleNum)) {
      progress.completedModules.push(moduleNum);
      progress.currentModule = Math.max(progress.currentModule, moduleNum + 1);
      this.saveProgress(progress);
    }
  },

  isModuleComplete(moduleNum) {
    const progress = this.getProgress();
    return progress.completedModules.includes(moduleNum);
  },

  getCompletionPercentage() {
    const progress = this.getProgress();
    return Math.round((progress.completedModules.length / 8) * 100);
  },

  updateUI() {
    // Update progress bar
    const progressFill = document.querySelector('.progress-fill');
    const progressPercent = document.querySelector('.progress-percent');
    if (progressFill && progressPercent) {
      const percent = this.getCompletionPercentage();
      progressFill.style.width = `${percent}%`;
      progressPercent.textContent = `${percent}%`;
    }

    // Update nav items
    const progress = this.getProgress();
    document.querySelectorAll('.nav-link[data-module]').forEach(link => {
      const moduleNum = parseInt(link.dataset.module);
      if (progress.completedModules.includes(moduleNum)) {
        link.classList.add('completed');
      }
    });
  },

  saveChecklistItem(moduleNum, itemId, checked) {
    const progress = this.getProgress();
    if (!progress.checklist[moduleNum]) {
      progress.checklist[moduleNum] = {};
    }
    progress.checklist[moduleNum][itemId] = checked;
    this.saveProgress(progress);
  },

  getChecklistItems(moduleNum) {
    const progress = this.getProgress();
    return progress.checklist[moduleNum] || {};
  },

  saveQuizScore(moduleNum, quizId, score) {
    const progress = this.getProgress();
    if (!progress.quizScores[moduleNum]) {
      progress.quizScores[moduleNum] = {};
    }
    progress.quizScores[moduleNum][quizId] = score;
    this.saveProgress(progress);
  }
};


// ============================================
// COLLAPSIBLE SECTIONS
// ============================================

function initCollapsibles() {
  document.querySelectorAll('.collapsible-header').forEach(header => {
    header.addEventListener('click', () => {
      const collapsible = header.parentElement;
      collapsible.classList.toggle('open');
    });
  });
}


// ============================================
// QUIZ FUNCTIONALITY
// ============================================

function initQuizzes() {
  document.querySelectorAll('.quiz').forEach(quiz => {
    const options = quiz.querySelectorAll('.quiz-option');
    const feedback = quiz.querySelector('.quiz-feedback');
    const correctAnswer = quiz.dataset.correct;
    let answered = false;

    options.forEach(option => {
      option.addEventListener('click', () => {
        if (answered) return;

        options.forEach(opt => opt.classList.remove('selected'));
        option.classList.add('selected');

        // Check answer
        const selectedValue = option.dataset.value;
        answered = true;

        if (selectedValue === correctAnswer) {
          option.classList.add('correct');
          feedback.classList.add('show', 'correct');
          feedback.innerHTML = '✅ ' + quiz.dataset.successMsg;
        } else {
          option.classList.add('incorrect');
          feedback.classList.add('show', 'incorrect');
          feedback.innerHTML = '❌ ' + quiz.dataset.errorMsg;
          // Show correct answer
          options.forEach(opt => {
            if (opt.dataset.value === correctAnswer) {
              opt.classList.add('correct');
            }
          });
        }
      });
    });
  });
}


// ============================================
// CHECKLIST FUNCTIONALITY
// ============================================

function initChecklists() {
  const moduleNum = getCurrentModuleNumber();

  document.querySelectorAll('.checklist-item').forEach(item => {
    const itemId = item.dataset.id;
    const savedItems = ProgressManager.getChecklistItems(moduleNum);

    // Restore saved state
    if (savedItems[itemId]) {
      item.classList.add('checked');
    }

    item.addEventListener('click', () => {
      item.classList.toggle('checked');
      const isChecked = item.classList.contains('checked');
      ProgressManager.saveChecklistItem(moduleNum, itemId, isChecked);
      checkModuleCompletion(moduleNum);
    });
  });
}

function checkModuleCompletion(moduleNum) {
  const items = document.querySelectorAll('.checklist-item');
  const checkedItems = document.querySelectorAll('.checklist-item.checked');

  if (items.length > 0 && items.length === checkedItems.length) {
    ProgressManager.markModuleComplete(moduleNum);
    showCompletionMessage();
  }
}

function showCompletionMessage() {
  const existing = document.querySelector('.completion-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'completion-toast';
  toast.innerHTML = `
    <div style="
      position: fixed;
      bottom: 2rem;
      right: 2rem;
      background: linear-gradient(135deg, #8b5cf6 0%, #3b82f6 100%);
      color: white;
      padding: 1.25rem 2rem;
      border-radius: 12px;
      box-shadow: 0 8px 40px rgba(139, 92, 246, 0.4);
      z-index: 1000;
      animation: slideIn 0.5s ease;
    ">
      🎉 <strong>Module complété !</strong> Tu gères !
    </div>
  `;

  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 4000);
}


// ============================================
// CODE COPY FUNCTIONALITY
// ============================================

function initCodeCopy() {
  document.querySelectorAll('.code-copy').forEach(btn => {
    btn.addEventListener('click', async () => {
      const codeBlock = btn.closest('.code-block');
      const code = codeBlock.querySelector('code').textContent;

      try {
        await navigator.clipboard.writeText(code);
        const originalText = btn.innerHTML;
        btn.innerHTML = '✓ Copié !';
        setTimeout(() => {
          btn.innerHTML = originalText;
        }, 2000);
      } catch (err) {
        console.error('Erreur copie:', err);
      }
    });
  });
}


// ============================================
// MOBILE MENU
// ============================================

function initMobileMenu() {
  const toggle = document.querySelector('.menu-toggle');
  const sidebar = document.querySelector('.sidebar');

  if (toggle && sidebar) {
    toggle.addEventListener('click', () => {
      sidebar.classList.toggle('open');
    });

    // Close on link click
    sidebar.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        sidebar.classList.remove('open');
      });
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
      if (!sidebar.contains(e.target) && !toggle.contains(e.target)) {
        sidebar.classList.remove('open');
      }
    });
  }
}


// ============================================
// HELPERS
// ============================================

function getCurrentModuleNumber() {
  const path = window.location.pathname;
  const match = path.match(/module(\d+)\.html/);
  return match ? parseInt(match[1]) : 0;
}

function highlightCurrentNav() {
  const moduleNum = getCurrentModuleNumber();
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';

  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.remove('active');
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
}


// ============================================
// MARK MODULE COMPLETE BUTTON
// ============================================

function initCompleteButton() {
  const btn = document.querySelector('.btn-complete-module');
  if (btn) {
    const moduleNum = getCurrentModuleNumber();

    // Check if already complete
    if (ProgressManager.isModuleComplete(moduleNum)) {
      btn.innerHTML = '✅ Module complété !';
      btn.disabled = true;
      btn.style.opacity = '0.7';
    }

    btn.addEventListener('click', () => {
      ProgressManager.markModuleComplete(moduleNum);
      btn.innerHTML = '✅ Module complété !';
      btn.disabled = true;
      btn.style.opacity = '0.7';
      showCompletionMessage();
    });
  }
}


// ============================================
// ANIMATION ON SCROLL
// ============================================

function initScrollAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate-fade-in');
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.card, .module-card, .quiz, .exercise-box').forEach(el => {
    el.style.opacity = '0';
    observer.observe(el);
  });
}


// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  // Highlight code with Prism if available
  if (typeof Prism !== 'undefined') {
    Prism.highlightAll();
  }

  // Initialize all components
  initCollapsibles();
  initQuizzes();
  initChecklists();
  initCodeCopy();
  initMobileMenu();
  initCompleteButton();
  highlightCurrentNav();
  ProgressManager.updateUI();
  initScrollAnimations();

  console.log('🏋️ Madyson Learning Platform - Ready!');
});


// ============================================
// STYLE INJECTION FOR TOAST ANIMATION
// ============================================

const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
`;
document.head.appendChild(style);
