(function (CE) {
const { loadState, saveState } = CE.store;
const { syncAutoMorningQuiz } = CE.quizBank;
const { renderTeacherView, renderStudentView } = CE;

let state = loadState();
let session = {
  role: null, // 'TEACHER' | 'STUDENT'
  studentId: null,
  tab: null,
};

const appEl = document.getElementById('app');
const modalRoot = document.getElementById('modal-root');
const toastRoot = document.getElementById('toast-root');

function showToast(message, type = 'info') {
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = message;
  toastRoot.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

function openModal(title, bodyHtml) {
  modalRoot.innerHTML = `
    <div class="modal-backdrop" id="modal-backdrop">
      <div class="modal-box">
        <div class="card-header">
          <h3 class="card-title">${title}</h3>
          <button class="btn btn-sm btn-outline" id="modal-close-btn">닫기</button>
        </div>
        <div>${bodyHtml}</div>
      </div>
    </div>
  `;
  document.getElementById('modal-close-btn').onclick = closeModal;
  document.getElementById('modal-backdrop').onclick = (e) => {
    if (e.target.id === 'modal-backdrop') closeModal();
  };
}

function closeModal() {
  modalRoot.innerHTML = '';
}

function renderLogin() {
  let loginMode = 'TEACHER';

  const draw = () => {
    appEl.innerHTML = `
      <div class="login-shell">
        <div class="login-card">
          <div class="login-header">
            <span class="login-badge">학급 코드: ${state.settings.classCode}</span>
            <h1>${state.settings.className}</h1>
            <p>1인 1역 월급 · 세금 · 상점 · 금융경제교실</p>
          </div>

          <div class="role-tabs">
            <button class="role-tab ${loginMode === 'TEACHER' ? 'active' : ''}" id="tab-teacher">👩‍🏫 교사 로그인</button>
            <button class="role-tab ${loginMode === 'STUDENT' ? 'active' : ''}" id="tab-student">🎒 학생 로그인</button>
          </div>

          ${
            loginMode === 'TEACHER'
              ? `
            <form id="teacher-login-form">
              <div class="form-group">
                <label class="form-label">교사 PIN (초기값: 0000)</label>
                <input class="input" type="password" name="pin" value="0000" maxlength="4" required />
              </div>
              <button class="btn btn-primary" type="submit" style="width:100%;">교사 관리 화면 들어가기</button>
            </form>
          `
              : `
            <form id="student-login-form">
              <div class="form-group">
                <label class="form-label">학급 코드</label>
                <input class="input" name="classCode" value="${state.settings.classCode}" required />
              </div>
              <div class="form-group">
                <label class="form-label">내 이름 선택</label>
                <select class="select" name="studentId" required>
                  ${state.students
                    .slice()
                    .sort((a, b) => a.number - b.number)
                    .map((s) => `<option value="${s.id}">${s.number}번 ${s.name} (데모 PIN: ${s.pin})</option>`)
                    .join('')}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">4자리 PIN</label>
                <input class="input" type="password" name="pin" placeholder="예: 1111" maxlength="4" required />
              </div>
              <button class="btn btn-emerald" type="submit" style="width:100%;">내 지갑 열기</button>
            </form>
          `
          }
        </div>
      </div>
    `;

    document.getElementById('tab-teacher').onclick = () => {
      loginMode = 'TEACHER';
      draw();
    };
    document.getElementById('tab-student').onclick = () => {
      loginMode = 'STUDENT';
      draw();
    };

    const tForm = document.getElementById('teacher-login-form');
    if (tForm) {
      tForm.onsubmit = (e) => {
        e.preventDefault();
        const pin = new FormData(e.target).get('pin').trim();
        if (pin !== state.settings.teacherPin) {
          showToast('교사 PIN이 일치하지 않습니다.', 'error');
          return;
        }
        session = { role: 'TEACHER', studentId: null, tab: 'dashboard' };
        renderApp();
      };
    }

    const sForm = document.getElementById('student-login-form');
    if (sForm) {
      sForm.onsubmit = (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        if (fd.get('classCode').trim() !== state.settings.classCode) {
          showToast('학급 코드가 일치하지 않습니다.', 'error');
          return;
        }
        const stu = state.students.find((s) => s.id === fd.get('studentId'));
        if (!stu || stu.pin !== fd.get('pin').trim()) {
          showToast('학생 PIN이 일치하지 않습니다.', 'error');
          return;
        }
        session = { role: 'STUDENT', studentId: stu.id, tab: 'wallet' };
        renderApp();
      };
    }
  };

  draw();
}

function renderApp() {
  state = loadState();
  if (syncAutoMorningQuiz(state)) {
    saveState(state);
  }
  if (!session.role) {
    renderLogin();
    return;
  }

  const isTeacher = session.role === 'TEACHER';
  const f = state.settings.features;
  const student = !isTeacher ? state.students.find((s) => s.id === session.studentId) : null;

  const studentRole = student ? state.roles.find((r) => r.id === student.roleId) : null;
  const hasOfficerRole = Boolean(
    f.delegation !== false && studentRole && studentRole.permission && studentRole.permission !== 'NONE'
  );

  const teacherNav = [
    { id: 'dashboard', label: '📊 홈 대시보드' },
    { id: 'roles', label: '💼 학생·1인 1역·월급' },
    { id: 'tax', label: '🏛️ 세금·국고·예금' },
    { id: 'store', label: '🛒 용용장터·경매·주식' },
    ...(f.morningQuiz !== false ? [{ id: 'quiz', label: '🌅 아침활동' }] : []),
    ...(f.reports !== false ? [{ id: 'reports', label: '📑 경제 리포트' }] : []),
    { id: 'settings', label: '⚙️ 학급 설정' },
  ];

  const studentNav = [
    { id: 'wallet', label: '👛 내 지갑 (홈)' },
    ...(f.morningQuiz !== false ? [{ id: 'quiz', label: '🌅 아침활동' }] : []),
    ...(f.store !== false ? [{ id: 'store', label: '🛒 용용장터·쿠폰' }] : []),
    ...(f.auction !== false ? [{ id: 'auction', label: '🔨 학급 경매' }] : []),
    ...(f.savings || f.stocks ? [{ id: 'finance', label: '📈 예금·주식투자' }] : []),
    ...(hasOfficerRole ? [{ id: 'officer', label: '🛡️ 공무원 업무' }] : []),
    ...(f.reports !== false ? [{ id: 'reports', label: '📑 내 경제 리포트' }] : []),
    { id: 'economy', label: '🏛️ 우리반 경제' },
  ];

  const navItems = isTeacher ? teacherNav : studentNav;
  if (!navItems.some((n) => n.id === session.tab)) {
    session.tab = navItems[0].id;
  }

  const currentNav = navItems.find((n) => n.id === session.tab);

  appEl.innerHTML = `
    <div class="app-shell">
      <aside class="sidebar">
        <div class="brand">
          <div class="brand-title">${state.settings.className}</div>
          <div class="brand-sub">${isTeacher ? '👩‍🏫 교사 관리자 모드' : `🎒 ${student.number}번 ${student.name}`}</div>
        </div>
        ${navItems
          .map(
            (n) => `<button class="nav-btn ${session.tab === n.id ? 'active' : ''}" data-tab="${n.id}">${n.label}</button>`
          )
          .join('')}
        <div class="sidebar-footer">
          <button class="btn btn-outline" id="btn-logout" style="width:100%;">로그아웃 / 전환</button>
        </div>
      </aside>

      <div class="main-area">
        <header class="topbar">
          <h2 class="topbar-title">${currentNav.label}</h2>
          <div class="topbar-meta">
            <span>학급코드: <strong>${state.settings.classCode}</strong></span>
            <span>·</span>
            <span>화폐: <strong>${state.settings.currencyUnit}</strong></span>
          </div>
        </header>
        <main class="content" id="view-content"></main>
      </div>
    </div>
  `;

  appEl.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.onclick = () => {
      session.tab = btn.dataset.tab;
      renderApp();
    };
  });

  document.getElementById('btn-logout').onclick = () => {
    session = { role: null, studentId: null, tab: null };
    renderApp();
  };

  const viewContent = document.getElementById('view-content');
  const ctx = {
    state,
    student,
    tab: session.tab,
    showToast,
    rerender: renderApp,
    openModal,
    closeModal,
  };

  if (isTeacher) {
    renderTeacherView(viewContent, ctx);
  } else {
    renderStudentView(viewContent, ctx);
  }
}

renderApp();
})(window.ClassEconomy);
