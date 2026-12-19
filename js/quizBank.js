window.ClassEconomy = window.ClassEconomy || {};
(function (CE) {
const CURRICULUM_BANK = {
  '4': {
    '수학': {
      '큰 수': [
        { q: '10000이 10개 모이면 얼마인가요?', options: ['1000', '100000', '1000000', '10000000'], answer: 1, hint: '10000에 10을 곱하면 뒤에 0이 하나 더 붙습니다.' },
        { q: '1억은 1000만이 몇 개 모인 수인가요?', options: ['5개', '10개', '100개', '1000개'], answer: 1, hint: '만 → 십만 → 백만 → 천만 다음 자리가 억이므로 10배입니다.' },
        { q: '숫자 45200에서 5가 나타내는 실제 크기는 얼마인가요?', options: ['5', '500', '5000', '50000'], answer: 2, hint: '오른쪽부터 일, 십, 백, 천의 자리를 세어 보세요. 5는 천의 자리에 있습니다.' },
        { q: '1조보다 1억 작은 수는 얼마인가요?', options: ['9999억', '999억', '9990억', '9000억'], answer: 0, hint: '1조는 10000억과 같습니다. 10000억에서 1억을 빼 보세요.' },
      ],
      '각도와 삼각형': [
        { q: '직각의 크기는 몇 도인가요?', options: ['45°', '90°', '180°', '360°'], answer: 1, hint: '직선(180°)을 반으로 똑같이 나눈 각이 직각입니다.' },
        { q: '삼각형의 세 각의 크기의 합은 항상 몇 도인가요?', options: ['90°', '180°', '270°', '360°'], answer: 1, hint: '삼각형의 세 꼭짓점을 잘라 모으면 일직선(평각)이 됩니다.' },
        { q: '세 변의 길이가 모두 같은 삼각형을 무엇이라 하나요?', options: ['이등변삼각형', '정삼각형', '직각삼각형', '둔각삼각형'], answer: 1, hint: '세 변과 세 각이 모두 같은 바른 모양의 삼각형 이름입니다.' },
        { q: '90°보다 크고 180°보다 작은 각을 무엇이라 하나요?', options: ['예각', '직각', '둔각', '평각'], answer: 2, hint: '직각보다 더 넓게 벌어진 무딘 각이라는 뜻의 이름입니다.' },
      ],
      '곱셈과 나눗셈': [
        { q: '250 × 20 의 값은 얼마인가요?', options: ['500', '2500', '5000', '50000'], answer: 2, hint: '먼저 25 × 2 = 50을 계산한 뒤, 0을 두 개(250의 0, 20의 0) 붙여 보세요.' },
        { q: '360 ÷ 30 의 몫은 얼마인가요?', options: ['10', '12', '15', '18'], answer: 1, hint: '두 수에서 0을 하나씩 지우고 36 ÷ 3을 계산하면 됩니다.' },
        { q: '나눗셈 85 ÷ 20 에서 나머지는 얼마인가요?', options: ['4', '5', '10', '15'], answer: 1, hint: '20 × 4 = 80입니다. 85에서 80을 빼면 나머지가 나옵니다.' },
      ],
    },
  },
  '5': {
    '수학': {
      '약수와 배수': [
        { q: '12의 약수가 아닌 것은 무엇인가요?', options: ['2', '3', '5', '6'], answer: 2, hint: '12를 각 보기로 나누었을 때 나누어떨어지지 않는 수를 찾아보세요.' },
        { q: '18과 24의 최대공약수는 무엇인가요?', options: ['3', '6', '9', '12'], answer: 1, hint: '18의 약수(1,2,3,6,9,18)와 24의 약수(1,2,3,4,6,8,12,24) 중 공통으로 가장 큰 수를 찾으세요.' },
        { q: '4와 6의 최소공배수는 무엇인가요?', options: ['10', '12', '18', '24'], answer: 1, hint: '4의 배수(4, 8, 12...)와 6의 배수(6, 12, 18...) 중 가장 먼저 겹치는 수입니다.' },
        { q: '두 수의 공약수는 두 수의 무엇의 약수와 같나요?', options: ['합', '차', '최대공약수', '최소공배수'], answer: 2, hint: '공약수 중 가장 큰 수의 약수를 구하면 모든 공약수가 됩니다.' },
        { q: '1부터 20까지의 자연수 중 7의 배수는 모두 몇 개인가요?', options: ['1개', '2개', '3개', '4개'], answer: 1, hint: '7 × 1 = 7, 7 × 2 = 14, 7 × 3 = 21입니다. 20 이하인 것만 세어 보세요.' },
      ],
      '분수의 덧셈과 뺄셈': [
        { q: '1/2 + 1/4 의 값은 무엇인가요?', options: ['2/6', '3/4', '2/4', '1/6'], answer: 1, hint: '분모 2와 4를 4로 통분하면 1/2 = 2/4가 됩니다. 이제 2/4 + 1/4을 계산하세요.' },
        { q: '분모가 다른 두 분수를 통분할 때 공통분모로 알맞은 것은?', options: ['분자의 합', '분모의 공배수', '분모의 차', '분자의 공약수'], answer: 1, hint: '두 분모를 같은 수로 맞추려면 두 분모의 곱이나 최소공배수를 이용합니다.' },
        { q: '3/4 - 1/2 의 값은 무엇인가요?', options: ['1/4', '2/2', '1/2', '3/8'], answer: 0, hint: '1/2을 분모가 4인 분수로 바꾸면 2/4입니다. 3/4에서 2/4를 빼 보세요.' },
        { q: '2/3 + 1/6 의 값은 무엇인가요?', options: ['3/9', '4/6', '5/6', '1'], answer: 2, hint: '2/3의 분모와 분자에 각각 2를 곱해 통분하면 4/6이 됩니다.' },
        { q: '5/6 - 1/3 의 값은 무엇인가요?', options: ['1/2', '2/3', '1/3', '4/3'], answer: 0, hint: '1/3 = 2/6이므로 5/6 - 2/6 = 3/6입니다. 3/6을 기약분수로 약분해 보세요.' },
      ],
      '다각형의 둘레와 넓이': [
        { q: '가로가 8cm, 세로가 5cm인 직사각형의 넓이는?', options: ['13㎠', '26㎠', '40㎠', '80㎠'], answer: 2, hint: '직사각형의 넓이는 (가로) × (세로)로 구합니다.' },
        { q: '한 변의 길이가 6cm인 정사각형의 둘레는?', options: ['12cm', '24cm', '36cm', '18cm'], answer: 1, hint: '정사각형은 길이가 같은 변이 4개입니다. 6 × 4를 계산해 보세요.' },
        { q: '밑변이 10cm, 높이가 4cm인 삼각형의 넓이는?', options: ['14㎠', '20㎠', '40㎠', '80㎠'], answer: 1, hint: '삼각형의 넓이는 (밑변 × 높이) ÷ 2입니다. ÷ 2를 잊지 마세요!' },
        { q: '밑변이 7cm, 높이가 3cm인 평행사변형의 넓이는?', options: ['10㎠', '21㎠', '14㎠', '42㎠'], answer: 1, hint: '평행사변형은 잘라서 옮기면 직사각형과 같아지므로 (밑변 × 높이)로 구합니다.' },
        { q: '두 대각선의 길이가 6cm, 8cm인 마름모의 넓이는?', options: ['14㎠', '24㎠', '48㎠', '28㎠'], answer: 1, hint: '마름모의 넓이는 (한 대각선 × 다른 대각선) ÷ 2입니다.' },
      ],
    },
  },
  '6': {
    '수학': {
      '분수의 나눗셈': [
        { q: '3/4 ÷ 3 의 값은 무엇인가요?', options: ['1/4', '3/12', '9/4', '1/2'], answer: 0, hint: '분자 3을 3으로 나누거나, 3/4 × 1/3을 계산해 보세요.' },
        { q: '2/5 ÷ 1/5 의 값은 무엇인가요?', options: ['1', '2', '5', '2/25'], answer: 1, hint: '분모가 5로 같으므로 분자끼리 2 ÷ 1을 계산하면 됩니다.' },
        { q: '자연수 ÷ 분수를 계산할 때 나눗셈을 곱셈으로 바꾸면 분수는 어떻게 되나요?', options: ['그대로 둔다', '분자와 분모를 바꾼다', '분자만 2배 한다', '분모에 1을 더한다'], answer: 1, hint: '나누는 분수의 위아래(분자와 분모)를 뒤집어서 곱합니다.' },
        { q: '5/6 ÷ 5/12 의 값은 무엇인가요?', options: ['1/2', '2', '5', '6'], answer: 1, hint: '5/6를 10/12로 통분한 뒤 분자끼리 10 ÷ 5를 계산해 보세요.' },
      ],
      '비와 비율': [
        { q: '5에 대한 2의 비를 알맞게 나타낸 것은?', options: ['5 : 2', '2 : 5', '5 + 2', '5 - 2'], answer: 1, hint: '"~에 대한" 앞의 수(5)가 기준량이 되어 기호(:)의 오른쪽에 옵니다.' },
        { q: '비율 0.25를 백분율(%)로 나타내면 얼마인가요?', options: ['2.5%', '25%', '250%', '0.25%'], answer: 1, hint: '비율을 백분율로 바꿀 때는 100을 곱합니다. 0.25 × 100을 계산하세요.' },
        { q: '전체 20명 중 5명이 안경을 썼다면, 안경 쓴 학생의 백분율은?', options: ['15%', '20%', '25%', '40%'], answer: 2, hint: '비율은 5/20 = 1/4 = 0.25입니다. 여기에 100을 곱해 보세요.' },
        { q: '1000원짜리 공책을 20% 할인하면 얼마에 살 수 있나요?', options: ['200원', '700원', '800원', '900원'], answer: 2, hint: '1000원의 20%는 200원입니다. 원래 가격에서 할인 금액 200원을 빼세요.' },
      ],
      '원의 넓이': [
        { q: '원의 지름에 대한 원주의 비율을 무엇이라 하나요?', options: ['반지름', '원주율', '호', '현'], answer: 1, hint: '원주 ÷ 지름으로 구하며 약 3.14인 비율을 말합니다.' },
        { q: '원의 넓이를 구하는 공식으로 알맞은 것은? (원주율=π)', options: ['지름 × π', '반지름 × 2 × π', '반지름 × 반지름 × π', '지름 × 지름 × π'], answer: 2, hint: '원을 잘게 잘라 붙인 직사각형의 가로는 (반지름×원주율), 세로는 (반지름)입니다.' },
        { q: '반지름이 5cm인 원의 지름은 몇 cm인가요?', options: ['2.5cm', '5cm', '10cm', '25cm'], answer: 2, hint: '원의 지름은 반지름의 2배입니다. 5 × 2를 계산하세요.' },
      ],
    },
  },
};

function getQuizOptions(grade, subject, unit) {
  const grades = Object.keys(CURRICULUM_BANK);
  const g = CURRICULUM_BANK[grade] ? grade : grades[0];
  const subjects = Object.keys(CURRICULUM_BANK[g]);
  const s = CURRICULUM_BANK[g][subject] ? subject : subjects[0];
  const units = Object.keys(CURRICULUM_BANK[g][s]);
  const u = CURRICULUM_BANK[g][s][unit] ? unit : units[0];
  return { grades, subjects, units, selected: { grade: g, subject: s, unit: u } };
}

function shuffleArray(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function generateAutoQuestions(config) {
  const { selected } = getQuizOptions(config.grade, config.subject, config.unit);
  const primaryPool = (CURRICULUM_BANK[selected.grade][selected.subject][selected.unit] || []).map((item) => ({
    ...item,
    unitLabel: selected.unit,
  }));

  const extraPool = [];
  Object.entries(CURRICULUM_BANK[selected.grade][selected.subject]).forEach(([uName, items]) => {
    if (uName === selected.unit) return;
    items.forEach((item) => extraPool.push({ ...item, unitLabel: uName }));
  });

  const combined = [...shuffleArray(primaryPool), ...shuffleArray(extraPool)];
  const count = Math.min(Math.max(1, Number(config.count) || 3), 20, combined.length);

  return combined.slice(0, count).map((item, idx) => ({
    id: `aq_${Date.now().toString(36)}_${idx}`,
    question: `[${selected.grade}학년 ${item.unitLabel}] ${item.q}`,
    options: item.options.slice(),
    answer: item.answer,
    hint: item.hint,
  }));
}

function syncAutoMorningQuiz(state, force = false) {
  const mq = state.morningQuiz;
  if (!mq || mq.mode !== 'AUTO') return false;

  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const [hh, mm] = String(mq.autoConfig.updateTime || '08:30').split(':').map((n) => parseInt(n, 10) || 0);
  const targetTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh, mm, 0);

  if (!force) {
    if (mq.autoConfig.lastGeneratedDate === today) return false;
    if (now < targetTime) return false;
  }

  mq.questions = generateAutoQuestions(mq.autoConfig);
  mq.activeDate = today;
  mq.autoConfig.lastGeneratedDate = today;
  return true;
}

CE.quizBank = {
  CURRICULUM_BANK,
  getQuizOptions,
  generateAutoQuestions,
  syncAutoMorningQuiz,
};
})(window.ClassEconomy);
