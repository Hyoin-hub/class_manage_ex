/**
 * 금융경제교실 학급 관리 프로그램 - 데이터 스토어 & 트랜잭션 엔진
 * localStorage 기반 영속성 + JSON 백업/복원 지원
 */

window.ClassEconomy = window.ClassEconomy || {};
(function (CE) {
const STORAGE_KEY = 'class_economy_v2';

function generateId(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function formatCurrency(amount, unit = '미소') {
  const num = Number(amount) || 0;
  return `${num.toLocaleString('ko-KR')} ${unit}`;
}

function formatDateTime(isoString) {
  if (!isoString) return '-';
  const d = new Date(isoString);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${mm}/${dd} ${hh}:${min}`;
}

function createDefaultState() {
  if (CE.DEFAULT_STATE) {
    return JSON.parse(JSON.stringify(CE.DEFAULT_STATE));
  }
  const now = new Date();
  const daysAgo = (n) => new Date(now.getTime() - n * 86400000).toISOString();

  const roles = [
    { id: 'role_1', name: '학급 은행원', description: '저축 가입 안내 및 화폐 흐름 점검', capacity: 2, salary: 1200, permission: 'BANKER' },
    { id: 'role_2', name: '칠판 지우개', description: '수업 후 칠판 정리 및 분필/마카 관리', capacity: 2, salary: 1000, permission: 'NONE' },
    { id: 'role_3', name: '우유·급식 도우미', description: '우유 배부 및 급식 질서 안내', capacity: 3, salary: 1100, permission: 'NONE' },
    { id: 'role_4', name: '환경 지킴이', description: '교실 환기 및 분리수거함 정리', capacity: 3, salary: 1000, permission: 'NONE' },
    { id: 'role_5', name: '도서·학습 도우미', description: '학급 문고 정리 및 학습지 배부', capacity: 2, salary: 950, permission: 'NONE' },
  ];

  const students = [
    { id: 'stu_1', number: 1, name: '김민준', pin: '1111', balance: 1850, roleId: 'role_1', bonus: 100, penalty: 0, lastVisitedAt: daysAgo(5) },
    { id: 'stu_2', number: 2, name: '이서윤', pin: '2222', balance: 2400, roleId: 'role_2', bonus: 0, penalty: 50, lastVisitedAt: daysAgo(4) },
    { id: 'stu_3', number: 3, name: '박도현', pin: '3333', balance: 1320, roleId: 'role_3', bonus: 50, penalty: 0, lastVisitedAt: daysAgo(7) },
    { id: 'stu_4', number: 4, name: '최지우', pin: '4444', balance: 2950, roleId: 'role_4', bonus: 200, penalty: 0, lastVisitedAt: daysAgo(3) },
    { id: 'stu_5', number: 5, name: '정하은', pin: '5555', balance: 1600, roleId: 'role_5', bonus: 0, penalty: 0, lastVisitedAt: daysAgo(6) },
    { id: 'stu_6', number: 6, name: '강시우', pin: '6666', balance: 2100, roleId: 'role_3', bonus: 100, penalty: 100, lastVisitedAt: daysAgo(2) },
  ];

  const transactions = [
    {
      id: 'tx_1',
      createdAt: daysAgo(10),
      type: 'INITIAL',
      fromId: 'TREASURY',
      fromName: '중앙은행',
      toId: 'stu_1',
      toName: '1번 김민준',
      amount: 1000,
      reason: '학급 경제 시작 축하금',
      balanceAfter: 1000,
      cancelled: false,
    },
    {
      id: 'tx_2',
      createdAt: daysAgo(3),
      type: 'REWARD',
      fromId: 'TREASURY',
      fromName: '교사(보상)',
      toId: 'stu_1',
      toName: '1번 김민준',
      amount: 150,
      reason: '모둠 활동 우수 참여',
      balanceAfter: 1850,
      cancelled: false,
    },
    {
      id: 'tx_3',
      createdAt: daysAgo(2),
      type: 'REWARD',
      fromId: 'TREASURY',
      fromName: '교사(보상)',
      toId: 'stu_4',
      toName: '4번 최지우',
      amount: 200,
      reason: '아침 독서 1주일 완주',
      balanceAfter: 2950,
      cancelled: false,
    },
  ];

  const storeItems = [
    { id: 'item_1', name: '자리 우선 선택권', description: '다음 자리 바꿀 때 원하는 자리 1순위 선택', price: 800, stock: 5, active: true },
    { id: 'item_2', name: '숙제 1회 면제권', description: '단원 정리 숙제 1회 면제 (수행평가 제외)', price: 1200, stock: 3, active: true },
    { id: 'item_3', name: '자유시간 10분권', description: '창체/자습 시간 보드게임·독서 10분 추가', price: 500, stock: 10, active: true },
    { id: 'item_4', name: '학급 간식 교환권', description: '금요일 종례 시간 소소한 간식 교환', price: 400, stock: 15, active: true },
  ];

  const savingsProducts = [
    { id: 'sav_1', name: '2주 만기 쑥쑥 예금', rate: 10, periodDays: 14, minAmount: 300, maxAmount: 2000, active: true },
    { id: 'sav_2', name: '한 달 튼튼 예금', rate: 20, periodDays: 30, minAmount: 500, maxAmount: 3000, active: true },
  ];

  const stocks = [
    {
      id: 'stk_1',
      name: '우리반 출석률 지수',
      ticker: 'ATTEND',
      price: 120,
      prevPrice: 100,
      news: '이번 주 지각 0명 달성으로 주가 20% 상승!',
      updatedAt: daysAgo(1),
    },
    {
      id: 'stk_2',
      name: '급식 잔반 제로 기업',
      ticker: 'CLEAN',
      price: 90,
      prevPrice: 100,
      news: '수요일 채소 반찬 잔반 증가로 소폭 하락',
      updatedAt: daysAgo(1),
    },
    {
      id: 'stk_3',
      name: '독서왕 엔터',
      ticker: 'BOOK',
      price: 150,
      prevPrice: 130,
      news: '학급 누적 독서 100권 돌파 호재!',
      updatedAt: daysAgo(1),
    },
  ];

  return {
    settings: {
      className: '4학년 용용반',
      classCode: '401',
      currencyUnit: '미소',
      teacherPin: '0000',
      incomeTaxRate: 10, // %
      fixedTaxAmount: 100, // 자리세
      treasuryBalance: 5400,
      nextPayday: new Date(now.getTime() + 7 * 86400000).toISOString().slice(0, 10),
      features: {
        store: true,
        savings: true,
        stocks: true,
        p2p: false,
        auction: true,
        delegation: true,
        reports: true,
        morningQuiz: true,
      },
    },
    roles,
    students,
    rulePresets: [
      { id: 'rule_1', label: '과제 성실 완수', amount: 100, kind: 'REWARD' },
      { id: 'rule_2', label: '1인 1역 우수 수행', amount: 150, kind: 'REWARD' },
      { id: 'rule_3', label: '준비물 미지참', amount: 50, kind: 'PENALTY' },
      { id: 'rule_4', label: '교실 질서 위반', amount: 100, kind: 'PENALTY' },
    ],
    transactions,
    payslips: [],
    treasuryExpenses: [
      { id: 'exp_1', createdAt: daysAgo(5), title: '학급 보드게임(할리갈리) 구매 지원', amount: 1200 },
    ],
    storeItems,
    coupons: [
      { id: 'cpn_1', studentId: 'stu_1', itemId: 'item_3', itemName: '자유시간 10분권', purchasedAt: daysAgo(2), status: 'UNUSED', usedAt: null },
    ],
    savingsProducts,
    savingsAccounts: [],
    stocks,
    stockHoldings: [], // { studentId, stockId, shares, avgPrice }
    auctions: [
      {
        id: 'auc_1',
        title: '교실 앞자리 1주일 우선권',
        description: '다음 주 월요일부터 금요일까지 원하는 앞자리 지정 가능',
        startPrice: 500,
        currentPrice: 500,
        highestBidderId: null,
        status: 'OPEN',
        createdAt: daysAgo(1),
        closedAt: null,
      },
    ],
    morningQuiz: {
      mode: 'AUTO',
      completionReward: 150,
      autoConfig: {
        grade: '4',
        subject: '수학',
        unit: '큰 수',
        count: 3,
        updateTime: '08:30',
        lastGeneratedDate: now.toISOString().slice(0, 10),
      },
      activeDate: now.toISOString().slice(0, 10),
      questions: CE.quizBank
        ? CE.quizBank.generateAutoQuestions({
            grade: '4',
            subject: '수학',
            unit: '큰 수',
            count: 3,
          })
        : [],
    },
    quizProgress: {},
    quizSubmissions: [], // { date, studentId, totalCount, earned, submittedAt }
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createDefaultState();
      saveState(initial);
      return initial;
    }
    const parsed = JSON.parse(raw);
    if (parsed?.settings?.features) {
      const f = parsed.settings.features;
      if (f.store === undefined) f.store = true;
      if (f.auction === undefined) f.auction = true;
      if (f.delegation === undefined) f.delegation = true;
      if (f.reports === undefined) f.reports = true;
      if (f.morningQuiz === undefined) f.morningQuiz = true;
    }
    if (!Array.isArray(parsed.auctions)) parsed.auctions = [];
    if (!parsed.morningQuiz) {
      parsed.morningQuiz = createDefaultState().morningQuiz;
    }
    if (parsed.morningQuiz.completionReward === undefined) {
      parsed.morningQuiz.completionReward = 150;
    }
    if (!parsed.quizProgress || typeof parsed.quizProgress !== 'object') {
      parsed.quizProgress = {};
    }
    if (!Array.isArray(parsed.quizSubmissions)) parsed.quizSubmissions = [];
    if (Array.isArray(parsed.roles)) {
      parsed.roles.forEach((r) => {
        if (!r.permission) r.permission = 'NONE';
      });
    }
    return parsed;
  } catch (err) {
    console.error('Failed to load state:', err);
    return createDefaultState();
  }
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function resetState() {
  const fresh = createDefaultState();
  saveState(fresh);
  return fresh;
}

/**
 * 원자적 금전 이동 헬퍼
 * fromType/toType: 'TREASURY' | 'STUDENT'
 */
function executeTransfer(state, { type, fromId, toId, amount, reason, allowNegative = false }) {
  const amt = Math.round(Number(amount));
  if (!Number.isFinite(amt) || amt <= 0) {
    throw new Error('금액은 1 이상의 정수여야 합니다.');
  }

  let fromName = '중앙은행(국고)';
  let toName = '중앙은행(국고)';
  let balanceAfter = null;

  if (fromId !== 'TREASURY') {
    const fromStu = state.students.find((s) => s.id === fromId);
    if (!fromStu) throw new Error('출금 학생을 찾을 수 없습니다.');
    if (!allowNegative && fromStu.balance < amt) {
      throw new Error(`${fromStu.name} 학생의 잔액이 부족합니다. (현재: ${fromStu.balance})`);
    }
    fromStu.balance -= amt;
    fromName = `${fromStu.number}번 ${fromStu.name}`;
    balanceAfter = fromStu.balance;
  } else {
    // 국고에서 지급할 때는 발행 또는 국고 차감 (중앙은행 발행 성격이므로 0 미만 허용하되 기록)
    state.settings.treasuryBalance = Math.max(0, state.settings.treasuryBalance - amt);
  }

  if (toId !== 'TREASURY') {
    const toStu = state.students.find((s) => s.id === toId);
    if (!toStu) throw new Error('입금 학생을 찾을 수 없습니다.');
    toStu.balance += amt;
    toName = `${toStu.number}번 ${toStu.name}`;
    balanceAfter = toStu.balance;
  } else {
    state.settings.treasuryBalance += amt;
  }

  const tx = {
    id: generateId('tx'),
    createdAt: new Date().toISOString(),
    type,
    fromId,
    fromName,
    toId,
    toName,
    amount: amt,
    reason: reason || '기타 거래',
    balanceAfter,
    cancelled: false,
  };

  state.transactions.unshift(tx);
  saveState(state);
  return tx;
}

function parseCsvText(text) {
  const clean = text.replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"' && clean[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell.trim());
      cell = '';
    } else if (ch === '\r' || ch === '\n') {
      if (ch === '\r' && clean[i + 1] === '\n') i++;
      row.push(cell.trim());
      if (row.some((c) => c !== '')) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  row.push(cell.trim());
  if (row.some((c) => c !== '')) rows.push(row);
  return rows;
}

async function parseSpreadsheetFile(file) {
  const name = (file.name || '').toLowerCase();
  if (name.endsWith('.csv')) {
    const text = await file.text();
    return parseCsvText(text);
  }
  if (!window.XLSX) {
    throw new Error('오프라인 상태에서는 .csv 파일만 지원합니다. 엑셀에서 [CSV UTF-8]로 저장 후 업로드해주세요.');
  }
  const buf = await file.arrayBuffer();
  const wb = window.XLSX.read(buf, { type: 'array' });
  const firstSheet = wb.Sheets[wb.SheetNames[0]];
  const rows = window.XLSX.utils.sheet_to_json(firstSheet, { header: 1, defval: '' });
  return rows
    .map((r) => r.map((c) => String(c ?? '').trim()))
    .filter((r) => r.some((c) => c !== ''));
}

function downloadCsvTemplate(filename, rows) {
  const csv = rows
    .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
    .join('\r\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function computeStudentReport(state, student) {
  const activeTxs = state.transactions.filter((tx) => !tx.cancelled);
  const myPayslips = state.payslips.filter((p) => p.studentId === student.id);
  const totalSalary = myPayslips.reduce((sum, p) => sum + p.net, 0);
  const payrollTax = myPayslips.reduce((sum, p) => sum + p.tax, 0);
  const fixedTax = activeTxs
    .filter((tx) => tx.fromId === student.id && tx.type === 'TAX')
    .reduce((sum, tx) => sum + tx.amount, 0);
  const totalSpent = activeTxs
    .filter((tx) => tx.fromId === student.id && (tx.type === 'STORE' || tx.type === 'AUCTION'))
    .reduce((sum, tx) => sum + tx.amount, 0);
  const savingsPrincipal = state.savingsAccounts
    .filter((a) => a.studentId === student.id && a.status === 'ACTIVE')
    .reduce((sum, a) => sum + a.principal, 0);
  const stockValue = state.stockHoldings
    .filter((h) => h.studentId === student.id && h.shares > 0)
    .reduce((sum, h) => {
      const stk = state.stocks.find((s) => s.id === h.stockId);
      return sum + (stk ? stk.price * h.shares : 0);
    }, 0);
  const netWorth = student.balance + savingsPrincipal + stockValue;
  return {
    totalSalary,
    totalTax: payrollTax + fixedTax,
    totalSpent,
    savingsPrincipal,
    stockValue,
    netWorth,
  };
}

CE.store = {
  generateId,
  formatCurrency,
  formatDateTime,
  createDefaultState,
  loadState,
  saveState,
  resetState,
  executeTransfer,
  parseSpreadsheetFile,
  downloadCsvTemplate,
  computeStudentReport,
};
})(window.ClassEconomy);
