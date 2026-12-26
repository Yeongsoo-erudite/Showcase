// 작품 목록. 새 작품은 아래 형식대로 한 덩어리를 더하면 첫 화면, 목록, 상세 창에 함께 나타난다.
// 여기에 없는 저장소도 GitHub Pages를 켜면 목록 끝에 자동으로 붙는다.
const OWNER = 'Yeongsoo-erudite';
const SITE = 'https://yeongsoo-erudite.github.io/';
const WORKS = [
  {
    repo: 'LSF', url: SITE + 'LSF/', kind: 'game', type: '전략 게임',
    title: '마지막 봉화', short: '마지막 봉화', shot: 'last-beacon', updated: '2026-12-26',
    field: '#2b2560', ink: '#fff6df',
    line: '봉화가 끊긴 1592년 봄, 여덟 밤을 버텨 불빛을 되살리는 도트 전략 게임.',
    more: ['역사를 바탕으로 한 허구이고 등장인물은 모두 가상입니다.', '쓰러질 때마다 난리 첫날로 돌아가며 조금씩 강해집니다.', '아이폰에서는 사파리로 열고 공유 단추에서 ‘홈 화면에 추가’를 누르면 앱처럼 쓸 수 있습니다.'],
    made: 'LÖVE 2D, Lua',
  },
  {
    repo: 'Nostock', url: SITE + 'Nostock/', kind: 'game', type: '액션 게임',
    title: '멸망 41일째', short: '멸망 41일째', shot: 'day41', updated: '2026-12-26',
    field: '#5cb0f2', ink: '#0d1b2e',
    line: '도시가 멈춘 지 41일. 물건을 모으며 송신탑으로 가는 횡스크롤 좀비 액션.',
    more: ['세 인물 가운데 한 명을 골라 갈림길 지도를 따라갑니다.', '시작할 때 약 8MB를 받습니다. 휴대폰에서는 세로로 들고 있어도 됩니다.', '윈도우용 파일은 저장소의 download 폴더에 있습니다.'],
    made: 'LÖVE 2D, Lua',
  },
  {
    repo: 'osongfood', path: 'tetris', url: SITE + 'osongfood/tetris/', kind: 'game', type: '퍼즐 게임',
    title: '젤리 블록 쌓기', short: '젤리 블록 쌓기', shot: 'jelly', updated: '2026-12-23',
    field: '#ff86ad', ink: '#33174a',
    line: '동물 얼굴 블록을 쌓아 한 줄씩 지우는 퍼즐. 연달아 지우면 콤보가 커진다.',
    more: ['방향키로 옮기고 돌리며, 스페이스로 바로 놓습니다.', '휴대폰에서도 할 수 있습니다.'],
    made: 'HTML, JavaScript',
  },
  {
    repo: 'test1', url: SITE + 'test1/', kind: 'tool', type: '문서 도구',
    title: '한글 파일 합치기', short: '한글 파일 합치기', shot: 'hwp-merge', updated: '2026-12-24',
    field: '#ff7650', ink: '#260b04',
    line: 'hwp와 hwpx를 섞어 넣고 순서를 정하면 hwpx 한 파일로 합쳐 준다.',
    more: ['파일은 내 컴퓨터 안에서만 처리되고 밖으로 나가지 않습니다.', '필요 없는 문단이나 표는 미리보기에서 눌러 뺄 수 있습니다.', '용지, 쪽번호, 머리말을 파일별로 둘지 하나로 맞출지 고릅니다.'],
    made: 'HTML, JavaScript, rhwp',
  },
  {
    repo: 'Toefl-Speaking-Tester', url: SITE + 'Toefl-Speaking-Tester/', kind: 'tool', type: '학습 도구',
    title: '토플 스피킹 통근 노선', short: '토플 스피킹 노선', shot: 'toefl-speaking', updated: '2026-12-26',
    field: '#1450c8', ink: '#ffffff',
    line: '통근 시간만큼 코스를 짜서 듣고 따라 말하는 토플 스피킹 연습.',
    more: ['따라 말하기 70문장과 인터뷰 40문항을 2026년 개편 형식에 맞춰 새로 만들었습니다. ETS 기출이 아니며 ETS와 관련이 없습니다.', '모범 답변은 모두 45초 안에 끝나고, 문장별로 따라 할 수 있습니다.', '코스를 MP3로 저장할 수 있습니다. 음성은 합성 음성입니다.'],
    made: 'HTML, JavaScript, Kokoro 음성 합성',
  },
  {
    repo: 'youth-labor-analysis', url: SITE + 'youth-labor-analysis/', kind: 'info', type: '통계 해설',
    title: '청년 노동시장 이행 8년 분석', short: '청년 노동시장 8년', shot: 'youth', updated: '2026-12-23',
    field: '#00493f', ink: '#e8f7c4',
    line: '2017년의 청년 100명 가운데 몇 명이 같은 자리에 남았는지 그림으로 읽는 국가 통계.',
    more: ['성별, 권역, 지역이동에 따라 지표를 바꿔 볼 수 있습니다.', '국가데이터처의 2026년 12월 21일 발표를 해설한 페이지이며 공식 페이지가 아닙니다.'],
    made: 'HTML, JavaScript',
  },
  {
    repo: 'osongfood', url: SITE + 'osongfood/', kind: 'info', type: '지도',
    title: '오송역 맛집 지도', short: '오송역 맛집 지도', shot: 'osong', updated: '2026-12-23',
    field: '#ffd042', ink: '#14265f',
    line: '오송역에서 가까운 순서로 고른 맛집 10곳. 가게를 누르면 네이버 지도가 열린다.',
    more: ['국밥, 고기, 면처럼 음식 종류로 골라 볼 수 있습니다.', '2026년 12월 23일 기준 정보이니 영업시간은 방문 전에 확인하세요.', '지도 그림 © OpenStreetMap 기여자'],
    made: 'HTML, OpenStreetMap',
  },
];
