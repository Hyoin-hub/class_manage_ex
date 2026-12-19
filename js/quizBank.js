window.ClassEconomy = window.ClassEconomy || {};
(function (CE) {
const CURRICULUM_BANK = {
  '4': {
    '수학': {
      '큰 수': [
        { q: '10000이 10개 모이면 얼마인가요?', options: ['1000', '100000', '1000000', '10000000'], answer: 1 },
        { q: '1억은 1000만이 몇 개 모인 수인가요?', options: ['5개', '10개', '100개', '1000개'], answer: 1 },
        { q: '숫자 45200에서 5가 나타내는 실제 크기는 얼마인가요?', options: ['5', '500', '5000', '50000'], answer: 2 },
        { q: '1조보다 1억 작은 수는 얼마인가요?', options: ['9999억', '999억', '9990억', '9000억'], answer: 0 },
      ],
      '각도와 삼각형': [
        { q: '직각의 크기는 몇 도인가요?', options: ['45°', '90°', '180°', '360°'], answer: 1 },
        { q: '삼각형의 세 각의 크기의 합은 항상 몇 도인가요?', options: ['90°', '180°', '270°', '360°'], answer: 1 },
        { q: '세 변의 길이가 모두 같은 삼각형을 무엇이라 하나요?', options: ['이등변삼각형', '정삼각형', '직각삼각형', '둔각삼각형'], answer: 1 },
        { q: '90°보다 크고 180°보다 작은 각을 무엇이라 하나요?', options: ['예각', '직각', '둔각', '평각'], answer: 2 },
      ],
      '곱셈과 나눗셈': [
        { q: '250 × 20 의 값은 얼마인가요?', options: ['500', '2500', '5000', '50000'], answer: 2 },
        { q: '360 ÷ 30 의 몫은 얼마인가요?', options: ['10', '12', '15', '18'], answer: 1 },
        { q: '나눗셈 85 ÷ 20 에서 나머지는 얼마인가요?', options: ['4', '5', '10', '15'], answer: 1 },
      ],
    },
    '국어': {
      '의견과 근거': [
        { q: '자신의 생각을 말할 때 왜 그렇게 생각하는지 이유를 대는 것을 무엇이라 하나요?', options: ['주장', '근거', '감상', '요약'], answer: 1 },
        { q: '토의를 할 때 지켜야 할 바른 태도로 알맞은 것은?', options: ['내 의견만 옳다고 우기기', '상대의 의견을 끝까지 듣고 존중하기', '큰 소리로 말 끊기', '아무 말도 하지 않기'], answer: 1 },
        { q: '글을 읽고 사실과 의견을 구별할 때, "우리 반 교실은 3층에 있다"는 무엇인가요?', options: ['의견', '사실', '상상', '느낌'], answer: 1 },
      ],
      '알맞은 낱말과 문장': [
        { q: '말이나 글에서 "고맙다"와 뜻이 비슷한 낱말은?', options: ['미안하다', '감사하다', '반갑다', '아쉽다'], answer: 1 },
        { q: '높임말을 써야 하는 상대로 알맞은 분은?', options: ['동생', '같은 반 친구', '선생님과 어른', '강아지'], answer: 2 },
      ],
    },
    '사회': {
      '지역의 위치와 특성': [
        { q: '지도에서 땅의 높낮이를 색깔이나 선으로 나타낸 것을 무엇이라 하나요?', options: ['방위표', '등고선', '축척', '기호'], answer: 1 },
        { q: '지도에서 북쪽을 기준으로 동·서·남·북 방향을 알려주는 표시는?', options: ['축척', '범례', '방위표', '등고선'], answer: 2 },
        { q: '우리가 사는 고장의 문제를 해결하기 위해 주민들이 모여 의논하는 곳은?', options: ['주민센터·지방의회', '놀이공원', '백화점', '경기장'], answer: 0 },
      ],
      '경제 활동과 현명한 선택': [
        { q: '사람들이 생활에 필요한 물건을 만들고 파는 활동을 무엇이라 하나요?', options: ['소비', '생산', '저축', '기부'], answer: 1 },
        { q: '용돈이 부족해서 두 가지 물건 중 하나만 골라야 하는 상황의 가장 큰 이유는?', options: ['물건이 너무 많아서', '자원이 한정되어 있어서(희소성)', '가게가 문을 닫아서', '친구가 말려서'], answer: 1 },
        { q: '물건을 살 때 가격과 품질, 필요성을 따져 보고 사는 태도를 무엇이라 하나요?', options: ['충동구매', '합리적 소비', '과소비', '무단사용'], answer: 1 },
      ],
    },
    '과학': {
      '식물의 한살이': [
        { q: '강낭콩의 싹이 트는 데 꼭 필요한 조건이 아닌 것은?', options: ['물', '적당한 온도', '공기', '음악'], answer: 3 },
        { q: '식물이 자라 꽃이 피고 열매를 맺어 다시 씨앗을 만드는 과정을 무엇이라 하나요?', options: ['광합성', '식물의 한살이', '증발', '용해'], answer: 1 },
      ],
      '지층과 화석': [
        { q: '자갈, 모래, 진흙 등이 오랜 시간 쌓여 만들어진 암석은?', options: ['화성암', '변성암', '퇴적암', '현무암'], answer: 2 },
        { q: '옛날에 살았던 생물의 몸체나 흔적이 지층 속에 남아 있는 것은?', options: ['화석', '광물', '화산', '지진'], answer: 0 },
      ],
    },
    '금융·경제': {
      '용돈 기입장과 저축': [
        { q: '내가 받은 돈과 쓴 돈을 날짜별로 기록해 두는 공책은?', options: ['알림장', '용돈 기입장', '일기장', '단어장'], answer: 1 },
        { q: '필요한 것과 갖고 싶은 것을 구별하면 어떤 점이 좋을까요?', options: ['돈을 더 빨리 다 쓴다', '계획적으로 돈을 모으고 낭비를 줄일 수 있다', '물건을 못 사게 된다', '세금을 안 낸다'], answer: 1 },
        { q: '여러 사람이 낸 세금으로 우리 반 간식이나 보드게임을 사는 곳은?', options: ['개인 지갑', '학급 금고(국고)', '문방구', '운동장'], answer: 1 },
      ],
    },
  },
  '5': {
    '수학': {
      '약수와 배수': [
        { q: '12의 약수가 아닌 것은 무엇인가요?', options: ['2', '3', '5', '6'], answer: 2 },
        { q: '18과 24의 최대공약수는 무엇인가요?', options: ['3', '6', '9', '12'], answer: 1 },
        { q: '4와 6의 최소공배수는 무엇인가요?', options: ['10', '12', '18', '24'], answer: 1 },
        { q: '두 수의 공약수는 두 수의 무엇의 약수와 같나요?', options: ['합', '차', '최대공약수', '최소공배수'], answer: 2 },
        { q: '1부터 20까지의 자연수 중 7의 배수는 모두 몇 개인가요?', options: ['1개', '2개', '3개', '4개'], answer: 1 },
      ],
      '분수의 덧셈과 뺄셈': [
        { q: '1/2 + 1/4 의 값은 무엇인가요?', options: ['2/6', '3/4', '2/4', '1/6'], answer: 1 },
        { q: '분모가 다른 두 분수를 통분할 때 공통분모로 알맞은 것은?', options: ['분자의 합', '분모의 공배수', '분모의 차', '분자의 공약수'], answer: 1 },
        { q: '3/4 - 1/2 의 값은 무엇인가요?', options: ['1/4', '2/2', '1/2', '3/8'], answer: 0 },
        { q: '2/3 + 1/6 의 값은 무엇인가요?', options: ['3/9', '4/6', '5/6', '1'], answer: 2 },
        { q: '5/6 - 1/3 의 값은 무엇인가요?', options: ['1/2', '2/3', '1/3', '4/3'], answer: 0 },
      ],
      '다각형의 둘레와 넓이': [
        { q: '가로가 8cm, 세로가 5cm인 직사각형의 넓이는?', options: ['13㎠', '26㎠', '40㎠', '80㎠'], answer: 2 },
        { q: '한 변의 길이가 6cm인 정사각형의 둘레는?', options: ['12cm', '24cm', '36cm', '18cm'], answer: 1 },
        { q: '밑변이 10cm, 높이가 4cm인 삼각형의 넓이는?', options: ['14㎠', '20㎠', '40㎠', '80㎠'], answer: 1 },
        { q: '밑변이 7cm, 높이가 3cm인 평행사변형의 넓이는?', options: ['10㎠', '21㎠', '14㎠', '42㎠'], answer: 1 },
        { q: '두 대각선의 길이가 6cm, 8cm인 마름모의 넓이는?', options: ['14㎠', '24㎠', '48㎠', '28㎠'], answer: 1 },
      ],
    },
    '국어': {
      '대화와 공감': [
        { q: '상대방의 말을 잘 듣고 공감하며 반응하는 태도로 알맞은 것은?', options: ['말 끊고 내 이야기하기', '고개를 끄덕이며 눈 맞추기', '다른 곳 쳐다보기', '무조건 지적하기'], answer: 1 },
        { q: '고민을 말하는 친구에게 건네는 공감의 말로 적절한 것은?', options: ['그건 네 잘못이야', '많이 속상했겠다', '별일 아니네', '나도 몰라'], answer: 1 },
        { q: '대화할 때 상대의 기분을 상하게 하지 않으려면 어떻게 해야 할까요?', options: ['비난하는 말투 쓰기', '상대 처지 생각하며 말하기', '큰 소리로 웃기', '무시하기'], answer: 1 },
        { q: '상대가 한 말을 내가 제대로 이해했는지 확인하는 방법은?', options: ['대화 끝내기', '질문하거나 다시 요약해 말하기', '자리에서 일어나기', '딴청 피우기'], answer: 1 },
      ],
      '글의 요약': [
        { q: '설명하는 글을 요약할 때 가장 먼저 해야 할 일은?', options: ['글자 수 세기', '중심 문장과 낱말 찾기', '그림만 보기', '제목 지우기'], answer: 1 },
        { q: '글을 요약하는 방법으로 알맞지 않은 것은?', options: ['중요한 내용 남기기', '비슷한 내용 묶기', '사소한 예시 모두 넣기', '중심 생각 정리하기'], answer: 2 },
        { q: '문단에서 글쓴이가 가장 말하고 싶은 핵심 내용이 담긴 문장은?', options: ['뒷받침 문장', '중심 문장', '감탄 문장', '인용 문장'], answer: 1 },
      ],
    },
    '사회': {
      '국토와 우리 생활': [
        { q: '우리나라 국토의 삼면이 바다로 둘러싸여 있는 지형적 특징을 무엇이라 하나요?', options: ['섬', '반도', '대륙', '분지'], answer: 1 },
        { q: '우리나라에서 동쪽 끝에 위치한 영토로 천연기념물인 섬은?', options: ['제주도', '강화도', '독도', '거제도'], answer: 2 },
        { q: '우리나라의 계절별 기후 특징 중 여름에 주로 불어오는 바람과 날씨는?', options: ['춥고 건조함', '덥고 습함', '눈이 많이 옴', '건조한 황사'], answer: 1 },
      ],
      '인권 존중과 정의로운 사회': [
        { q: '사람이 태어나면서부터 마땅히 누려야 할 기본적인 권리는?', options: ['특권', '인권', '의무', '규칙'], answer: 1 },
        { q: '법이 필요한 가장 큰 이유는 무엇인가요?', options: ['사람들을 벌주기 위해서만', '질서를 유지하고 권리를 보호하기 위해', '세금을 많이 걷기 위해', '재판관을 늘리기 위해'], answer: 1 },
        { q: '우리나라의 최고 법으로 국민의 기본권을 보장하는 법은?', options: ['도로교통법', '헌법', '민법', '학교 규칙'], answer: 1 },
      ],
    },
    '과학': {
      '온도와 열': [
        { q: '고체에서 열이 온도가 높은 곳에서 낮은 곳으로 이동하는 현상은?', options: ['전도', '대류', '복사', '증발'], answer: 0 },
        { q: '액체나 기체에서 열이 물질의 이동과 함께 전달되는 현상은?', options: ['전도', '대류', '반사', '굴절'], answer: 1 },
        { q: '열이 잘 이동하지 않도록 막아 주는 일을 무엇이라 하나요?', options: ['발열', '단열', '가열', '응결'], answer: 1 },
      ],
      '용해와 용액': [
        { q: '소금이 물에 녹는 현상을 무엇이라 하나요?', options: ['증발', '용해', '응고', '혼합'], answer: 1 },
        { q: '소금물에서 물처럼 다른 물질을 녹이는 물질을 무엇이라 하나요?', options: ['용질', '용매', '용액', '침전물'], answer: 1 },
        { q: '물의 온도가 높아지면 설탕이 녹는 양은 보통 어떻게 되나요?', options: ['줄어든다', '늘어난다', '변하지 않는다', '사라진다'], answer: 1 },
      ],
    },
    '금융·경제': {
      '용돈과 저축': [
        { q: '번 돈에서 세금을 빼고 실제로 내가 받는 돈을 무엇이라 하나요?', options: ['기본급', '실수령액', '이자', '원금'], answer: 1 },
        { q: '은행에 돈을 맡겼을 때 원금 외에 추가로 받는 돈은?', options: ['세금', '벌금', '이자', '수수료'], answer: 2 },
        { q: '예금을 만기 전에 해지하면 보통 어떤 일이 생기나요?', options: ['이자를 두 배로 받는다', '약정 이자를 못 받을 수 있다', '원금이 사라진다', '세금이 늘어난다'], answer: 1 },
        { q: '세금을 내는 가장 중요한 목적은 무엇인가요?', options: ['개인의 물건 구매', '공동체의 공공사업과 복지에 사용', '은행 이자 지급', '주식 가격 올리기'], answer: 1 },
      ],
    },
  },
  '6': {
    '수학': {
      '분수의 나눗셈': [
        { q: '3/4 ÷ 3 의 값은 무엇인가요?', options: ['1/4', '3/12', '9/4', '1/2'], answer: 0 },
        { q: '2/5 ÷ 1/5 의 값은 무엇인가요?', options: ['1', '2', '5', '2/25'], answer: 1 },
        { q: '자연수 ÷ 분수를 계산할 때 나눗셈을 곱셈으로 바꾸면 분수는 어떻게 되나요?', options: ['그대로 둔다', '분자와 분모를 바꾼다', '분자만 2배 한다', '분모에 1을 더한다'], answer: 1 },
        { q: '5/6 ÷ 5/12 의 값은 무엇인가요?', options: ['1/2', '2', '5', '6'], answer: 1 },
      ],
      '비와 비율': [
        { q: '5에 대한 2의 비를 알맞게 나타낸 것은?', options: ['5 : 2', '2 : 5', '5 + 2', '5 - 2'], answer: 1 },
        { q: '비율 0.25를 백분율(%)로 나타내면 얼마인가요?', options: ['2.5%', '25%', '250%', '0.25%'], answer: 1 },
        { q: '전체 20명 중 5명이 안경을 썼다면, 안경 쓴 학생의 백분율은?', options: ['15%', '20%', '25%', '40%'], answer: 2 },
        { q: '1000원짜리 공책을 20% 할인하면 얼마에 살 수 있나요?', options: ['200원', '700원', '800원', '900원'], answer: 2 },
      ],
      '원의 넓이': [
        { q: '원의 지름에 대한 원주의 비율을 무엇이라 하나요?', options: ['반지름', '원주율', '호', '현'], answer: 1 },
        { q: '원의 넓이를 구하는 공식으로 알맞은 것은? (원주율=π)', options: ['지름 × π', '반지름 × 2 × π', '반지름 × 반지름 × π', '지름 × 지름 × π'], answer: 2 },
        { q: '반지름이 5cm인 원의 지름은 몇 cm인가요?', options: ['2.5cm', '5cm', '10cm', '25cm'], answer: 2 },
      ],
    },
    '국어': {
      '비유와 상징': [
        { q: '"구름이 솜사탕 같다"처럼 두 대상을 직접 빗대어 표현하는 방법은?', options: ['직유법', '은유법', '의인법', '과장법'], answer: 0 },
        { q: '사람이 아닌 사물이나 동물을 사람처럼 표현하는 방법은?', options: ['반어법', '의인법', '대구법', '설의법'], answer: 1 },
        { q: '시에서 비유적 표현을 사용하면 어떤 점이 좋나요?', options: ['글이 길어진다', '대상의 특징이 생생하게 떠오른다', '어려운 한자가 늘어난다', '사실만 전달된다'], answer: 1 },
      ],
      '타당한 근거와 주장': [
        { q: '주장하는 글을 쓸 때 반드시 함께 제시해야 하는 것은?', options: ['개인적인 소문', '타당한 근거', '감정적인 호소', '주제와 다른 이야기'], answer: 1 },
        { q: '자료의 출처를 밝히는 이유로 가장 알맞은 것은?', options: ['글자 수를 채우기 위해', '근거의 믿을 수 있음(신뢰성)을 높이기 위해', '글을 어렵게 만들기 위해', '디자인을 예쁘게 하기 위해'], answer: 1 },
      ],
    },
    '사회': {
      '우리나라의 정치 발전': [
        { q: '국가의 주권이 국민에게 있고 국민을 위해 정치를 행하는 제도는?', options: ['독재정치', '민주정치', '군주정치', '신분제도'], answer: 1 },
        { q: '국민이 직접 선거를 통해 대표자를 뽑는 민주주의 원리는?', options: ['대의 민주주의', '절대 왕정', '세습 제도', '독점 제도'], answer: 0 },
        { q: '법원을 통해 법을 해석하고 재판을 담당하는 국가 기관은?', options: ['국회', '행정부', '사법부', '지방의회'], answer: 2 },
      ],
      '우리나라의 경제 발전': [
        { q: '시장에서 물건을 사려는 사람과 팔려는 사람이 만나 가격이 정해지는 원리는?', options: ['강제 배분', '수요와 공급', '추첨 제도', '무상 분배'], answer: 1 },
        { q: '물건의 가격이 전반적으로 계속 오르는 현상을 무엇이라 하나요?', options: ['디플레이션', '인플레이션', '저축', '수출'], answer: 1 },
        { q: '무역에서 다른 나라에 물건을 파는 것을 무엇이라 하나요?', options: ['수입', '수출', '내수', '관세'], answer: 1 },
      ],
    },
    '과학': {
      '지구와 달의 운동': [
        { q: '지구가 스스로 하루에 한 바퀴씩 도는 운동을 무엇이라 하나요?', options: ['공전', '자전', '진동', '반사'], answer: 1 },
        { q: '지구의 자전으로 인해 나타나는 현상은 무엇인가요?', options: ['계절의 변화', '낮과 밤의 반복', '달의 모양 변화', '일식'], answer: 1 },
        { q: '지구가 태양 주위를 1년에 한 바퀴 도는 운동은?', options: ['자전', '공전', '회전', '대류'], answer: 1 },
      ],
      '전기의 이용': [
        { q: '전구가 켜지려면 전류가 흐르는 길인 무엇이 끊어지지 않고 연결되어야 하나요?', options: ['전기 회로', '자석', '전선 피복', '스위치 열림'], answer: 0 },
        { q: '전류가 흐를 때만 자석의 성질을 띠는 자석은?', options: ['막대자석', '말굽자석', '전자석', '나침반'], answer: 2 },
        { q: '젖은 손으로 전기 기구를 만지면 위험한 이유는?', options: ['물이 전기를 잘 통하게 하기 때문', '전구가 어두워지기 때문', '자석이 약해지기 때문', '전선이 길어지기 때문'], answer: 0 },
      ],
    },
    '금융·경제': {
      '투자와 경제 원리': [
        { q: '주식 투자에서 "위험을 줄이기 위해 여러 종목에 나누어 투자하는 것"은?', options: ['몰빵 투자', '분산 투자', '원천징수', '중도해지'], answer: 1 },
        { q: '교실 안에 돈이 너무 많이 풀리면 상점 물건 가격이 오를 수 있습니다. 이 현상은?', options: ['인플레이션', '원천징수', '복리', '배당'], answer: 0 },
        { q: '내가 산 주식의 가격이 100미소에서 130미소로 올랐다면 수익률은 몇 %인가요?', options: ['10%', '20%', '30%', '130%'], answer: 2 },
        { q: '예금과 비교했을 때 주식 투자의 특징으로 알맞은 것은?', options: ['원금이 항상 보장된다', '수익을 얻을 수도 있지만 손실 위험도 있다', '이자가 매일 고정으로 나온다', '누구나 무조건 돈을 번다'], answer: 1 },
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

function buildHint(item) {
  if (item.hint) return item.hint;
  const wrongIdx = item.options.findIndex((_, idx) => idx !== item.answer);
  const ansText = String(item.options[item.answer] || '');
  const wrongText = wrongIdx >= 0 ? item.options[wrongIdx] : '';
  return `보기 중 '${wrongText}'은(는) 정답이 아닙니다. 정답은 ${ansText.length}글자(또는 숫자)입니다.`;
}

function generateAutoQuestions(config) {
  const { selected } = getQuizOptions(config.grade, config.subject, config.unit);
  const primaryPool = (CURRICULUM_BANK[selected.grade][selected.subject][selected.unit] || []).map((item) => ({
    ...item,
    unitLabel: selected.unit,
  }));

  const extraPool = [];
  Object.entries(CURRICULUM_BANK[selected.grade]).forEach(([subj, unitsObj]) => {
    Object.entries(unitsObj).forEach(([uName, items]) => {
      if (subj === selected.subject && uName === selected.unit) return;
      items.forEach((item) => extraPool.push({ ...item, unitLabel: `${subj} · ${uName}` }));
    });
  });

  const combined = [...shuffleArray(primaryPool), ...shuffleArray(extraPool)];
  const count = Math.min(Math.max(1, Number(config.count) || 3), 20, combined.length);

  return combined.slice(0, count).map((item, idx) => ({
    id: `aq_${Date.now().toString(36)}_${idx}`,
    question: `[${selected.grade}학년 ${item.unitLabel}] ${item.q}`,
    options: item.options.slice(),
    answer: item.answer,
    hint: buildHint(item),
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
