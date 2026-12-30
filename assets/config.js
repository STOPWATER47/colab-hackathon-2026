/* =========================================================
   운영팀이 수정하는 설정 파일 — 이 파일만 고치면 됩니다.
   ========================================================= */
window.COLAB = {
  /* Apps Script 웹 앱 주소 (README의 "백엔드 연결" 참고).
     비워 두면 '데모 모드'로 동작합니다: 입력값이 이 브라우저에만 저장되고 서버로 가지 않습니다. */
  ENDPOINT: "https://script.google.com/macros/s/AKfycbx6E5i0dpDpNPaEDdFxsEf6ogJUgt__b61AtpqOsgGN7TRXNLJkxrEKsSkC5M63IcVY8w/exec",

  /* 팀 최대 인원 (apps-script/Code.gs 의 TEAM_MAX 와 같게) */
  TEAM_MAX: 6,

  /* D-day·카운트다운 기준: 최종 발표일 */
  DEPART: "2026-12-29T00:00:00+09:00",

  /* 제출 파일 1개당 최대 용량(MB). Apps Script 요청 한도 때문에 25MB 이하를 권장합니다. */
  MAX_FILE_MB: 20,

  /* 최종결과물 제출 (apps-script/Code.gs 의 STAGES 와 같게) */
  STAGES: [
    { id: "final", ko: "최종 발표자료", en: "Final presentation", vi: "Bài thuyết trình cuối", due: "2026-12-28" }
  ],

  /* 시상 내역 (상단 메뉴 Awards). 수상팀이 정해지면 team에 팀 이름을, 수여기관이 정해지면 by에 적어 주세요.
     team을 비우면 "Team ○○", "수여기관 미정"으로 보이고, team만 적고 by를 비우면 수여기관 줄은 안 보여요. row: 1 = 윗줄(큰 상), 2 = 아랫줄(특별상) */
  AWARDS: [
    { row: 1, top: true, ko: "대상", en: "Grand Prize", vi: "Giải Đặc biệt", team: "Team 3 · GROOT", by: { ko: "제주대학교 글로컬사업단", en: "JNU Glocal University Project Group", vi: "Ban Dự án Đại học Glocal, ĐH Quốc gia Jeju" } },
    { row: 1, ko: "최우수상", en: "Excellence Award", vi: "Giải Xuất sắc", team: "Team 2 · VOLT", by: { ko: "VKU", en: "VKU", vi: "VKU" } },
    { row: 1, ko: "우수상", en: "Merit Award", vi: "Giải Ưu tú", team: "Team 4 · Xin chào 안녕", by: { ko: "SW교육혁신센터", en: "SW Education Innovation Center", vi: "Trung tâm Đổi mới Giáo dục Phần mềm (SW Education Innovation Center)" } },
    { row: 1, ko: "우수상", en: "Merit Award", vi: "Giải Ưu tú", team: "Team 6 · Synergy", by: { ko: "제주대학교 AI융합원", en: "JNU Center for AI Convergence", vi: "Trung tâm Hội tụ AI, ĐH Quốc gia Jeju" } },
    { row: 2, ko: "창의혁신상", en: "Creative Innovation Award", vi: "Giải Sáng tạo Đổi mới", team: "Team 1 · Ocean Bridge", by: { ko: "SW교육혁신센터", en: "SW Education Innovation Center", vi: "Trung tâm Đổi mới Giáo dục Phần mềm (SW Education Innovation Center)" } },
    { row: 2, ko: "넷제로임팩트상", en: "Net-Zero Impact Award", vi: "Giải Tác động Net-Zero", team: "Team 7 · JDR", by: { ko: "제주대학교 AI융합원", en: "JNU Center for AI Convergence", vi: "Trung tâm Hội tụ AI, ĐH Quốc gia Jeju" } },
    { row: 2, ko: "인기상", en: "People's Choice Award", vi: "Giải Được yêu thích nhất", team: "Team 8 · KVT Horizon", by: { ko: "SW교육혁신센터", en: "SW Education Innovation Center", vi: "Trung tâm Đổi mới Giáo dục Phần mềm (SW Education Innovation Center)" } },
    { row: 2, ko: "글로벌협력상", en: "Global Collaboration Award", vi: "Giải Hợp tác toàn cầu", team: "Team 5 · GreenBridge", by: { ko: "제주대학교 AI융합원", en: "JNU Center for AI Convergence", vi: "Trung tâm Hội tụ AI, ĐH Quốc gia Jeju" } }
  ],

  /* 시상 내역 아래 설문조사 (시상금 수령 필수). 응답용 구글폼 주소.
     한국어 화면은 ko, 베트남어 화면은 vi, 영어 화면은 세 언어 버튼을 모두 보여요. 비운 언어의 버튼은 안 보여요. */
  SURVEY_FORMS: {
    ko: "https://docs.google.com/forms/d/e/1FAIpQLSejvexcG_Wdj-sSOgmZD1DYGJ9R1jNDyK6AUTd2po3g3Ebjwg/viewform",
    vi: "https://docs.google.com/forms/d/e/1FAIpQLSfk6PXcqgjZUVyNEvXMaTGzKxJaAj3uiuVkpvgYq3YCZPxwDQ/viewform",
    th: "https://docs.google.com/forms/d/e/1FAIpQLSeBt4uBjITUSWI-UOVBN8xZZMrCCDk2PxDynjEbJGzatuVF6A/viewform"
  },

  /* 성과집 제출용 WhatsApp 번호 (예: "+82 10-0000-0000"). 비워 두면 번호와 WhatsApp 버튼은 보이지 않아요. */
  BOOKLET_WHATSAPP: "",
  /* 성과집 원고·사진 제출용 구글폼(응답용 주소). 넣으면 제출 방법에 "구글폼으로 제출하기" 버튼이 보여요. */
  BOOKLET_SUBMIT_FORM: "",

  /* 웹 성과집(전자책)과 수정요청 구글폼. 폼은 응답용 주소(forms.gle/... 또는 .../viewform)를 넣어 주세요.
     BOOKLET_FORM_DUE가 지나면 수정요청 버튼 대신 "개별메일, 와츠앱, 카톡으로 요청" 안내가 보여요. */
  BOOKLET_VIEWER: "https://dhyang-paris23.github.io/colab-book-2026/",
  BOOKLET_FORM: "https://docs.google.com/forms/d/1rMEwCFsRfZJSB-ZdEohvQkeyZI_LUoUkL26_jO7yNAI/viewform",
  BOOKLET_FORM_DUE: "2026-12-28T23:59:59+09:00",
  /* 이미 다른 팀에 배정·확정된 쪽 번호. 수정 요청 안내 아래에 "p.39 · Reserved" 표시로 보여요. 비우면 표시 안 함. */
  BOOKLET_RESERVED: [39],

  /* 호이안 체험 신청 구글폼 주소. 비워 두면 "신청 링크 준비 중"으로 보여요. */
  EXCURSION_FORM: "https://forms.gle/fRxLW3g6yNfdegv27",

  /* 팀빌딩: 회차별 결과보고서 (구글폼으로 제출) */
  ONLINE_FORM: "https://forms.gle/UiLitH4rwZRSStrHA",
  /* 팀빌딩 점수현황판: 구글시트 "Colob2026온라인"의 "점수" 탭을 웹에 게시한 CSV.
     열 순서 A~M: 팀번호, 팀명, #1~#4 상태(Submitted/Upcoming/Missed), 제출 수, 참여도, 사전과제, 기한·소통, 총점, 순위, 지난주 순위 */
  SCORE_CSV: "https://docs.google.com/spreadsheets/d/e/2PACX-1vQhYqmH2EidrGlY0w3D0Iq4S7WofNzOuZB8Grr9kBvca6XJkyz_zEL9mRBaMwuz71dZqhGWtxROPPgC/pub?gid=0&single=true&output=csv",
  ONLINE_ROUNDS: [
    { n: 1, due: "2026-12-10" },
    { n: 2, due: "2026-12-17" },
    { n: 3, due: "2026-12-24" },
    { n: 4, due: "2026-12-28", final: true }  /* 최종 결과보고서(발표자료): #1~#3과 같은 구글폼 */
  ],

  /* 참가팀 (공개 화면: 팀 번호, 주제(가제), 팀원 영문 이름과 전공) — 출처: 운영 시트 '최종팀구성' */
  TEAMS: [
    { no: 1, topic: "Satellite- and Drone-Based AI Platform for Detecting and Collecting Marine Litter", members: [["SONG LUNA", "Philosophy", "JNU"], ["JEONG JISU", "Computer Engineering", "JNU"], ["DANG HOANG SA", "AI & Data Science", "VKU"], ["NGUYEN DINH BAO TRI", "AI & Data Science", "VKU"]] },
    { no: 2, topic: "AI-Powered Recycling Matching Web App for Da Nang", members: [["KIM YEJIN", "Computer Engineering", "JNU"], ["KIM EASEUL", "Computer Engineering", "JNU"], ["LE THANH NHAN", "IC Design (Semiconductor)", "VKU"], ["LE CANH ANH KHOA", "Computer Engineering", "VKU"]] },
    { no: 3, topic: "Region-Adaptive Smart Farm Control for Energy Optimization and Net Zero", members: [["KIM MINJI", "Architectural Engineering", "JNU"], ["MA SOOJI", "Chemical Engineering", "JNU"], ["KANG HYUNGYU", "Computer Engineering", "JNU"], ["LE MANH THANG", "AI & Data Science", "VKU"], ["DANG TIEU PHUONG", "AI & Data Science", "VKU"]] },
    { no: 4, topic: "Listening Before Building: AI Acoustic Monitoring for Nature-Friendly Renewable Energy Siting", members: [["KANG SEUNGJUN", "Computer Engineering", "JNU"], ["KO SEUNGHYEON", "Computer Education", "JNU"], ["TRINH DUONG GIANG", "Computer Engineering", "VKU"], ["TRAN THI THUY DUONG", "Information Technology", "VKU"]] },
    { no: 5, topic: "GreenBridge Pass: A Renewable Energy-Based Hotel Facility Discount and Demand Shifting Platform", members: [["KIM BEOMJUN", "Computer Engineering", "JNU"], ["MOON SEONGHO", "Computer Engineering", "JNU"], ["HUYNH THI PHUOC", "Information Technology", "VKU"], ["DO KIEU TRANG", "AI & Data Science", "VKU"]] },
    { no: 6, topic: "AI-Powered Energy Monitoring and Decision Support for Low-Carbon University Buildings in Vietnam", members: [["Nawaporn Noksawang", "Energy Technology and Management", "KMUTNB"], ["Peeraphat Intharadet", "Data Science and Computational for Business and Industry", "KMUTNB"], ["NGUYEN VAN KHANG", "AI & Data Science", "VKU"], ["VO LE QUANG MINH", "AI & Data Science", "VKU"], ["KIM SUJEONG", "Tourism Development", "JNU"]] },
    { no: 7, topic: "AI-Based Carbon Emission Assessment and Agricultural Waste Valorization for a Circular Economy", members: [["Wannaporn Srisaart", "Energy Technology and Management", "KMUTNB"], ["Yapaka Nanoudon", "Data Science and Business and Industrial Computational Science", "KMUTNB"], ["HUYNH NGUYEN KHANH", "Computer Science", "VKU"], ["DANG DAI KHIEM", "AI & Data Science", "VKU"], ["SONG NARA", "Convergence Design", "JNU"]] },
    { no: 8, topic: "AI-Driven Grid-Synced Hybrid Cold-Chain Optimization: Phase-Shifted Pre-Cooling & Compatible Backhaul Routing", members: [["Palinee Jirapastakoon", "Industrial Business and Logistics Administration", "KMUTNB"], ["Warayut Khamkhiao", "Industrial Business Administration and Logistics", "KMUTNB"], ["NGUYEN QUANG HUY", "AI & Data Science", "VKU"], ["NGUYEN TRAN VIET HAO", "AI & Data Science", "VKU"], ["JUNG HYEONJI", "Convergence Design", "JNU"], ["LEE SEOKHO", "Civil Engineering", "JNU"]] }
  ],

  /* 심사 기준 (공식, 100점) — 바꾸면 apps-script/Code.gs 의 CRITERIA·TIE 도 같이 */
  CRITERIA_CONFIRMED: true,
  CRITERIA_GROUPS: [
    { id: "pre",    ko: "Ⅰ. 사전 온라인 활동", en: "Ⅰ. Pre-event Online Activities", vi: "Ⅰ. Hoạt động trực tuyến trước sự kiện", max: 30 },
    { id: "hack",   ko: "Ⅱ. 해커톤 결과",      en: "Ⅱ. Hackathon Results",           vi: "Ⅱ. Kết quả hackathon",                  max: 60 },
    { id: "collab", ko: "Ⅲ. 국제 공동협업",     en: "Ⅲ. International Collaboration", vi: "Ⅲ. Hợp tác quốc tế",                    max: 10 }
  ],
  CRITERIA: [
    { id: "tb", g: "pre", max: 10, ko: "팀빌딩 참여도", en: "Team-building Participation", vi: "Mức độ tham gia hoạt động nhóm",
      dko: "팀빌딩 3회 출석률(팀원 평균). 회당 약 3.3점, 전원 참석 시 만점", den: "Attendance at 3 team-building sessions (team average). About 3.3 points per session; full marks if all members attend", dvi: "Tỷ lệ tham dự 3 buổi hoạt động nhóm (trung bình thành viên). Khoảng 3,3 điểm mỗi buổi; đủ điểm nếu tất cả tham dự" },
    { id: "pre", g: "pre", max: 15, ko: "사전 과제 결과물", en: "Pre-assignment Deliverable", vi: "Sản phẩm bài tập trước sự kiện",
      dko: "팀별 제출 문서(HWP)의 Net-Zero 문제 정의, 자료 조사, 아이디어 초안 충실도", den: "Quality of the team's submitted document (HWP): Net-Zero problem definition, research and initial idea", dvi: "Chất lượng tài liệu nộp của đội (HWP): xác định vấn đề Net-Zero, nghiên cứu và ý tưởng ban đầu" },
    { id: "comm", g: "pre", max: 5, ko: "기한 준수 및 온라인 소통", en: "Deadline Compliance & Online Communication", vi: "Đúng hạn & giao tiếp trực tuyến",
      dko: "과제 기한 내 제출 여부, 회의 사이 팀 채팅 등 꾸준한 소통", den: "On-time submission and consistent communication between sessions (e.g., team chat)", dvi: "Nộp đúng hạn và giao tiếp đều đặn giữa các buổi (ví dụ: chat nhóm)" },
    { id: "prob", g: "hack", max: 10, ko: "문제 정의 및 Net-Zero 연관성", en: "Problem Definition & Net-Zero Relevance", vi: "Xác định vấn đề & liên quan Net-Zero",
      dko: "기후변화·에너지 절감·자원순환 등과의 연관성, 문제의 구체성", den: "Relevance to climate change, energy saving, resource circulation, etc.; how specific the problem is", dvi: "Mức liên quan tới biến đổi khí hậu, tiết kiệm năng lượng, tuần hoàn tài nguyên…; độ cụ thể của vấn đề" },
    { id: "crea", g: "hack", max: 15, ko: "창의성·혁신성", en: "Creativity & Innovation", vi: "Sáng tạo & đổi mới",
      dko: "기존 방식과의 차별성, 아이디어의 참신함", den: "Differentiation from existing approaches; originality of the idea", dvi: "Khác biệt so với cách làm hiện có; tính mới của ý tưởng" },
    { id: "tech", g: "hack", max: 20, ko: "AI·디지털 기술 활용 및 프로토타입 완성도", en: "Use of AI & Digital Technology / Prototype Completeness", vi: "Ứng dụng AI & công nghệ số / Mức hoàn thiện nguyên mẫu",
      dko: "기술 활용의 적절성, 실제 작동 수준", den: "Appropriate use of technology; how well the prototype actually works", dvi: "Sử dụng công nghệ phù hợp; mức độ nguyên mẫu hoạt động thực tế" },
    { id: "feas", g: "hack", max: 10, ko: "실현 가능성 및 파급효과", en: "Feasibility & Impact", vi: "Tính khả thi & tác động",
      dko: "현장 적용 가능성, 확산 가능성과 기대 효과", den: "Real-world applicability, scalability and expected impact", dvi: "Khả năng áp dụng thực tế, mở rộng và hiệu quả kỳ vọng" },
    { id: "pres", g: "hack", max: 5, ko: "발표 및 질의응답", en: "Presentation & Q&A", vi: "Thuyết trình & hỏi đáp",
      dko: "전달력, 질문에 대한 대응", den: "Clarity of delivery and responses to questions", dvi: "Khả năng truyền đạt và trả lời câu hỏi" },
    { id: "collab", g: "collab", max: 10, ko: "역할 분담 및 공동 기여", en: "Role Sharing & Joint Contribution", vi: "Phân vai & đóng góp chung",
      dko: "양국 학생의 고른 기여(심사위원 관찰 + 팀 제출 역할표)", den: "Balanced contribution from Korean and Vietnamese students (judges' observation + team role sheet)", dvi: "Đóng góp cân bằng của sinh viên hai nước (giám khảo quan sát + bảng phân vai của đội)" }
  ],


  /* 데모 모드에서 눌러볼 수 있는 이메일 (인증코드는 화면에 바로 보여 줍니다) */
  DEMO_ACCOUNTS: [
    { email: "admin@demo.kr",  ko: "운영팀", en: "Organiser", vi: "Ban tổ chức" },
    { email: "team@demo.kr",   ko: "참가자 · 팀 있음", en: "Participant · in a team", vi: "Thí sinh · đã có đội" },
    { email: "solo@demo.kr",   ko: "참가자 · 팀 없음", en: "Participant · no team", vi: "Thí sinh · chưa có đội" },
    { email: "mentor@demo.kr", ko: "멘토", en: "Mentor", vi: "Cố vấn" },
    { email: "judge@demo.kr",  ko: "심사위원", en: "Judge", vi: "Giám khảo" },
    { email: "new@demo.kr",    ko: "승인 대기", en: "Waiting for approval", vi: "Chờ duyệt" }
  ]
};
