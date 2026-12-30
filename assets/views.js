/* =========================================================
   한 페이지 웹앱 화면: #/apply 참가 신청 · #/login 로그인 · #/my 내 페이지 · #/admin 운영 관리
   (#about 같은 주소는 메인 화면 안의 위치로 이동)
   ========================================================= */
(function () {
  const C = window.COLAB;
  const $ = id => document.getElementById(id);
  const app = () => $("app"), home = () => $("home");
  const lang = () => window.COLAB_LANG || "en";
  const fmt = (s, o) => s ? new Date(s).toLocaleString(lang() === "ko" ? "ko-KR" : lang() === "vi" ? "vi-VN" : "en-GB", o) : "";
  const when = s => fmt(s, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  const day = s => fmt(s, { month: "short", day: "numeric" });
  const stageName = id => { const s = C.STAGES.find(x => x.id === id); return s ? t(s) : id; };
  const modeName = m => m === "online" ? T("온라인", "Online", "Trực tuyến") : T("대면", "In person", "Trực tiếp");
  const fileLink = f => f.url && !f.url.startsWith("#") ? `<a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.name)}</a>` : esc(f.name);
  const ROLE = { participant: ["참가 학생", "Student", "Sinh viên"], judge: ["심사위원", "Judge", "Giám khảo"], mentor: ["멘토", "Mentor", "Cố vấn"], admin: ["운영팀", "Organiser", "Ban tổ chức"] };
  const STAT = { pending: ["승인 대기", "Pending", "Chờ duyệt"], approved: ["승인", "Approved", "Đã duyệt"], rejected: ["반려", "Rejected", "Từ chối"] };
  const INTEREST = { energy: ["에너지", "Energy", "Năng lượng"], circular: ["자원순환", "Circular economy", "Tuần hoàn tài nguyên"], env: ["환경", "Environment", "Môi trường"], undecided: ["아직 모름", "Not sure yet", "Chưa xác định"] };
  const contactBox = () => `<div class="box"><p class="help">${T("문의", "Questions?", "Thắc mắc?")} · <a href="#/board">${T("게시판", "Q&A board", "Hỏi đáp")}</a></p></div>`;

  const FLOW = [
    ["apply", "#/apply", ["참가 신청", "Apply", "Đăng ký"], ["이메일·이름·학교", "Email, name, school", "Email, họ tên, trường"]],
    ["login", "#/login", ["승인 후 로그인", "Log in once approved", "Đăng nhập khi được duyệt"], ["이메일 인증코드", "Code sent by email", "Mã gửi qua email"]],
    ["my", "#/my", ["팀 만들고 제출", "Team up & submit", "Lập đội & nộp bài"], ["팀 · 결과물", "Team · uploads", "Đội · nộp bài"]]
  ];
  const flowHTML = cur => `<ol class="flow" aria-label="${T("진행 단계", "Steps", "Các bước")}">${FLOW.map(([id, href, ttl, sub], i) =>
    `<li class="${id === cur ? "on" : ""}"><a href="${href}"><span class="n">${i + 1}</span><span class="t"><b>${T(...ttl)}</b><small>${T(...sub)}</small></span></a></li>`).join("")}</ol>`;
  const heroHTML = (who, title, lead) => `<div class="page-head card">${who ? `<span class="tag">${who}</span>` : ""}<h1>${title}</h1><p>${lead}</p></div>`;

  /* ---------- 참가 신청 (마감) ---------- */
  function viewClosed() {
    app().innerHTML = heroHTML(T("참가 신청", "Apply", "Đăng ký"), T("참가 신청이 마감됐어요", "Applications are closed", "Đã hết hạn đăng ký"),
      T("8팀이 확정됐어요. 참가팀 목록에서 볼 수 있어요.", "Eight teams have been confirmed. You can see them on the Teams page.", "Đã xác nhận 8 đội. Bạn có thể xem ở trang Các đội.")) +
      `<div class="actions" style="margin-top:16px"><a class="btn btn-pri" href="#/teams">${T("참가팀 보기", "See the teams", "Xem các đội")}</a></div>`;
  }

  /* ---------- 참가팀 ---------- */
  const UNI = { JNU: "Jeju National University", VKU: "Vietnam-Korea University of Information and Communication Technology", KMUTNB: "King Mongkut's University of Technology North Bangkok" };
  /* 팀명은 트래킹 시트에서 옮겨 온 assets/tracking.js 에서 읽음 */
  const teamNameOf = no => ((window.TRACKING && window.TRACKING.teams) || []).filter(t => t.no === no).map(t => t.name)[0] || "";
  function viewTeams() {
    const total = C.TEAMS.reduce((a, x) => a + x.members.length, 0);
    app().innerHTML = heroHTML("", T("참가팀", "Teams", "Các đội"),
      T(`${C.TEAMS.length}팀, 학생 ${total}명이 참가해요. 주제나 팀원이 바뀌면 트래킹 시트를 꼭 업데이트해 주세요.`, `${C.TEAMS.length} teams, ${total} students. If your topic or team members change, please update the tracking sheet.`, `${C.TEAMS.length} đội, ${total} sinh viên. Nếu thay đổi chủ đề hoặc thành viên, vui lòng cập nhật bảng theo dõi.`)) +
      `<div class="callout" style="margin-top:16px"><span>${T("<b>Team 메뉴 안의 내용을 수정하고 싶으면</b> 트래킹 시트(WhatsApp 공지사항)를 수정해야 됩니다.",
        "<b>To change anything on this Teams page,</b> please edit the tracking sheet (see the WhatsApp announcement).",
        "<b>Muốn chỉnh sửa nội dung trong trang Các đội,</b> vui lòng cập nhật bảng theo dõi (xem thông báo trên WhatsApp).")}</span></div>
      <ol class="team-list">${C.TEAMS.map(x => { const nm = teamNameOf(x.no); return `<li class="panel"><p class="t-head"><span class="t-no">${T("팀", "Team", "Đội")} ${x.no}</span>${nm ? `<span class="t-name">${esc(nm)}</span>` : ""}</p>
        <h2 lang="en">${esc(x.topic)}</h2>${x.alt ? `<p class="t-alt" lang="en">${T("또는", "or", "hoặc")} ${esc(x.alt)}</p>` : ""}
        <ul class="t-mem" lang="en">${x.members.map(([n, u, sc]) => `<li><span>${esc(n)}</span><small>${esc(u)}${sc ? `, <abbr title="${esc(UNI[sc] || sc)}">${esc(sc)}</abbr>` : ""}</small></li>`).join("")}</ul></li>`; }).join("")}</ol>`;
  }

  /* ---------- 팀빌딩 ---------- */
  function viewOnline() {
    const now = new Date(); let curSet = false;
    const rows = C.ONLINE_ROUNDS.map(r => {
      const end = new Date(r.due + (r.final ? "T23:59:59+07:00" : "T23:59:59+09:00")); /* 최종 제출만 베트남 시간 */
      const k = end < now ? "done" : (!curSet ? (curSet = true, "cur") : "next");
      const lbl = k === "done" ? T("마감", "Closed", "Đã đóng") : k === "cur" ? T("진행중", "Now", "Đang diễn ra") : T("예정", "Upcoming", "Sắp tới");
      const d = r.due.slice(5).replace("-", "."), dv = r.due.slice(8) + "/" + r.due.slice(5, 7);
      return `<li class="round" data-k="${k}"><div><span class="r-n">#${r.n}</span><span class="st" data-k="${k}">${lbl}</span></div>
        <div class="r-body"><b>${r.final ? T(`최종 결과보고서(발표자료) 제출`, `Final report (presentation) submission`, `Nộp báo cáo cuối (bài thuyết trình)`) : T(`팀빌딩 #${r.n} 결과보고서`, `Team building #${r.n} report`, `Báo cáo hoạt động nhóm #${r.n}`)}</b>
        <small>${r.final ? T(`마감 ${d} 23:59 (베트남 시간)`, `Due ${d}, 23:59 (Vietnam time)`, `Hạn 23:59 ngày ${dv} (giờ Việt Nam)`) : T(`마감 ${d} 23:59 (한국 시간)`, `Due ${d}, 23:59 (Korea time)`, `Hạn 23:59 ngày ${dv} (giờ Hàn Quốc)`)}</small></div>
        <a class="btn ${k === "cur" ? "btn-pri" : "btn-line"} btn-sm" href="${r.href || C.ONLINE_FORM}"${r.href ? "" : ' target="_blank" rel="noopener"'}>${T("제출하기", "Submit", "Nộp")}</a></li>`;
    }).join("");
    app().innerHTML = heroHTML("", T("팀 리그", "Team League", "Giải đấu nhóm"),
      T("팀별로 온라인에서 세 번 모이고 회차마다 결과보고서를 구글폼으로 낸 뒤, 마지막으로 최종 결과보고서(발표자료)를 제출해요.", "Each team meets online three times and submits a report through Google Forms after each round, then submits the final report (presentation).", "Mỗi đội họp trực tuyến 3 lần, nộp báo cáo qua Google Form sau mỗi lần, rồi nộp báo cáo cuối (bài thuyết trình).")) +
      `<div class="panel"><ol class="rounds">${rows}</ol></div>
      ${onsiteSchedule()}
      <div class="panel"><h2>${T("평가에 반영돼요", "This counts toward judging", "Được tính vào điểm")}</h2>
        <ul class="rules" style="margin-top:10px">
          <li>${T("팀빌딩 참여도 10점: 3회 출석률(팀원 평균)", "Team-building participation, 10 pts: attendance at the 3 sessions (team average)", "Mức tham gia hoạt động nhóm, 10 điểm: tỷ lệ tham dự 3 buổi (trung bình đội)")}</li>
          <li>${T("사전 과제 결과물 15점: 문제 정의, 자료 조사, 아이디어 초안", "Pre-assignment deliverable, 15 pts: problem definition, research and initial idea", "Bài tập trước sự kiện, 15 điểm: xác định vấn đề, nghiên cứu và ý tưởng ban đầu")}</li>
          <li>${T("기한 준수 및 온라인 소통 5점", "Deadline compliance & online communication, 5 pts", "Đúng hạn & trao đổi trực tuyến, 5 điểm")}</li>
        </ul>
        <p class="help" style="margin-top:10px">${T("과제는 문제 정의 → 조사 내용 → 아이디어 → 역할 분담 순서로 작성해요.", "Write the assignment in this order: problem definition → research → idea → role sharing.", "Viết bài theo thứ tự: xác định vấn đề → nghiên cứu → ý tưởng → phân vai.")}</p></div>
      <div class="panel sb" id="scoreboard"><h2>${T("점수 현황판", "Scoreboard", "Bảng điểm")}</h2>${sbHTML()}</div>`;
    loadScores();
  }

  /* 현지 일정 (12.27~12.29, 해커톤 시작부터 시상까지. 조식·버스 이동은 뺌) */
  function onsiteSchedule() {
    const cw = T("VKU 코워킹 스페이스", "VKU co-working space", "Không gian làm việc chung VKU"), seminar = T("VKU 세미나실", "VKU seminar room", "Phòng hội thảo VKU"),
      lunch = ["12:00~13:30", T("중식 (도시락)", "Lunch (lunch box)", "Ăn trưa (cơm hộp)"), T("제공", "Provided", "Được cung cấp"), cw];
    const days = [
      [T("12월 27일(일) 해커톤 1일차", "Sunday, 27 December: Hackathon day 1", "Chủ Nhật, 27/12: Hackathon ngày 1"), [
        ["10:00~12:00", T("글로벌 CoLab 프로젝트 해커톤 (1차)", "Global CoLab project hackathon (round 1)", "Hackathon dự án Global CoLab (vòng 1)"), "", cw],
        lunch,
        ["13:30~15:00", T("프로젝트 집중 스프린트", "Project intensive sprint", "Chạy nước rút tập trung dự án"), "", cw],
        ["15:00~16:30", T("중간 피드백, 자유 네트워킹", "Interim feedback and free networking", "Góp ý giữa kỳ và giao lưu tự do"), "", cw]]],
      [T("12월 28일(월) 해커톤 2일차", "Monday, 28 December: Hackathon day 2", "Thứ Hai, 28/12: Hackathon ngày 2"), [
        ["10:00~12:00", T("글로벌 CoLab 프로젝트 해커톤 (2차)", "Global CoLab project hackathon (round 2)", "Hackathon dự án Global CoLab (vòng 2)"), "", cw],
        lunch,
        ["13:30~15:00", T("최종 발표자료 준비, 리허설", "Final presentation preparation and rehearsal", "Chuẩn bị bài thuyết trình cuối và tổng duyệt"), "", cw],
        ["15:00~16:30", T("팀별 최종 점검 회의", "Final check meeting by team", "Họp rà soát cuối theo đội"), "", cw],
        ["23:59", T("최종 발표자료 제출 마감", "Final presentation due", "Hạn nộp bài thuyết trình cuối"), T("베트남 시간 (한국 시간 12.29 01:59)", "Vietnam time (01:59 on 12.29 in Korea)", "Giờ Việt Nam (01:59 ngày 29/12 giờ Hàn Quốc)"), `<a href="${C.ONLINE_FORM}" target="_blank" rel="noopener">${T("구글폼으로 제출", "Submit through Google Forms", "Nộp qua Google Form")}</a>`]]],
      [T("12월 29일(화) 최종 발표·시상", "Tuesday, 29 December: Final presentations and awards", "Thứ Ba, 29/12: Thuyết trình cuối và trao giải"), [
        ["09:30~11:30", T("팀별 프로젝트 발표 (8팀)", "Team project presentations (8 teams)", "Các đội thuyết trình dự án (8 đội)"), T("팀당 발표 10분, 질의응답 5분", "10 min presentation + 5 min Q&A per team", "Mỗi đội 10 phút thuyết trình, 5 phút hỏi đáp"), seminar],
        ["11:30~12:00", T("MOU, 현판식, 평가집계", "MOU signing, plaque unveiling and score tallying", "Ký kết MOU, lễ gắn biển và tổng hợp điểm"), "", "VKU"],
        ["12:00~14:00", T("환송 오찬", "Farewell lunch", "Tiệc trưa chia tay"), T("제공", "Provided", "Được cung cấp"), T("현지식당", "Local restaurant", "Nhà hàng địa phương")],
        ["14:00~15:00", T("시상", "Awards", "Trao giải"), "", seminar]]]];
    return `<div class="panel" id="onsiteSchedule"><h2>${T("현지 일정 (12.27~12.29)", "On-site schedule (27–29 December)", "Lịch trình tại Đà Nẵng (27–29/12)")}</h2>
      <p class="desc">${T("모든 시간은 현지시간이에요. 세부 시간은 바뀔 수 있으며, 바뀌면 다시 안내할게요.", "All times are local time. Times may change; we will let you know if they do.", "Tất cả thời gian là giờ địa phương. Thời gian có thể thay đổi và sẽ được thông báo lại.")}</p>
      ${days.map(([title, rows]) => `<h3 style="margin:24px 0 6px">${title}</h3>
      <table class="trip-tbl"><thead><tr><th scope="col">${T("시간", "Time", "Thời gian")}</th><th scope="col">${T("일정", "Activity", "Hoạt động")}</th><th scope="col">${T("장소", "Place", "Địa điểm")}</th></tr></thead>
        <tbody>${rows.map(([t, a, note, place]) => `<tr><th scope="row">${t.replace("~", "–")}</th><td><b>${a}</b>${note ? `<small>${note}</small>` : ""}</td><td>${place}</td></tr>`).join("")}</tbody></table>`).join("")}</div>`;
  }

  /* ---------- 팀빌딩 점수현황판 (진행 트래커 + 순위 레이스) ----------
     값: 구글시트 "점수" 탭을 웹에 게시한 CSV (config.js SCORE_CSV). 못 읽으면 tracking.js 제출 현황만 보여 줌 */
  let SCORES = null, SC_LOADING = false;
  const csvRows = txt => { const out = []; let row = [], cell = "", q = false;
    for (let i = 0; i < txt.length; i++) { const c = txt[i];
      if (q) { if (c === '"') { if (txt[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
      else if (c === '"') q = true; else if (c === ",") { row.push(cell); cell = ""; }
      else if (c === "\n" || c === "\r") { if (c === "\r" && txt[i + 1] === "\n") i++; row.push(cell); out.push(row); row = []; cell = ""; }
      else cell += c; }
    if (cell || row.length) { row.push(cell); out.push(row); } return out; };
  const num = v => { const n = parseFloat(String(v || "").replace(",", ".")); return isNaN(n) ? null : n; };
  function parseScores(txt) {
    return csvRows(txt).slice(1).filter(r => num(r[0]) !== null).map(r => {
      const parts = [num(r[7]), num(r[8]), num(r[9])];
      return { no: num(r[0]), name: (r[1] || "").trim(), reports: [r[2], r[3], r[4], r[5]].map(x => (x || "").trim()),
        scored: parts.some(x => x !== null), total: parts.reduce((a, x) => a + (x || 0), 0), prev: num(r[12]) };
    });
  }
  function loadScores() {
    if (SCORES || SC_LOADING || !C.SCORE_CSV) return;
    SC_LOADING = true;
    fetch(C.SCORE_CSV, { cache: "no-store" }).then(r => r.ok ? r.text() : Promise.reject(r.status))
      .then(txt => { const s = parseScores(txt); if (s.length) SCORES = s; })
      .catch(() => {}).finally(() => { SC_LOADING = false; const el = $("scoreboard"); if (el && SCORES) el.innerHTML = `<h2>${T("점수 현황판", "Scoreboard", "Bảng điểm")}</h2>${sbHTML()}`; });
  }
  function sbHTML() {
    const tr = (window.TRACKING && window.TRACKING.teams) || [];
    const teams = SCORES || tr.map(t => ({ no: t.no, name: t.name, reports: (t.reports || []).concat(["Upcoming"]).slice(0, 4), scored: false, total: 0, prev: null }));
    const ico = v => { const k = /^sub/i.test(v) ? "ok" : /^mis/i.test(v) ? "no" : "wait";
      const lb = k === "ok" ? T("제출", "Submitted", "Đã nộp") : k === "no" ? T("미제출", "Missed", "Chưa nộp") : T("예정", "Upcoming", "Sắp tới");
      return `<span class="sb-i" data-k="${k}" title="${lb}" aria-label="${lb}">${k === "ok" ? "✓" : k === "no" ? "✕" : "○"}</span>`; };
    const cnt = t => t.reports.filter(v => /^sub/i.test(v)).length;
    const tracker = `<h3 class="sb-h">${T("진행 트래커", "Progress tracker", "Tiến độ")}</h3>
      <div class="tbl-wrap"><table class="sb-tbl"><thead><tr><th scope="col">${T("팀", "Team", "Đội")}</th>${[1, 2, 3, 4].map(n => `<th scope="col">#${n}</th>`).join("")}<th scope="col">${T("제출", "Done", "Đã nộp")}</th></tr></thead>
      <tbody>${teams.map(t => `<tr><th scope="row"><span class="sb-no">${t.no}</span><span lang="en">${esc(t.name)}</span></th>${t.reports.map(v => `<td>${ico(v)}</td>`).join("")}<td class="sb-c">${cnt(t)}/4</td></tr>`).join("")}</tbody></table></div>
      <p class="sb-leg">${ico("Submitted")} ${T("제출", "Submitted", "Đã nộp")} ${ico("Missed")} ${T("미제출", "Missed", "Chưa nộp")} ${ico("Upcoming")} ${T("예정", "Upcoming", "Sắp tới")}</p>`;
    const anyScore = teams.some(t => t.scored);
    let race;
    if (!anyScore) race = `<p class="sb-empty">${T("점수는 아직 집계 전이에요. 심사가 시작되면 여기에 순위가 나와요.", "Scores haven't been counted yet. Rankings will appear here once judging starts.", "Điểm chưa được tổng hợp. Thứ hạng sẽ hiện ở đây khi bắt đầu chấm.")}</p>`;
    else {
      const sorted = teams.slice().sort((a, b) => b.total - a.total || a.no - b.no);
      let rank = 0, last = null;
      race = `<ol class="sb-race">${sorted.map((t, i) => { if (t.total !== last) { rank = i + 1; last = t.total; }
        const d = t.prev ? t.prev - rank : null;
        const mv = d === null ? "" : d > 0 ? `<span class="sb-mv up" title="${T("지난주보다 올라감", "Up since last week", "Tăng so với tuần trước")}">▲${d}</span>` : d < 0 ? `<span class="sb-mv down" title="${T("지난주보다 내려감", "Down since last week", "Giảm so với tuần trước")}">▼${-d}</span>` : `<span class="sb-mv">–</span>`;
        return `<li${rank === 1 ? ' class="sb-top"' : ""}><span class="sb-rk">${rank}</span><span class="sb-nm"><span lang="en">${esc(t.name)}</span><small>${T("팀", "Team", "Đội")} ${t.no}</small></span>
          <span class="sb-bar"><i style="width:${Math.max(0, Math.min(100, t.total / 30 * 100))}%"></i></span><b class="sb-pt">${+t.total.toFixed(1)}<small>/30</small></b>${mv}</li>`; }).join("")}</ol>`;
    }
    return `<p class="help" style="margin-top:4px">${T("사전 온라인 활동 30점 기준이에요. 운영팀이 점수를 입력하면 자동으로 바뀌어요.", "Based on the 30 points for pre-event online activities. It updates automatically when the organisers enter scores.", "Dựa trên 30 điểm hoạt động trực tuyến trước sự kiện. Tự động cập nhật khi ban tổ chức nhập điểm.")}</p>
      <div class="sb-grid"><div>${tracker}</div><div><h3 class="sb-h">${T("순위 레이스", "Ranking race", "Cuộc đua xếp hạng")}</h3>${race}</div></div>`;
  }

  /* ---------- 새 메뉴 (메뉴만 먼저 열고, 내용은 추후 안내) ---------- */
  const SOON = { scoring: ["심사 결과 입력", "Scoring", "Nhập điểm"], excursion: ["문화 탐방", "Cultural Trip", "Khám phá văn hóa"], booklet: ["활동 기록", "Archive", "Lưu trữ"] };
  /* 심사위원은 이미 있는 심사 점수 입력 화면(내 페이지)으로 보냄 */
  function viewScoring() {
    let rl = ""; try { rl = Session.get() ? localStorage.getItem("colab-role") || "" : ""; } catch (e) {}
    if (rl === "judge") { location.replace("#/my"); return; }
    viewSoon("scoring");
  }
  /* 시상 내역: 데이터는 config.js 의 AWARDS */
  const MOUNTAINS = `<svg viewBox="0 0 960 340" preserveAspectRatio="none" aria-hidden="true">
    <rect width="960" height="340" fill="#EAC9AC"/>
    <path fill="#B98A70" d="M0 130 C35 130 35 120 70 120 C110 120 110 150 150 150 C205 150 205 115 260 115 C305 115 305 160 350 160 C410 160 410 195 470 195 C515 195 515 175 560 175 C600 175 600 185 640 185 C670 185 670 155 700 155 C730 155 730 200 760 200 C820 200 820 115 880 115 C920 115 920 140 960 140 V340 H0Z"/>
    <path fill="#8F6450" d="M0 255 C75 255 75 205 150 205 C225 205 225 245 300 245 C365 245 365 240 430 240 C475 240 475 260 520 260 C610 260 610 210 700 210 C775 210 775 225 850 225 C905 225 905 270 960 270 V340 H0Z"/>
    <path fill="#64413A" d="M30 340 C110 340 110 265 190 265 C260 265 260 340 330 340Z M400 340 C480 340 480 285 560 285 C640 285 640 340 720 340Z M740 340 C800 340 800 275 860 275 C910 275 910 330 960 330 V340Z"/>
    <path fill="#3E2A25" d="M450 340 C495 340 495 318 540 318 C580 318 580 340 620 340Z"/>
  </svg>`;
  /* 설문조사 (시상금 수령 필수): 주소는 config.js 의 SURVEY_FORMS */
  function awSurvey() {
    const F = C.SURVEY_FORMS || {}, link = (k, label, hl) => F[k] ? `<a class="btn btn-pri" href="${esc(F[k])}" target="_blank" rel="noopener"${hl ? ` lang="${hl}"` : ""}>${label}</a>` : "";
    const btns = T(link("ko", "설문조사 참여하기"),
      link("ko", "한국어 (Korean)", "ko") + link("vi", "Tiếng Việt (Vietnamese)", "vi") + link("th", "ภาษาไทย (Thai)", "th"),
      link("vi", "Tham gia khảo sát"));
    if (!btns) return "";
    return `<section class="aw-survey" aria-labelledby="awSurveyH"><h2 class="aw-name" id="awSurveyH">${T("설문조사 (필수)", "Survey (required)", "Khảo sát (bắt buộc)")}</h2>
      <p><b>${T("시상금을 수령하려면 팀원 전원이 설문조사에 참여해야 합니다.", "To receive the prize money, every team member must complete the survey.", "Để nhận tiền thưởng, tất cả thành viên trong đội phải tham gia khảo sát.")}</b><br>
        ${T("한 명이라도 설문을 완료하지 않으면 시상금을 수령할 수 없습니다.", "If even one member does not complete it, the team cannot receive the prize money.", "Nếu có dù chỉ một thành viên chưa hoàn thành khảo sát, đội sẽ không thể nhận tiền thưởng.")}</p>
      ${lang() === "en" ? `<p class="aw-survey-pick">Take the survey in your language:</p>` : ""}
      <div class="actions">${btns}</div></section>`;
  }
  function viewAwards() {
    const L = lang(), cell = a => {
      const name = a[L] || a.en, sub = L === "en" ? a.ko : a.en, by = (a.by && (a.by[L] || a.by.en)) || "";
      return `<div class="aw-cell${a.top ? " top" : ""}"><h3 class="aw-name">${esc(name)}</h3><p class="aw-sub">${esc(sub)}</p>
        <p class="aw-team">${a.team ? esc(a.team) : "Team ○○"}</p>${by || !a.team ? `<p class="aw-by">${by ? esc(by) : T("수여기관 미정", "Presenter to be announced", "Đơn vị trao giải: sẽ thông báo")}</p>` : ""}</div>`;
    };
    const row = n => `<div class="aw-row aw-row${n}">${(C.AWARDS || []).filter(a => a.row === n).map(cell).join("")}</div>`;
    app().innerHTML = `<section class="aw-page">
      <h1 class="aw-title">${T("시상, 그리고 다음 여정", "Awards &amp; Next Journey", "Giải thưởng &amp; Hành trình tiếp theo")}</h1>
      <p class="aw-lead">${T("Awards &amp; Next Journey", "시상, 그리고 다음 여정", "Awards &amp; Next Journey")}</p>
      <figure class="aw-hero">${MOUNTAINS}<figcaption>${T("시상식", "Award ceremony", "Lễ trao giải")} | ${T("Award ceremony", "시상식", "Award ceremony")}</figcaption></figure>
      ${row(1)}${row(2)}${awSurvey()}</section>`;
  }

  /* 문화 탐방 당일 일정 (12.26, 숙소 출발부터) */
  const TRIP_MAP = "https://maps.app.goo.gl/7ziiYuN5LGXUaV278";
  function tripSchedule() {
    const bus = T("전용버스", "Chartered bus", "Xe buýt riêng"), hotel = T("숙소", "Hotel", "Khách sạn"), hoian = T("호이안", "Hoi An", "Hội An"),
      village = T("Thanh Chiem Village", "Thanh Chiem Village", "Làng Thanh Chiêm"), old = T("호이안 올드타운", "Hoi An Old Town", "Phố cổ Hội An");
    const rows = [
      ["11:30~12:30", `${hotel} → ${village}`, bus, `${hotel} → ${hoian}`],
      ["12:30~13:30", T("미꽝 면피 만들기 체험", "Mi Quang noodle-making experience", "Trải nghiệm làm mì Quảng"), T("재료 알아보기", "Getting to know the ingredients", "Tìm hiểu nguyên liệu"), village],
      ["13:30~14:30", T("중식 (현지식)", "Lunch (local food)", "Ăn trưa (món địa phương)"), "", village],
      ["14:30~16:30", T("마을 관광, 팀 아이스브레이킹", "Village tour and team icebreaking", "Tham quan làng, hoạt động làm quen theo đội"), T("호이안 문화체험", "Hoi An cultural experience", "Trải nghiệm văn hóa Hội An"), village],
      ["16:30~16:50", `${village} → ${old}`, "", hoian],
      ["16:50~19:50", T("자유시간, 자율 석식", "Free time, dinner on your own", "Thời gian tự do, tự túc ăn tối"), "", old],
      ["19:50~20:00", T("집결 후 전용버스 주차장으로 이동", "Meet up, then go to the bus parking area", "Tập trung, sau đó di chuyển đến bãi đỗ xe buýt"), T("버기카", "Buggy", "Xe điện"), T("아래 집결 장소", "Meeting point below", "Điểm tập trung bên dưới")],
      ["20:00~21:00", `${hoian} → ${hotel}`, bus, `${hoian} → ${hotel}`]];
    return `<div class="panel" id="tripSchedule" style="margin-top:16px"><h2>${T("12월 26일(토) 일정", "Schedule for Saturday, 26 December", "Lịch trình Thứ Bảy, 26/12")}</h2>
      <p class="desc"><b>${T("11:30, 숙소(Cosmos Hotel Danang)에서 전용버스로 출발해요.", "We leave the hotel (Cosmos Hotel Danang) by chartered bus at 11:30.", "11:30 khởi hành từ khách sạn (Cosmos Hotel Danang) bằng xe buýt riêng.")}</b> ${T("모든 시간은 현지시간이에요.", "All times are local time.", "Tất cả thời gian là giờ địa phương.")}</p>
      <table class="trip-tbl"><thead><tr><th scope="col">${T("시간", "Time", "Thời gian")}</th><th scope="col">${T("일정", "Activity", "Hoạt động")}</th><th scope="col">${T("장소", "Place", "Địa điểm")}</th></tr></thead>
        <tbody>${rows.map(([t, a, note, place]) => `<tr><th scope="row">${t.replace("~", "–")}</th><td><b>${a}</b>${note ? `<small>${note}</small>` : ""}</td><td>${place}</td></tr>`).join("")}</tbody></table>
      <div class="callout" style="margin-top:16px"><span><b>${T("19:50 집결 장소 (호이안)", "19:50 meeting point (Hoi An)", "Điểm tập trung lúc 19:50 (Hội An)")}</b><br><span class="muted">${T("돌아가는 버스를 타려면 시간에 맞춰 모여 주세요.", "Please be on time for the bus back to the hotel.", "Vui lòng đến đúng giờ để lên xe về khách sạn.")}</span></span>
        <a class="btn btn-line" href="${TRIP_MAP}" target="_blank" rel="noopener">${T("지도 보기", "Open map", "Xem bản đồ")}</a></div>
      <ul class="rules" style="margin-top:14px">
        <li>${T("중식: 현지식 (제공)", "Lunch: local food (provided)", "Bữa trưa: món địa phương (được cung cấp)")}</li>
        <li>${T("석식: 호이안에서 자율 석식 (개인 부담)", "Dinner: on your own in Hoi An (at your own expense)", "Bữa tối: tự túc tại Hội An (tự chi trả)")}</li>
      </ul></div>`;
  }
  /* 호이안 체험 안내 + 신청 (구글폼) */
  function viewExcursion() {
    const form = C.EXCURSION_FORM, closed = Date.now() > new Date("2026-12-21T23:59:59+09:00").getTime();
    const btn = closed ? `<button class="btn" type="button" disabled>${T("신청 마감", "Applications closed", "Đã hết hạn đăng ký")}</button>`
      : form ? `<a class="btn btn-pri" href="${esc(form)}" target="_blank" rel="noopener">${T("신청하기", "Apply", "Đăng ký")}</a>`
      : `<button class="btn" type="button" disabled>${T("신청 링크 준비 중", "Sign-up link coming soon", "Sắp có link đăng ký")}</button>`;
    app().innerHTML = heroHTML("", T(...SOON.excursion),
      T("12월 26일, 팀원들과 함께 호이안을 둘러보며 서로 친해지는 아이스브레이킹 시간이에요.", "On 26 December, explore Hoi An together and get to know your teammates before the hackathon.", "Ngày 26/12, cùng đồng đội tham quan Hội An và làm quen với nhau trước hackathon.")) +
      `<div class="stats stats4">${[[T("날짜", "Date", "Ngày"), T("12.26 (토)", "Sat, 26 Dec", "Thứ Bảy, 26/12")], [T("장소", "Place", "Địa điểm"), T("호이안", "Hoi An", "Hội An")],
        [T("참가비", "Fee", "Phí tham gia"), T("무료", "Free", "Miễn phí"), T("제주대학교에서 전액 지원", "Fully covered by Jeju National University", "Đại học Quốc gia Jeju tài trợ toàn bộ")], [T("신청 마감", "Sign up by", "Hạn đăng ký"), T("12.21", "21 Dec", "21/12")]]
        .map(([k, v, sub]) => `<div class="card"><small>${k}</small><b>${v}</b>${sub ? `<small style="margin-top:4px">${sub}</small>` : ""}</div>`).join("")}</div>
      <div class="callout" style="margin-top:16px"><span><b>${T("제주대학교 학생은 모두 신청이 완료됐어요.", "All Jeju National University students are already signed up.", "Tất cả sinh viên Đại học Quốc gia Jeju đã được đăng ký.")}</b> <span class="muted">${T("따로 신청하지 않아도 돼요.", "No need to apply again.", "Không cần đăng ký lại.")}</span></span></div>
      ${tripSchedule()}
      <div class="panel" style="margin-top:16px"><h2>${T("신청 안내", "How to sign up", "Cách đăng ký")}</h2>
        <ul class="rules" style="margin-top:10px">
          <li>${T("제주대학교 외 참가자는 12월 21일(월)까지 아래 신청서를 내 주세요.", "Other participants, please fill in the form below by Monday, 21 December.", "Các bạn khác vui lòng điền đơn bên dưới trước thứ Hai, 21/12.")}</li>
          <li>${T("참가비는 무료예요. 제주대학교에서 전액 지원해요.", "Free: the fee is fully covered by Jeju National University.", "Miễn phí: Đại học Quốc gia Jeju tài trợ toàn bộ chi phí.")}</li>
          <li>${T("모이는 시간과 장소 등 자세한 일정은 위 일정을 확인해 주세요.", "Please check the schedule above for the meeting time, place and other details.", "Vui lòng xem lịch trình ở trên để biết giờ hẹn, địa điểm và các chi tiết khác.")}</li>
        </ul>
        <div class="actions" style="margin-top:18px">${btn}</div></div>`;
  }
  /* 성과집: 팀별 원고·사진 제출 안내 (한·영·베) */
  const bkTable = (head, rows) => `<div class="tbl-wrap"><table class="crit bk-tbl"><thead><tr>${head.map(h => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => i === 0 ? `<th scope="row">${c}</th>` : `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  function bkReview() {
    if (!C.BOOKLET_VIEWER && !C.BOOKLET_FORM) return "";
    const closed = C.BOOKLET_FORM_DUE && Date.now() > new Date(C.BOOKLET_FORM_DUE).getTime();
    const btns = [
      C.BOOKLET_VIEWER ? `<a class="btn btn-line" href="${esc(C.BOOKLET_VIEWER)}" target="_blank" rel="noopener">${T("웹 성과집 보기", "View web booklet", "Xem kỷ yếu online")}</a>` : "",
      C.BOOKLET_FORM && !closed ? `<a class="btn btn-pri" href="${esc(C.BOOKLET_FORM)}" target="_blank" rel="noopener">${T("수정 요청하기", "Request a correction", "Gửi yêu cầu chỉnh sửa")}</a>` : ""].join("");
    return `<div class="panel" id="bkReview" style="margin-top:16px"><h2>${T("웹 성과집 미리보기 · 수정 요청", "Web booklet preview · Corrections", "Xem trước kỷ yếu · Yêu cầu chỉnh sửa")}</h2>
      <p class="desc">${closed
        ? T("수정 요청 접수가 마감됐어요(12.28). 성과집은 12.29(화)에 인쇄소로 넘어가요.", "Correction requests are closed (Dec 28). The booklet goes to the printer on Dec 29.", "Đã hết hạn gửi yêu cầu chỉnh sửa (28/12). Kỷ yếu được gửi đến nhà in vào 29/12.")
        : T("인쇄 전에 웹으로 먼저 공개한 성과집입니다. 고칠 곳이 있으면 쪽 번호와 함께 알려 주세요.<br>수정 요청은 <b>12.28(월)까지</b> 받으며, 웹 반영에는 최대 48시간이 걸립니다. 성과집은 <b>12.29(화)에 인쇄소로 넘어가므로</b>, 마감에 임박한 요청은 반영되지 못할 수 있습니다.",
            "This booklet is shared online before printing. If anything needs fixing, please let us know with the page number.<br>Revision requests are accepted <b>until Mon, Dec 28</b>, and changes may take up to 48 hours to appear online. The booklet goes to the printer <b>on Tue, Dec 29</b>, so requests made close to the deadline may not be reflected.",
            "Kỷ yếu được công bố trên web trước khi in. Nếu có chỗ cần sửa, vui lòng báo cho chúng tôi kèm số trang.<br>Yêu cầu chỉnh sửa được nhận <b>đến hết Thứ Hai, 28/12</b>, và có thể mất tối đa 48 giờ để cập nhật trên web. Kỷ yếu sẽ được gửi đến nhà in <b>vào Thứ Ba, 29/12</b>, nên các yêu cầu gửi sát hạn chót có thể không được phản ánh.")}</p>
      ${!closed && (C.BOOKLET_RESERVED || []).length ? `<div class="bk-reserved">${C.BOOKLET_RESERVED.map(n => `<span class="badge-st" data-k="pending">${T(`${n}쪽 · 확정됨 (다른 팀 배정 완료)`, `p.${n} · Reserved (already assigned to another team)`, `Trang ${n} · Đã được đặt (đã giao cho nhóm khác)`)}</span>`).join("")}</div>` : ""}
      <div class="actions" style="margin-top:12px">${btns}</div></div>`;
  }
  function viewBooklet() {
    const p = n => T(`${n}쪽`, `p.${n}`, `Trang ${n}`), pp = r => T(`${r}쪽`, `pp.${r}`, `Trang ${r}`);
    app().innerHTML = heroHTML("Global Project Co-Design Lab", T("성과집 원고·사진 제출 안내", "Booklet: Texts &amp; Photos Submission Guide", "Kỷ yếu: Hướng dẫn nộp bài viết &amp; ảnh"),
      T("올해 Co-Lab의 기록을 44쪽 성과집으로 엮어요. 팀마다 2쪽 펼침면(왼쪽: 프로젝트, 오른쪽: 팀원 소개)이 실려요. 아래 항목을 팀별로 준비해 제출해 주세요.",
        "This year's Co-Lab will be recorded in a 44-page booklet. Each team gets a two-page spread (left: project, right: team members). Please prepare the items below and submit them as a team.",
        "Hành trình Co-Lab năm nay sẽ được ghi lại trong cuốn kỷ yếu 44 trang. Mỗi đội có một trang đôi (trái: dự án, phải: giới thiệu thành viên). Vui lòng chuẩn bị các mục dưới đây và nộp theo đội.")) +
      `<div class="stats stats4">${[[T("팀별 지면", "Pages per team", "Số trang mỗi đội"), T("2쪽 펼침면", "2-page spread", "Trang đôi (2 trang)")], [T("사전 제출 권장", "Early submission", "Nên nộp sớm"), T("~ 12.24 (목)", "By Thu, Dec 24", "Trước Thứ Năm, 24/12")], [T("개인 꼭지 신청", "Personal features sign-up", "Đăng ký mục cá nhân"), T("12.25 (금)", "Fri, Dec 25", "Thứ Sáu, 25/12")], [T("최종 마감", "Final deadline", "Hạn chót"), T("12.28 (월)", "Mon, Dec 28", "Thứ Hai, 28/12")]]
        .map(([k, v]) => `<div class="card"><small>${k}</small><b>${v}</b></div>`).join("")}</div>
      ${bkReview()}
      <div class="callout" style="margin-top:16px"><span><b>${T("준비된 항목부터 미리 보내 주세요.", "Send what's ready first.", "Mục nào xong thì gửi trước nhé.")}</b> <span class="muted">${T("편집에 시간이 걸려요. 특히 글과 팀원 정보는 다낭 출발(12.25) 전에 보내 주시면 큰 도움이 돼요.", "Editing takes time. It helps a lot if you send the texts and member details before leaving for Da Nang (Dec 25).", "Việc biên tập cần thời gian. Sẽ rất hữu ích nếu các bạn gửi bài viết và thông tin thành viên trước ngày khởi hành đi Đà Nẵng (25/12).")}</span></span></div>
      <div class="panel" style="margin-top:16px"><h2>${T("1. 일정 요약", "1. Schedule", "1. Lịch trình")}</h2>
        ${bkTable([T("날짜", "Date", "Ngày"), T("할 일", "To do", "Việc cần làm")], [
          [T("지금 ~ 12.24 (목)", "Now – Thu, Dec 24", "Từ nay – Thứ Năm, 24/12"), T("<b>사전 제출 권장</b>: 템플릿 선택, 팀명, 프로젝트 제목, 문제·아이디어·결과 글, 사용 기술, 링크, 키워드, 팀원 정보·소감, 인물사진",
            "<b>Early submission recommended</b>: template choice, team name, project title, problem / idea / results texts, tech stack, link, keywords, member details and comments, portrait photos",
            "<b>Khuyến khích nộp sớm</b>: chọn mẫu trang, tên đội, tên dự án, nội dung vấn đề / ý tưởng / kết quả, công nghệ sử dụng, link, từ khóa, thông tin và cảm nghĩ của thành viên, ảnh chân dung")],
          [T("12.25 (금)", "Fri, Dec 25", "Thứ Sáu, 25/12"), T("개인 꼭지 신청 마감 · 다낭 출발", "Personal features sign-up closes · Departure for Da Nang", "Hạn đăng ký mục cá nhân · Khởi hành đi Đà Nẵng")],
          [T("12.27 (일)", "Sun, Dec 27", "Chủ Nhật, 27/12"), T("개인 꼭지 촬영 · 글 제출 마감", "Personal features: photo shoot · text deadline", "Mục cá nhân: chụp ảnh · hạn nộp bài viết")],
          [T("12.28 (월)", "Mon, Dec 28", "Thứ Hai, 28/12"), T("<b>최종 마감</b>: 단체사진, 최종 결과화면, 수정 원고", "<b>Final deadline</b>: group photo, final result screen, revised texts", "<b>Hạn chót</b>: ảnh nhóm, màn hình kết quả cuối cùng, bản thảo đã chỉnh sửa")]])}</div>

      <div class="panel"><h2>${T("2. 팀 페이지 템플릿 4종", "2. Four team page templates", "2. Bốn mẫu trang của đội")}</h2>
        <p class="desc">${T("왼쪽 쪽(프로젝트)은 아래 4가지 중 하나를 골라요. 오른쪽 쪽(팀원 소개)은 모든 팀이 같아요. 샘플은 Team 04 내용이에요.", "For the left page (project), choose one of the four templates below. The right page (team members) is the same for every team. The samples use Team 04's content.", "Với trang trái (dự án), hãy chọn một trong bốn mẫu dưới đây. Trang phải (thành viên) giống nhau cho mọi đội. Mẫu minh họa dùng nội dung của Team 04.")}</p>
        <figure class="bk-fig"><img src="assets/booklet-templates.jpg" alt="${T("성과집 팀 페이지 템플릿 4종: 기본형, A형, B형, C형", "Four team page templates: Basic, A, B, C", "Bốn mẫu trang của đội: Cơ bản, A, B, C")}" loading="lazy"><figcaption>${T("왼쪽부터 기본형 · A형 · B형 · C형", "From left: Basic · Type A · Type B · Type C", "Từ trái sang: Cơ bản · Mẫu A · Mẫu B · Mẫu C")}</figcaption></figure>
        ${bkTable([T("템플릿", "Template", "Mẫu"), T("특징", "Feature", "Đặc điểm"), T("사진이 들어가는 자리", "Where photos go", "Vị trí ảnh")], [
          [T("기본형", "Basic", "Cơ bản"), T("대표 결과화면을 위쪽에 크게", "Large main result screen at the top", "Màn hình kết quả chính lớn ở phía trên"), T("위 큰 칸: 결과화면 / 아래 작은 칸: 단체사진", "Large top box: result screen / small bottom box: group photo", "Ô lớn phía trên: màn hình kết quả / ô nhỏ phía dưới: ảnh nhóm")],
          [T("A형", "Type A", "Mẫu A"), T("단체사진이 쪽 위쪽 전체를 채움", "Group photo fills the whole top of the page", "Ảnh nhóm phủ toàn bộ phần trên của trang"), T("위 전체: 단체사진 / 아래 작은 칸: 결과화면", "Full top: group photo / small bottom box: result screen", "Toàn bộ phía trên: ảnh nhóm / ô nhỏ phía dưới: màn hình kết quả")],
          [T("B형", "Type B", "Mẫu B"), T("왼쪽 사이드바, 결과화면을 세로로 크게", "Left sidebar, tall result screen", "Thanh bên trái, màn hình kết quả dọc khổ lớn"), T("오른쪽 큰 칸: 결과화면 / 왼쪽 작은 칸: 단체사진", "Large right box: result screen / small left box: group photo", "Ô lớn bên phải: màn hình kết quả / ô nhỏ bên trái: ảnh nhóm")],
          [T("C형", "Type C", "Mẫu C"), T("팀 색 띠 위에 결과화면을 액자처럼", "Result screen framed on a team-colour band", "Màn hình kết quả đặt như khung tranh trên dải màu của đội"), T("액자: 결과화면 / 아래 왼쪽: 단체사진", "Frame: result screen / bottom left: group photo", "Khung: màn hình kết quả / dưới bên trái: ảnh nhóm")]])}
        <p class="help" style="margin-top:10px">${T("A형은 단체사진이 크게 들어가므로 선명한 가로 사진이 꼭 필요해요. 결과화면이 세로로 긴 경우(앱 화면 등)에는 B형이 잘 맞아요.", "Type A uses a large group photo, so a sharp landscape photo is a must. If your result screen is tall (e.g. a mobile app), Type B works well.", "Mẫu A dùng ảnh nhóm khổ lớn nên cần ảnh ngang thật nét. Nếu màn hình kết quả dạng dọc (ví dụ ứng dụng di động), Mẫu B sẽ phù hợp.")}</p></div>

      <div class="panel"><h2>${T("3. 팀 제출 항목", "3. What each team submits", "3. Các mục đội cần nộp")}</h2>
        <p class="desc">${T("분량은 실제 지면의 칸 크기에 맞춘 것이에요. 넘치면 편집 과정에서 줄일 수 있어요. 한국어와 영어를 함께 싣고, VKU·KMUTNB 학생은 영어로만 써도 돼요(한국어는 편집팀이 번역).", "Lengths match the actual box sizes on the page; longer texts may be shortened during editing. The booklet is printed in Korean and English. VKU and KMUTNB students may write in English only (the editors will translate into Korean).", "Độ dài được tính theo kích thước ô thực tế trên trang; nếu dài hơn, ban biên tập có thể rút gọn. Kỷ yếu in bằng tiếng Hàn và tiếng Anh. Sinh viên VKU và KMUTNB chỉ cần viết bằng tiếng Anh (ban biên tập sẽ dịch sang tiếng Hàn).")}</p>
        <h3 class="bk-h3">${T("왼쪽 쪽 · 프로젝트", "Left page · Project", "Trang trái · Dự án")}</h3>
        ${bkTable(["#", T("항목", "Item", "Mục"), T("분량 · 형식", "Length · Format", "Độ dài · Định dạng"), T("예시 (Team 04)", "Example (Team 04)", "Ví dụ (Team 04)")], [
          ["1", T("선택할 템플릿", "Template", "Mẫu trang"), T("기본형 / A / B / C 중 1개 (2순위도 적어 주세요)", "One of Basic / A / B / C (please add a 2nd choice too)", "Một trong Cơ bản / A / B / C (ghi thêm lựa chọn thứ 2)"), T("A형", "Type A", "Mẫu A")],
          ["2", T("팀명", "Team name", "Tên đội"), T("짧은 팀 이름 (선택)", "Short team name (optional)", "Tên đội ngắn (không bắt buộc)"), T("(팀명)", "(team name)", "(tên đội)")],
          ["3", T("프로젝트 제목", "Project title", "Tên dự án"), T("한글 30자 이내(2줄) / 영문 20단어 이내", "Korean: up to 30 characters (2 lines) / English: up to 20 words", "Tiếng Hàn: tối đa 30 ký tự (2 dòng) / Tiếng Anh: tối đa 20 từ"), T("재생에너지 출력제한을 줄이는 AI 잉여전력 예측·배분", "AI surplus power forecasting and allocation to reduce renewable curtailment", "Dự báo và phân bổ điện dư bằng AI để giảm cắt giảm năng lượng tái tạo")],
          ["4", T("01 문제 정의", "01 Problem", "01 Vấn đề"), T("2개 항목. 항목당 한글 30자 이내 / 영문 12단어 이내", "2 points. Each up to 30 Korean characters / 12 English words", "2 ý. Mỗi ý tối đa 30 ký tự tiếng Hàn / 12 từ tiếng Anh"), T("재생에너지 과잉 시 전력망이 받지 못해 발전 중단(출력제한)", "When renewables over-produce, the grid can't take it and generation is cut (curtailment)", "Khi năng lượng tái tạo dư thừa, lưới điện không tiếp nhận được nên phải ngừng phát (cắt giảm)")],
          ["5", T("02 해결 아이디어", "02 Idea", "02 Ý tưởng giải pháp"), T("2개 항목. 분량은 위와 같음", "2 points. Same length as above", "2 ý. Độ dài như trên"), T("전날 저녁 기상예보로 다음 날 잉여전력 AI 예측", "AI forecasts the next day's surplus from the previous evening's weather forecast", "AI dự báo điện dư ngày hôm sau từ dự báo thời tiết tối hôm trước")],
          ["6", T("03 결과물", "03 Results", "03 Kết quả"), T("2개 항목. 분량은 위와 같음", "2 points. Same length as above", "2 ý. Độ dài như trên"), T("흡수율 70%를 비용 대비 최적 목표로 제시", "Proposes 70% absorption as the most cost-effective target", "Đề xuất tỷ lệ hấp thụ 70% là mục tiêu tối ưu về chi phí")],
          ["7", T("사용 기술", "Tech stack", "Công nghệ sử dụng"), T("키워드 3~5개", "3–5 keywords", "3–5 từ khóa"), "Python · Gradient boosting · Reinforcement learning (PPO)"],
          ["8", T("결과물 링크", "Result link", "Link kết quả"), T("PDF 또는 GitHub 주소 1개 (QR코드로 자동 변환)", "One PDF or GitHub link (turned into a QR code)", "Một link PDF hoặc GitHub (sẽ được chuyển thành mã QR)"), "github.com/…"],
          ["9", T("대표 결과화면", "Main result screen", "Màn hình kết quả chính"), T("1장. 가로형, PNG/JPG 원본, 가로 2,000px 이상. 글자가 읽히도록 캡처", "1 image. Landscape, original PNG/JPG, at least 2,000px wide. Text must be readable", "1 ảnh. Khổ ngang, file PNG/JPG gốc, rộng từ 2.000px. Chữ phải đọc được"), T("대시보드·시뮬레이터 화면", "Dashboard / simulator screen", "Màn hình dashboard / trình mô phỏng")],
          ["10", T("팀 전체 사진", "Group photo", "Ảnh cả đội"), T("1장. 팀원 전원, 가로형, 원본 파일(가로 3,000px 이상 권장)", "1 photo. All members, landscape, original file (3,000px+ wide recommended)", "1 ảnh. Đủ thành viên, khổ ngang, file gốc (khuyến nghị rộng từ 3.000px)"), T("다낭 현장 단체사진", "Group photo on site in Da Nang", "Ảnh nhóm tại Đà Nẵng")]])}
        <h3 class="bk-h3">${T("오른쪽 쪽 · 팀원 소개", "Right page · Team members", "Trang phải · Giới thiệu thành viên")}</h3>
        ${bkTable(["#", T("항목", "Item", "Mục"), T("분량 · 형식", "Length · Format", "Độ dài · Định dạng"), T("예시 (Team 04)", "Example (Team 04)", "Ví dụ (Team 04)")], [
          ["11", T("오른쪽 쪽 키워드", "Right-page keywords", "Từ khóa trang phải"), T("팀과 프로젝트를 표현하는 키워드 3~5개. 편집팀이 이 키워드로 쪽 제목과 한 줄 소개를 지어요", "3–5 keywords that describe your team and project. The editors use them to write the page title and a one-line intro", "3–5 từ khóa thể hiện đội và dự án. Ban biên tập dùng chúng để đặt tiêu đề trang và câu giới thiệu ngắn"), T("바람, 제주, 다낭, 내일의 전기 → 「같은 바람을 맞은 사람들」", "wind, Jeju, Da Nang, tomorrow's power → \"People Who Shared the Same Wind\"", "gió, Jeju, Đà Nẵng, điện của ngày mai → \"Những người cùng đón một cơn gió\"")],
          ["12", T("이름 · 대학 · 전공", "Name · University · Major", "Họ tên · Trường · Ngành"), T("이름은 책에 실릴 영문 표기로", "Name as it should appear in English", "Họ tên viết bằng tiếng Anh như sẽ in trong sách"), "Kang Seungjun · JNU · Computer Engineering"],
          ["13", T("관심분야", "Interests", "Lĩnh vực quan tâm"), T("키워드 2~3개 (20자 이내)", "2–3 keywords (up to 20 characters)", "2–3 từ khóa (tối đa 20 ký tự)"), T("AI, 에너지, 데이터", "AI, Energy, Data", "AI, Năng lượng, Dữ liệu")],
          ["14", T("소감 한마디", "One-line comment", "Cảm nghĩ ngắn"), T("한글 40자 이내 + 영문 1문장(15단어 이내)", "1 English sentence (up to 15 words) + Korean up to 40 characters (Korean optional for VKU·KMUTNB)", "1 câu tiếng Anh (tối đa 15 từ) + tiếng Hàn tối đa 40 ký tự (sinh viên VKU·KMUTNB không bắt buộc tiếng Hàn)"), ""],
          ["15", T("인물사진 (원할 경우)", "Portrait photo (optional)", "Ảnh chân dung (nếu muốn)"), T("어깨 위 정면 사진, 밝은 배경, 가로·세로 1,000px 이상. 원형으로 잘려 들어가요", "Front-facing, shoulders up, bright background, at least 1,000 × 1,000px. It will be cropped into a circle", "Ảnh chính diện từ vai trở lên, nền sáng, tối thiểu 1.000 × 1.000px. Ảnh sẽ được cắt hình tròn"), ""]])}
        <p class="help" style="margin-top:10px">${T("한 쪽에 최대 6명까지 실려요. 인물사진을 보내지 않은 팀원은 사진 없이 이름과 소개만 실려요.", "Up to 6 members fit on one page. Members without a portrait photo appear with name and intro only.", "Mỗi trang tối đa 6 thành viên. Thành viên không gửi ảnh chân dung sẽ chỉ có tên và phần giới thiệu.")}</p></div>

      <div class="panel"><h2>${T("4. 개인 신청 꼭지 (대학별 모집)", "4. Personal features (by university)", "4. Mục cá nhân (theo trường)")}</h2>
        <p class="desc">${T("팀 페이지와 별도로, 아래 꼭지에 글과 사진을 실을 학생을 대학별로 받아요. 신청은 12.25(금)까지, 촬영·글 제출은 12.27(일)까지예요.", "Apart from the team pages, we are looking for students from each university to appear in the features below. Sign up by Fri, Dec 25; photos and texts by Sun, Dec 27.", "Ngoài trang của đội, chúng tôi tìm sinh viên từ mỗi trường để xuất hiện trong các mục dưới đây. Đăng ký trước Thứ Sáu, 25/12; chụp ảnh và nộp bài trước Chủ Nhật, 27/12.")}</p>
        ${bkTable([T("쪽", "Page", "Trang"), T("꼭지", "Feature", "Mục"), T("모집", "Who", "Số người"), T("쓰는 내용 · 분량", "What to write · Length", "Nội dung · Độ dài")], [
          [pp("8–9"), T("옴니버스: 요나스의 질문에 답하다", "Omnibus: Answering Jonas's Question", "Tuyển tập: Trả lời câu hỏi của Jonas"), T("제주대 1명, VKU 1명", "1 from JNU, 1 from VKU", "1 từ JNU, 1 từ VKU"), T("철학자 한스 요나스의 질문 \"오늘 우리가 만드는 기술은 미래 세대에게 어떤 책임을 지는가\"에 대한 나의 답. 한글 2~3문장(100자 내외) + 영문 2~3문장. 이름·소속", "Your answer to philosopher Hans Jonas's question: \"What responsibility does the technology we build today bear toward future generations?\" 2–3 sentences in English (+ Korean, about 100 characters). Name and affiliation", "Câu trả lời của bạn cho câu hỏi của triết gia Hans Jonas: \"Công nghệ chúng ta tạo ra hôm nay có trách nhiệm gì với các thế hệ tương lai?\" 2–3 câu tiếng Anh (+ tiếng Hàn khoảng 100 ký tự). Họ tên và đơn vị")],
          [p(15), T("온라인 Co-Lab: 온라인 협업 이야기", "Online Co-Lab: Stories of online collaboration", "Co-Lab trực tuyến: Câu chuyện hợp tác online"), T("대학별 1명 (JNU·VKU·KMUTNB)", "1 per university (JNU · VKU · KMUTNB)", "Mỗi trường 1 người (JNU · VKU · KMUTNB)"), T("온라인 협업에 대한 짧은 글. 한글 1~2문장(50자 이내) + 영문 1~2문장. 얼굴 사진(원형), 이름·학과", "A short text about working together online. 1–2 sentences in English (+ Korean, up to 50 characters). Face photo (circle), name and department", "Một đoạn ngắn về hợp tác online. 1–2 câu tiếng Anh (+ tiếng Hàn tối đa 50 ký tự). Ảnh khuôn mặt (hình tròn), họ tên và khoa")],
          [pp("38–40"), T("참가자의 목소리 (Voices from Jeju · Da Nang · Bangkok)", "Voices from Jeju · Da Nang · Bangkok", "Tiếng nói người tham gia (Voices from Jeju · Da Nang · Bangkok)"), T("대학별 1명 (1쪽씩)", "1 per university (1 page each)", "Mỗi trường 1 người (mỗi người 1 trang)"), T("인용할 한 문장 + 질문 2개에 대한 답(각 2~3문장). 현장에서 인물 사진 촬영", "One quotable sentence + answers to 2 questions (2–3 sentences each). Portrait taken on site", "Một câu trích dẫn + trả lời 2 câu hỏi (mỗi câu 2–3 câu). Chụp ảnh chân dung tại chỗ")]])}
        <h3 class="bk-h3">${T("작성 예시", "Examples", "Ví dụ")}</h3>
        <div class="bk-ex">${[[9, T("옴니버스: 요나스의 질문에 답하다", "Omnibus: Answering Jonas's Question", "Tuyển tập: Trả lời câu hỏi của Jonas")], [15, T("온라인 Co-Lab", "Online Co-Lab", "Co-Lab trực tuyến")], [38, T("참가자의 목소리 (Voices from Jeju)", "Voices from Jeju", "Tiếng nói người tham gia (Voices from Jeju)")]]
          .map(([n, c]) => `<figure><a href="assets/booklet/p-${n}.jpg" target="_blank" rel="noopener"><img src="assets/booklet/p-${n}.jpg" alt="${T(`성과집 ${n}쪽 예시`, `Booklet page ${n} example`, `Ví dụ trang ${n} kỷ yếu`)}" loading="lazy" width="1200" height="1690"></a><figcaption>${p(n)} · ${c}</figcaption></figure>`).join("")}</div>
        <p class="help" style="margin-top:10px">${T("※ 작성 예시 화면은 참고용이에요. 디자인과 사진의 저작권은 발행처에 있으므로 복제·수정할 수 없어요.", "※ The examples are for reference only. The design and photos are copyrighted by the publisher and may not be copied or modified.", "※ Các ví dụ chỉ để tham khảo. Bản quyền thiết kế và hình ảnh thuộc về đơn vị phát hành, không được sao chép hay chỉnh sửa.")}</p></div>

      <div class="panel" id="bkSubmit"><h2>${T("5. 제출 방법 (팀별)", "5. How to submit (per team)", "5. Cách nộp (theo đội)")}</h2>
        <ul class="rules" style="margin-top:10px">
          <li>${T("<b>WhatsApp 개인 메시지</b> 또는 <b>구글폼</b>으로 보내 주세요.", "Send by <b>WhatsApp direct message</b> or through the <b>Google Form</b>.", "Gửi qua <b>tin nhắn riêng WhatsApp</b> hoặc <b>Google Form</b>.")}</li>
          <li>${T("WhatsApp: 양동호 (Editor)", "WhatsApp: Yang Dongho (Editor)", "WhatsApp: Yang Dongho (Editor)")}${C.BOOKLET_WHATSAPP ? `, ${esc(C.BOOKLET_WHATSAPP)}` : ""}</li>
          <li>${T("팀 제출 자료는 팀의 한국(제주대) 팀원이 모아서 팀별로 보내 주세요.", "The Korean (JNU) member of each team collects the materials and sends them for the whole team.", "Thành viên Hàn Quốc (JNU) của mỗi đội sẽ thu thập tài liệu và gửi chung cho cả đội.")}</li>
          <li>${T("WhatsApp으로 보낼 때는 사진과 결과화면을 꼭 <b>'문서(Document)'로 첨부</b>해 주세요. 일반 사진으로 보내면 WhatsApp이 화질을 낮춰 인쇄에 쓸 수 없어요.", "On WhatsApp, always <b>attach photos and screenshots as a 'Document'</b>. Sent as normal photos, WhatsApp lowers the quality and they can't be printed.", "Khi gửi qua WhatsApp, ảnh và màn hình kết quả phải được <b>đính kèm dạng 'Tài liệu (Document)'</b>. Nếu gửi như ảnh thường, WhatsApp sẽ giảm chất lượng và không thể dùng để in.")}</li>
          <li>${T("파일 이름은 팀 번호로 시작해 주세요. 예: Team04_group.jpg, Team04_result.png, Team04_KangSeungjun.jpg", "Start file names with your team number, e.g. Team04_group.jpg, Team04_result.png, Team04_KangSeungjun.jpg", "Tên file bắt đầu bằng số đội, ví dụ: Team04_group.jpg, Team04_result.png, Team04_KangSeungjun.jpg")}</li>
        </ul>
        ${C.BOOKLET_WHATSAPP || C.BOOKLET_SUBMIT_FORM ? `<div class="actions" style="margin-top:16px">${C.BOOKLET_WHATSAPP ? `<a class="btn btn-pri" href="https://wa.me/${esc(String(C.BOOKLET_WHATSAPP).replace(/\D/g, ""))}" target="_blank" rel="noopener">${T("WhatsApp으로 보내기", "Send via WhatsApp", "Gửi qua WhatsApp")}</a>` : ""}${C.BOOKLET_SUBMIT_FORM ? `<a class="btn btn-line" href="${esc(C.BOOKLET_SUBMIT_FORM)}" target="_blank" rel="noopener">${T("구글폼으로 제출하기", "Submit via Google Form", "Nộp qua Google Form")}</a>` : ""}</div>` : ""}</div>
      <div class="panel bk-view"><div class="bk-view-head"><div><h2>${T("팀 페이지 미리보기", "Team page preview", "Xem trước trang của đội")}</h2><p class="desc">${T("성과집 22~37쪽, 8개 팀의 펼침면이에요. 편집 중인 버전이라 사진과 글은 제출을 받아 채워요. 누르면 크게 볼 수 있어요.", "Booklet pages 22–37: the spreads of the 8 teams. This is a work-in-progress version; photos and texts will be filled in from your submissions. Tap to enlarge.", "Trang 22–37 của kỷ yếu: trang đôi của 8 đội. Đây là bản đang biên tập; ảnh và nội dung sẽ được bổ sung từ bài nộp của các đội. Nhấn để phóng to.")}</p></div></div>
        <ol class="bk-spreads">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const l = 22 + i * 2, r = l + 1;
          return `<li><div class="bk-pair">${[l, r].map(n => `<a href="assets/booklet/p-${n}.jpg" target="_blank" rel="noopener"><img src="assets/booklet/p-${n}.jpg" alt="${T(`성과집 ${n}쪽`, `Booklet page ${n}`, `Kỷ yếu trang ${n}`)}" loading="lazy" width="1400" height="1971"></a>`).join("")}</div><p class="bk-cap">Team 0${i + 1} · ${pp(`${l}–${r}`)}</p></li>`; }).join("")}</ol></div>`;
  }
  function viewSoon(k) {
    app().innerHTML = heroHTML("", T(...SOON[k]), T("준비 중이에요. 자세한 내용은 곧 이 화면에서 안내할게요.", "Coming soon. Details will be posted on this page.", "Sắp ra mắt. Thông tin chi tiết sẽ được đăng tại trang này."));
  }

  /* ---------- 참가 신청 (이전 화면, 메뉴에서는 뺐음) ---------- */
  /* ---------- 참가 신청 ---------- */
  const applyState = { done: null };
  function viewApply() {
    const el = app();
    if (applyState.done) {
      el.innerHTML = heroHTML(T("참가 신청", "Apply", "Đăng ký"), T("신청했어요", "Application sent", "Đã gửi đăng ký"),
        T("운영팀이 확인하고 승인하면, 이 이메일로 로그인할 수 있어요.", "Once the organisers approve it, you can log in with this email.", "Khi ban tổ chức duyệt, bạn có thể đăng nhập bằng email này."), "apply") +
        `<div class="fn-body"><div class="main-col"><div class="panel"><span class="badge-st" data-k="pending">${T(...STAT.pending)}</span>
        <dl class="kv" style="margin-top:14px"><dt>${T("이메일", "Email", "Email")}</dt><dd>${esc(applyState.done.email)}</dd><dt>${T("이름", "Name", "Họ tên")}</dt><dd>${esc(applyState.done.name)}</dd></dl>
        <p class="desc" style="margin-top:14px">${T("승인 여부는 로그인 화면에서 이메일을 넣어 보면 알 수 있어요.", "To check, enter your email on the log-in screen.", "Để kiểm tra, hãy nhập email ở màn hình đăng nhập.")}</p>
        <div class="actions" style="margin-top:16px"><a class="btn btn-pri" href="#/login">${T("로그인 화면으로", "Go to log in", "Đến đăng nhập")}</a><button class="btn btn-ghost" type="button" id="again">${T("다른 사람 신청하기", "Apply for someone else", "Đăng ký cho người khác")}</button></div></div></div>
        <aside class="aside">${contactBox()}</aside></div>`;
      $("again").onclick = () => { applyState.done = null; viewApply(); };
      return;
    }
    el.innerHTML = heroHTML(T("학생 · 심사위원 · 멘토", "Students · judges · mentors", "Sinh viên · giám khảo · cố vấn"), T("참가 신청", "Apply", "Đăng ký"),
      T("회원가입 없이 신청서만 쓰면 돼요. 운영팀이 승인하면 이메일 인증코드로 로그인해요.", "No sign-up, just this form. Once approved, you log in with a code sent to your email.", "Không cần tạo tài khoản, chỉ cần điền đơn. Khi được duyệt, bạn đăng nhập bằng mã gửi qua email."), "apply") +
    `<div class="fn-body"><div class="main-col"><form id="af" novalidate>
      <div class="panel"><h2>${T("어떤 역할로 신청하나요?", "Apply as", "Đăng ký với vai trò")}</h2>
        <div class="role-pick" role="radiogroup">
          <label><input type="radio" name="role" value="participant" checked><b>${T(...ROLE.participant)}</b><span>${T("해커톤에 팀으로 참가해요. 팀은 승인 후 직접 만들어요.", "Take part in a team. You form your team after approval.", "Tham gia theo đội. Bạn lập đội sau khi được duyệt.")}</span></label>
          <label><input type="radio" name="role" value="mentor"><b>${T(...ROLE.mentor)}</b><span>${T("팀을 만나 멘토링하고 기록을 남겨요.", "Meet teams and log each session.", "Gặp các đội và ghi lại từng buổi.")}</span></label>
          <label><input type="radio" name="role" value="judge"><b>${T(...ROLE.judge)}</b><span>${T("최종 발표에서 팀별 점수를 입력해요.", "Score each team at the final pitches.", "Chấm điểm từng đội ở buổi thuyết trình cuối.")}</span></label>
        </div></div>
      <div class="panel"><h2>${T("신청자 정보", "About you", "Thông tin của bạn")}</h2>
        <div class="grid2">
          <div class="field"><label for="aName">${T("이름", "Name", "Họ tên")}<span class="req">*</span></label><input id="aName" type="text" maxlength="60" autocomplete="name"></div>
          <div class="field"><label for="aNameEn">${T("영문 이름", "Name in English", "Họ tên (tiếng Anh)")}<span class="req" data-only="participant">*</span></label><input id="aNameEn" type="text" maxlength="80" placeholder="Hong Gildong"><span class="hint">${T("명찰과 서로 부를 때 써요", "Used on name tags", "Dùng cho bảng tên")}</span></div>
          <div class="field full"><label for="aEmail">${T("이메일", "Email", "Email")}<span class="req">*</span></label><input id="aEmail" type="email" maxlength="120" autocomplete="email" placeholder="you@email.com"><span class="hint">${T("로그인 인증코드를 이 주소로 보내요. 자주 확인하는 메일로 적어 주세요.", "Your login code goes here, so use an inbox you check.", "Mã đăng nhập sẽ gửi đến đây, hãy dùng email bạn hay kiểm tra.")}</span></div>
          <div class="field" data-for="participant"><label for="aSchool">${T("학교", "University", "Trường")}<span class="req">*</span></label><input id="aSchool" type="text" maxlength="80" list="schoolList" autocomplete="organization" placeholder="${T("예: 제주대학교", "e.g. Jeju National University", "VD: Đại học Quốc gia Jeju")}"><datalist id="schoolList"><option value="Jeju National University (JNU)"><option value="VKU (Vietnam–Korea University of ICT)"><option value="KMUTNB (King Mongkut's University of Technology North Bangkok)"></datalist><span class="hint">${T("학교 이름을 직접 적어 주세요", "Type your university's name", "Nhập tên trường của bạn")}</span></div>
          <div class="field" data-for="mentor judge" hidden><label for="aOrg">${T("소속", "Affiliation", "Đơn vị")}<span class="req">*</span></label><input id="aOrg" type="text" maxlength="80" placeholder="${T("학교, 회사 등", "University, company…", "Trường, công ty…")}"></div>
          <div class="field" data-for="participant"><label for="aInt">${T("관심 분야 (선택)", "Interest (optional)", "Lĩnh vực quan tâm (tùy chọn)")}</label>
            <select id="aInt"><option value="">–</option>${Object.keys(INTEREST).map(k => `<option value="${k}">${T(...INTEREST[k])}</option>`).join("")}</select><span class="hint">${T("팀을 짤 때 서로 참고해요", "Helps when forming teams", "Giúp khi lập đội")}</span></div>
        </div></div>
      <div class="panel">
        <label class="check"><input type="checkbox" id="agree"> <span><b style="color:var(--danger)">${T("[필수]", "[Required]", "[Bắt buộc]")}</b> ${T("개인정보 수집·이용에 동의합니다.", "I agree to the collection and use of my personal information.", "Tôi đồng ý cho thu thập và sử dụng thông tin cá nhân.")}</span></label>
        <details class="consent"><summary>${T("자세히 보기", "Details", "Chi tiết")}</summary><dl>
          <dt>${T("수집 항목", "Collected", "Thu thập")}</dt><dd>${T("이름, 영문 이름, 이메일, 학교(소속), 관심 분야", "Name, name in English, email, university (affiliation), interest", "Họ tên, tên tiếng Anh, email, trường (đơn vị), lĩnh vực quan tâm")}</dd>
          <dt>${T("이용 목적", "Purpose", "Mục đích")}</dt><dd>${T("해커톤 운영 (승인, 로그인 인증코드 발송, 팀 구성, 결과물 제출, 멘토링, 심사)", "Running the hackathon: approval, login codes, teams, submissions, mentoring, judging", "Vận hành hackathon: xét duyệt, mã đăng nhập, lập đội, nộp bài, cố vấn, chấm điểm")}</dd>
          <dt>${T("보유 기간", "Kept until", "Lưu đến")}</dt><dd>${T("행사 종료 후 파기", "Deleted after the event", "Xóa sau sự kiện")}</dd></dl></details>
        <div class="actions" style="margin-top:20px"><button class="btn btn-pri" type="submit" id="aBtn">${T("신청하기", "Apply", "Gửi đăng ký")}</button>
          <span class="muted sm">${T("이미 신청했나요?", "Already applied?", "Đã đăng ký?")} <a href="#/login">${T("로그인", "Log in", "Đăng nhập")}</a></span></div>
        <div class="msg" id="aMsg" role="status" tabindex="-1"></div></div>
    </form></div>
    <aside class="aside">
      <div class="box"><h3>${T("신청 후", "After you apply", "Sau khi đăng ký")}</h3><ul>
        <li>${T("운영팀이 확인 후 승인", "The organisers review and approve", "Ban tổ chức xem xét và duyệt")}</li>
        <li>${T("이메일 인증코드로 로그인", "Log in with a code sent by email", "Đăng nhập bằng mã gửi qua email")}</li>
        <li>${T("팀장은 팀을 만들고, 팀원은 합류 신청", "Leads create teams; members ask to join", "Trưởng nhóm tạo đội; thành viên xin tham gia")}</li></ul></div>
      <div class="box"><h3>${T("팀 구성", "Teams", "Đội")}</h3><p class="help">${T(`한 팀은 최대 ${C.TEAM_MAX}명이에요. 신청은 각자 따로 해요.`, `Up to ${C.TEAM_MAX} per team. Everyone applies individually.`, `Tối đa ${C.TEAM_MAX} người/đội. Mỗi người tự đăng ký.`)}</p></div>
      ${contactBox()}</aside></div>`;
    const f = $("af"), role = () => f.role.value;
    const sync = () => {
      const r = role();
      f.querySelectorAll("[data-for]").forEach(x => x.hidden = !x.dataset.for.split(" ").includes(r));
      f.querySelectorAll("[data-only]").forEach(x => x.hidden = x.dataset.only !== r);
    };
    f.querySelectorAll("[name=role]").forEach(x => x.onchange = sync); sync();
    f.onsubmit = async ev => {
      ev.preventDefault();
      const r = role(), m = $("aMsg"), need = [$("aName"), $("aEmail")];
      if (r === "participant") { need.push($("aNameEn"), $("aSchool")); } else need.push($("aOrg"));
      const miss = need.find(x => !x.value.trim());
      if (miss) { miss.focus(); return showMsg(m, "err", T("표시(*)된 항목을 모두 입력해 주세요.", "Fill in all fields marked *.", "Vui lòng điền các mục có dấu *.")); }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($("aEmail").value.trim())) { $("aEmail").focus(); return showMsg(m, "err", errText("bad_email")); }
      if (!$("agree").checked) { $("agree").focus(); return showMsg(m, "err", T("개인정보 수집·이용에 동의해 주세요.", "Please agree to the personal information notice.", "Vui lòng đồng ý với thông báo thông tin cá nhân.")); }
      const school = (r === "participant" ? $("aSchool") : $("aOrg")).value.trim();
      $("aBtn").disabled = true; showMsg(m, "ok", T("보내는 중이에요…", "Sending…", "Đang gửi…"));
      const res = await api("apply", { role: r, name: $("aName").value, nameEn: $("aNameEn").value, email: $("aEmail").value, school, interest: r === "participant" ? $("aInt").value : "" });
      if (!res.ok) { $("aBtn").disabled = false; return showMsg(m, "err", errText(res.error)); }
      applyState.done = { email: $("aEmail").value.trim(), name: $("aName").value.trim() };
      viewApply(); scrollTo(0, 0);
    };
  }

  /* ---------- 로그인 (이메일 → 인증코드) ---------- */
  const loginState = { email: "", sent: false, demoCode: "" };
  function viewLogin() {
    if (Session.get()) { let rl = ""; try { rl = localStorage.getItem("colab-role") || ""; } catch (e) {} location.hash = rl === "admin" ? "#/admin" : "#/my"; return; }
    const s = loginState, el = app();
    el.innerHTML = heroHTML("", T("로그인", "Log in", "Đăng nhập"),
      T("비밀번호 없이, 등록된 이메일로 받은 6자리 코드로 로그인해요.", "No password. Just the 6-digit code we email you.", "Không cần mật khẩu, chỉ cần mã 6 số gửi qua email."), "login") +
    `<div class="fn-body"><div class="main-col">
      <form class="panel narrow" id="lf" novalidate>
        <h2>${s.sent ? T("인증코드 입력", "Enter your code", "Nhập mã") : T("이메일로 로그인", "Log in with email", "Đăng nhập bằng email")}</h2>
        ${s.sent ? `<p class="desc">${T(`<b>${esc(s.email)}</b> 로 보낸 6자리 코드를 입력해 주세요. 10분 동안 쓸 수 있어요.`, `Enter the 6-digit code we sent to <b>${esc(s.email)}</b>. It works for 10 minutes.`, `Nhập mã 6 số đã gửi đến <b>${esc(s.email)}</b>. Mã dùng được trong 10 phút.`)}</p>
          ${s.demoCode ? `<div class="notice" style="margin:0 0 14px"><span>${T("데모 모드라 메일 대신 여기 보여 드려요:", "Demo mode, here's your code:", "Chế độ demo, mã của bạn:")} <b class="mono">${s.demoCode}</b></span></div>` : ""}
          <div class="field"><label for="lCode">${T("인증코드", "Code", "Mã")}</label><input id="lCode" class="code-in" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="••••••"></div>
          <div class="actions"><button class="btn btn-pri" type="submit" id="lBtn">${T("로그인", "Log in", "Đăng nhập")}</button>
            <button class="linkish" type="button" id="lResend">${T("코드 다시 받기", "Send a new code", "Gửi lại mã")}</button>
            <button class="linkish" type="button" id="lBack">${T("이메일 바꾸기", "Change email", "Đổi email")}</button></div>`
        : `<div class="field"><label for="lEmail">${T("등록된 이메일", "Registered email", "Email đã đăng ký")}</label><input id="lEmail" type="email" autocomplete="email" value="${esc(s.email)}"></div>
          <div class="actions"><button class="btn btn-pri" type="submit" id="lBtn">${T("인증코드 받기", "Send me a code", "Gửi mã cho tôi")}</button></div>`}
        <div class="msg" id="lMsg" role="status" tabindex="-1"></div>
        ${s.sent ? `<p class="hint-line">${T("코드가 안 오면 스팸함을 확인하고, 1분 뒤 다시 받아 보세요.", "No code? Check spam, or request again after a minute.", "Không nhận được mã? Kiểm tra thư rác hoặc lấy lại sau 1 phút.")}</p>` : `<p class="hint-line">${T("등록된 이메일에만 코드가 가요.", "Codes go only to registered emails.", "Mã chỉ gửi đến email đã đăng ký.")}</p>`}
      </form>
      ${window.IS_DEMO ? `<div class="panel narrow"><h2>${T("데모 계정", "Demo accounts", "Tài khoản demo")}</h2><p class="desc">${T("누르면 이메일이 채워져요.", "Click to fill in the email.", "Bấm để điền email.")}</p>
        <div class="acc-list">${C.DEMO_ACCOUNTS.map(a => `<button type="button" data-e="${a.email}"><b>${esc(t(a))}</b><span>${a.email}</span></button>`).join("")}</div>
        <button class="linkish" type="button" id="dReset">${T("데모 데이터 초기화", "Reset demo data", "Đặt lại dữ liệu demo")}</button></div>` : ""}
    </div><aside class="aside">
      <div class="box"><h3>${T("코드가 안 오나요?", "No code?", "Không nhận được mã?")}</h3><ul>
        <li>${T("스팸함을 확인해 주세요", "Check your spam folder", "Kiểm tra thư rác")}</li>
        <li>${T("승인 전이면 코드가 가지 않아요", "Codes are only sent after approval", "Mã chỉ được gửi sau khi duyệt")}</li>
        <li>${T("1분 뒤에 다시 받을 수 있어요", "You can request again after a minute", "Có thể lấy lại sau 1 phút")}</li></ul></div>${contactBox()}</aside></div>`;
    const m = $("lMsg");
    /* 코드 입력 칸을 바로 보여 주고 메일 발송은 뒤에서 기다림 (기다림이 느껴지지 않게) */
    const request = async () => {
      const email = s.email;
      s.sent = true; s.demoCode = ""; viewLogin(); $("lCode").focus();
      showMsg($("lMsg"), "ok", T("인증코드를 보내는 중이에요…", "Sending your code…", "Đang gửi mã…"));
      const r = await api("requestCode", { email });
      if (s.email !== email || !s.sent) return false;
      if (!r.ok) { s.sent = false; viewLogin(); if ($("lEmail")) $("lEmail").value = email; showMsg($("lMsg"), "err", errText(r.error)); return false; }
      s.demoCode = r.demoCode || ""; if (s.demoCode) viewLogin();
      if ($("lMsg")) showMsg($("lMsg"), "ok", T("인증코드를 보냈어요. 메일함을 확인해 주세요.", "Code sent. Check your inbox.", "Đã gửi mã. Hãy kiểm tra hộp thư."));
      return true;
    };
    $("lf").onsubmit = async ev => {
      ev.preventDefault();
      if (!s.sent) {
        s.email = $("lEmail").value.trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.email)) { $("lEmail").focus(); return showMsg(m, "err", errText("bad_email")); }
        return request();
      }
      const code = $("lCode").value.replace(/\D/g, "");
      if (code.length !== 6) { $("lCode").focus(); return showMsg(m, "err", errText("bad_code")); }
      $("lBtn").disabled = true;
      const r = await api("verifyCode", { email: s.email, code });
      if (!r.ok) { $("lBtn").disabled = false; return showMsg(m, "err", errText(r.error)); }
      try { localStorage.setItem("colab-role", r.user.role); } catch (e) {}
      Session.set(r.token); Object.assign(s, { sent: false, demoCode: "" }); updateNavAuth();
      if (r.dash && r.dash.ok) { if (r.user.role === "admin") { A = r.dash; Keep.set("admin", r.dash); } else { D = r.dash; ME = r.dash.user || r.user; Keep.set("my", r.dash); } }
      location.hash = r.user.role === "admin" ? "#/admin" : "#/my";
      api("boardList").then(b => { if (b.ok) gotBoard(b.posts); }); /* 게시판 미리 받아 두기 */
    };
    if (s.sent) {
      $("lResend").onclick = request;
      $("lBack").onclick = () => { s.sent = false; s.demoCode = ""; viewLogin(); };
    }
    if (window.IS_DEMO) {
      app().querySelectorAll(".acc-list button").forEach(b => b.onclick = () => { s.sent = false; s.email = b.dataset.e; viewLogin(); $("lBtn").focus(); });
      $("dReset").onclick = () => { resetDemo(); updateNavAuth(); showMsg($("lMsg"), "ok", T("데모 데이터를 처음 상태로 되돌렸어요.", "Demo data reset.", "Đã đặt lại dữ liệu demo.")); };
    }
  }

  /* ---------- 내 페이지 ---------- */
  /* 이 탭에서 한 번 받은 화면 데이터를 보관: 다시 열 때 바로 보여 주고 뒤에서 새로 받아 옴 */
  const Keep = {
    get(k) { try { const v = JSON.parse(sessionStorage.getItem("c:" + k) || "null"); return v && v.t === Session.get() ? v.d : null; } catch (e) { return null; } },
    set(k, d) { try { sessionStorage.setItem("c:" + k, JSON.stringify({ t: Session.get(), d })); } catch (e) {} }
  };
  const busyTyping = () => { const a = document.activeElement; return !!(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && app().contains(a)); };
  let ME = null, D = null, sel = null, leaveArmed = false;
  { const m = Keep.get("my"); if (m && m.user) { D = m; ME = m.user; } }
  let MODE = "team";
  /* 최종 발표자료 제출: 팀 리그 #4와 같은 구글폼 (config.js ONLINE_FORM). 아래 renderTeam의 직접 올리기 폼(#up)은 숨겨 둠 */
  function finalFormPanel() {
    const closed = C.STAGES.every(st => st.due && Date.now() > new Date(st.due + "T23:59:59+07:00").getTime()); /* 최종 발표자료는 베트남 시간 23:59 마감 */
    return closed
      ? `<div class="panel"><h2>${T("제출이 마감됐어요", "Submissions are closed", "Đã hết hạn nộp bài")}</h2><p class="desc">${T("최종 발표자료 제출은 12.28 23:59(베트남 시간)에 마감됐어요.", "Final presentations closed on 12.28 at 23:59 (Vietnam time).", "Hạn nộp đã kết thúc lúc 23:59 ngày 28/12 (giờ Việt Nam).")}</p></div>`
      : `<div class="panel"><h2>${T("최종 발표자료 제출", "Submit your final presentation", "Nộp bài thuyết trình cuối")}</h2>
        <p class="desc">${T("홈페이지 로그인 없이 아래 구글폼으로 내요. 마감은 12.28(월) 베트남 시간 23:59예요. 한국 시간으로는 12.29 01:59예요.", "Use the Google Form below; no login on this site is needed. Due Mon, 28 Dec, 23:59 Vietnam time (01:59 on 29 Dec in Korea).", "Nộp qua Google Form bên dưới, không cần đăng nhập trang này. Hạn: 23:59 Thứ Hai, 28/12 giờ Việt Nam (01:59 ngày 29/12 giờ Hàn Quốc).")}</p>
        <div class="actions"><a class="btn btn-pri" href="${C.ONLINE_FORM}" target="_blank" rel="noopener">${T("구글폼으로 제출하기", "Submit through Google Forms", "Nộp qua Google Form")}</a></div></div>`;
  }
  async function viewMy(reload, mode) {
    if (mode) MODE = mode;
    if (Session.get()) { let rl = ""; try { rl = localStorage.getItem("colab-role") || ""; } catch (e) {} if (rl === "admin") { location.hash = "#/review"; return; } }
    if (!Session.get()) {
      const sub = MODE === "submit";
      app().innerHTML = heroHTML("", sub ? T("최종결과물 제출", "Final submission", "Nộp bài cuối") : T("팀빌딩", "Team building", "Lập đội"),
        sub ? T("12.28 23:59(베트남 시간)까지 최종 발표자료를 구글폼으로 내요.", "Submit your final presentation through Google Forms by 12.28, 23:59 (Vietnam time).", "Nộp bài thuyết trình cuối qua Google Form trước 23:59 ngày 28/12 (giờ Việt Nam).") : T("팀장은 팀을 만들고, 팀원은 모집 중인 팀에 합류 신청해요.", "Leads create a team; members ask to join one.", "Trưởng nhóm tạo đội; thành viên xin tham gia.")) +
        (sub ? finalFormPanel() + `<p class="help" style="margin-top:14px">${T("멘토·심사위원·운영팀은", "Mentors, judges and organisers:", "Cố vấn, giám khảo và ban tổ chức:")} <a href="#/login">${T("로그인", "log in", "đăng nhập")}</a>${T("해 주세요.", " here.", " tại đây.")}</p>` : `<div class="panel need-login"><h2>${T("로그인이 필요해요", "Please log in", "Cần đăng nhập")}</h2>
        <p class="desc">${T("팀빌딩은 승인된 참가자만 로그인해서 할 수 있어요.", "Only approved participants can form teams after logging in.", "Chỉ người tham gia đã được duyệt mới lập đội sau khi đăng nhập.")}</p>
        <div class="actions"><a class="btn btn-pri" href="#/login">${T("로그인", "Log in", "Đăng nhập")}</a></div></div>`);
      return;
    }
    if (reload || !ME) {
      app().innerHTML = `<div class="card pad"><p class="muted">${T("불러오는 중…", "Loading…", "Đang tải…")}</p></div>`;
      const my = SEQ;
      const d = await api("dash"); if (my !== SEQ) return;
      if (!d.ok && d.error === "auth") { location.hash = "#/login"; return; }
      if (d.ok && !d.user) { const me = await api("me"); if (my !== SEQ) return; if (me.ok) d.user = me.user; }
      if (d.user) { ME = d.user; if (ME.role === "admin") { location.hash = "#/admin"; return; } }
      if (!d.ok) { app().innerHTML = `<div class="card pad"><div class="msg show err">${esc(errText(d.error))}</div></div>`; return; }
      D = d; Keep.set("my", d); if (ME.role !== "participant" && !sel && D.teams.length) sel = D.teams[0].teamId;
    }
    const lead = {
      participant: MODE === "submit" ? T("12.28 23:59(베트남 시간)까지 최종 발표자료를 구글폼으로 내요.", "Submit your final presentation through Google Forms by 12.28, 23:59 (Vietnam time).", "Nộp bài thuyết trình cuối qua Google Form trước 23:59 ngày 28/12 (giờ Việt Nam).")
        : D.team ? T("팀 정보와 팀원, 합류 신청, 멘토링 기록을 확인하세요.", "See your team, members, join requests and mentoring notes.", "Xem đội, thành viên, yêu cầu tham gia và ghi chú cố vấn.")
        : T("팀장이면 팀을 만들고, 팀원이면 모집 중인 팀에 합류 신청을 보내세요.", "Leads create a team; members ask to join one.", "Trưởng nhóm tạo đội; thành viên gửi yêu cầu tham gia."),
      mentor: T("팀을 고르고 멘토링 내용을 기록하세요.", "Pick a team and log your session.", "Chọn đội và ghi lại buổi cố vấn."),
      judge: T("팀을 고르고 항목별 점수를 입력하세요. 저장한 뒤에도 고칠 수 있어요.", "Pick a team and enter scores. You can change them later.", "Chọn đội và nhập điểm. Có thể sửa sau.")
    }[ME.role];
    app().innerHTML = heroHTML(T(...ROLE[ME.role]) + (D.team ? " · " + esc(D.team.teamName) : ""), (ME.role === "participant" ? (MODE === "submit" ? T("최종결과물 제출", "Final submission", "Nộp bài cuối") : T("팀빌딩", "Team building", "Lập đội")) : T(`${esc(ME.name)}님, 반가워요`, `Hi, ${esc(ME.nameEn || ME.name)}`, `Xin chào, ${esc(ME.nameEn || ME.name)}`)), lead, ME.role === "participant" ? "my" : "") +
      `<div class="fn-body"><div class="main-col" id="view"></div><aside class="aside" id="side"></aside></div>`;
    ({ participant: MODE === "submit" ? (D.team ? renderTeam : renderNeedTeam) : (D.team ? renderTeam : renderNoTeam), mentor: renderMentor, judge: renderJudge })[ME.role]();
    /* 팀빌딩 화면과 제출 화면은 같은 데이터를 쓰고, 보이는 칸만 나눔 */
    if (ME.role === "participant" && D.team) $("view").querySelectorAll("[data-sec]").forEach(el => el.hidden = el.dataset.sec !== (MODE === "submit" ? "sub" : "team"));
  }
  function renderNeedTeam() {
    $("view").innerHTML = finalFormPanel() + `<div class="panel"><h2>${T("아직 팀이 없어요", "You're not in a team yet", "Bạn chưa có đội")}</h2>
      <p class="desc">${T("결과물은 팀으로 제출해요. 등록된 팀이 없으면 게시판에 문의해 주세요.", "Work is submitted as a team. If you aren't listed in a team, ask on the board.", "Bài được nộp theo đội. Nếu bạn chưa có đội, hãy hỏi trên bảng tin.")}</p>
      <a class="btn btn-pri" href="#/board">${T("게시판", "Board", "Bảng tin")}</a></div>`;
  }

  function renderNoTeam() {
    const mine = new Set(D.myRequests || []);
    $("view").innerHTML = `<form class="panel" id="tc" novalidate><h2>${T("팀장으로 팀 만들기", "Create a team as lead", "Tạo đội (trưởng nhóm)")}</h2>
        <p class="desc">${T("팀을 만들면 팀장이 되고, 팀원들의 합류 신청을 받아 수락할 수 있어요.", "You become the lead and accept teammates' join requests.", "Bạn trở thành trưởng nhóm và duyệt yêu cầu tham gia của thành viên.")}</p>
        <div class="grid2"><div class="field"><label for="tName">${T("팀 이름", "Team name", "Tên đội")}</label><input id="tName" type="text" maxlength="60"></div>
        <div class="field"><label for="tTitle">${T("프로젝트 제목", "Project title", "Tên dự án")}</label><input id="tTitle" type="text" maxlength="120" placeholder="${T("나중에 바꿀 수 있어요", "You can change it later", "Có thể đổi sau")}"></div></div>
        <div class="actions" style="margin-top:16px"><button class="btn btn-pri" type="submit">${T("팀 만들기", "Create team", "Tạo đội")}</button></div>
        <div class="msg" id="tcMsg" role="status" tabindex="-1"></div></form>
      <div class="panel"><h2>${T("모집 중인 팀", "Teams looking for members", "Đội đang tuyển")}</h2>
        <p class="desc">${T("들어가고 싶은 팀에 합류 신청을 보내요. 팀장이 수락하면 그 팀의 팀원이 돼요.", "Send a join request; you're in once the lead accepts.", "Gửi yêu cầu tham gia; bạn vào đội khi trưởng nhóm chấp nhận.")}</p>
        ${D.openTeams.length ? `<ul class="team-cards">${D.openTeams.map(tm => `<li>
          <div class="tc-main"><b>${esc(tm.teamName)}</b><span class="muted sm">${esc(tm.title)}</span>
            <span class="sm">${T("팀장", "Lead", "Trưởng nhóm")} ${esc(tm.leaderName)} · ${tm.members.length}/${D.teamMax}${T("명", "", "")}</span>
            <span class="chips-mini">${tm.members.map(m => `<i>${esc(m.nameEn || m.name)} · ${esc(m.school)}</i>`).join("")}</span></div>
          <div class="tc-act">${mine.has(tm.teamId)
            ? `<span class="badge-st" data-k="pending">${T("신청함", "Requested", "Đã gửi")}</span><button class="linkish" type="button" data-cancel="${tm.teamId}">${T("취소", "Cancel", "Hủy")}</button>`
            : `<input type="text" maxlength="300" class="jr-msg" data-for="${tm.teamId}" placeholder="${T("한마디 (선택)", "Note (optional)", "Lời nhắn (tùy chọn)")}"><button class="btn btn-sm btn-pri" type="button" data-join="${tm.teamId}">${T("합류 신청", "Ask to join", "Xin tham gia")}</button>`}</div></li>`).join("")}</ul>`
          : `<p class="empty">${T("아직 모집 중인 팀이 없어요. 직접 팀을 만들어 보세요.", "No teams are recruiting yet. Create one!", "Chưa có đội nào đang tuyển. Hãy tự tạo đội.")}</p>`}
        <div class="msg" id="tjMsg" role="status" tabindex="-1"></div></div>`;
    $("tc").onsubmit = async ev => {
      ev.preventDefault();
      if (!$("tName").value.trim() || !$("tTitle").value.trim()) return showMsg($("tcMsg"), "err", T("팀 이름과 프로젝트 제목을 적어 주세요.", "Enter a team name and project title.", "Nhập tên đội và tên dự án."));
      const r = await api("teamCreate", { teamName: $("tName").value, title: $("tTitle").value });
      if (!r.ok) return showMsg($("tcMsg"), "err", errText(r.error));
      viewMy(true);
    };
    app().querySelectorAll("[data-join]").forEach(b => b.onclick = async () => {
      const msg = app().querySelector(`.jr-msg[data-for="${b.dataset.join}"]`);
      b.disabled = true;
      const r = await api("joinRequest", { teamId: b.dataset.join, message: msg ? msg.value : "" });
      if (!r.ok) { b.disabled = false; return showMsg($("tjMsg"), "err", errText(r.error)); }
      await viewMy(true); showMsg($("tjMsg"), "ok", T("합류 신청을 보냈어요. 팀장이 수락하면 팀에 들어가요.", "Request sent. You'll join once the lead accepts.", "Đã gửi yêu cầu. Bạn sẽ vào đội khi trưởng nhóm chấp nhận."));
    });
    app().querySelectorAll("[data-cancel]").forEach(b => b.onclick = async () => { await api("joinCancel", { teamId: b.dataset.cancel }); viewMy(true); });
  }

  function renderTeam() {
    const tm = D.team, latest = {}, isLead = tm.leaderUid === ME.uid; D.files.forEach(f => { if (!latest[f.stage]) latest[f.stage] = f; });
    $("view").innerHTML = (isLead ? `<div class="panel" data-sec="team"><h2>${T("합류 신청", "Join requests", "Yêu cầu tham gia")}${D.incoming.length ? ` <span class="cnt-b">${D.incoming.length}</span>` : ""}</h2>
      ${D.incoming.length ? `<ul class="req-list">${D.incoming.map(r => `<li><div><b>${esc(r.name)}</b> <span class="muted sm">${esc(r.nameEn)} · ${esc(r.school)}</span>${r.message ? `<p class="sm">${esc(r.message)}</p>` : ""}</div>
        <div class="actions"><button class="btn btn-sm btn-pri" type="button" data-acc="${r.id}">${T("수락", "Accept", "Chấp nhận")}</button><button class="btn btn-sm btn-line" type="button" data-dec="${r.id}">${T("거절", "Decline", "Từ chối")}</button></div></li>`).join("")}</ul>`
        : `<p class="empty">${T("아직 들어온 신청이 없어요. 팀원들에게 '모집 중인 팀'에서 우리 팀을 찾아 신청하라고 알려 주세요.", "No requests yet. Ask teammates to find your team under 'Teams looking for members'.", "Chưa có yêu cầu. Hãy nhờ đồng đội tìm đội bạn trong mục 'Đội đang tuyển'.")}</p>`}
      <div class="msg" id="rqMsg" role="status" tabindex="-1"></div></div>` : "") + `
    <div class="panel" data-sec="team"><div class="team-head"><div><h2>${esc(tm.teamName)}</h2><p class="desc" style="margin:2px 0 0">${esc(tm.title)}</p></div>
        ${isLead ? `<button class="linkish" type="button" id="tEditBtn">${T("팀 정보 수정", "Edit", "Sửa")}</button>` : ""}</div>
      <form id="tEdit" hidden novalidate class="grid2" style="margin-top:14px">
        <div class="field"><label for="eName">${T("팀 이름", "Team name", "Tên đội")}</label><input id="eName" type="text" maxlength="60" value="${esc(tm.teamName)}"></div>
        <div class="field"><label for="eTitle">${T("프로젝트 제목", "Project title", "Tên dự án")}</label><input id="eTitle" type="text" maxlength="120" value="${esc(tm.title)}"></div>
        <div class="actions full"><button class="btn btn-pri" type="submit">${T("저장", "Save", "Lưu")}</button></div></form>
      <p class="sm muted" style="margin-top:14px">${T(`팀원 ${tm.members.length}/${D.teamMax}명`, `${tm.members.length}/${D.teamMax} members`, `${tm.members.length}/${D.teamMax} thành viên`)}</p>
      <ul class="members-list">${tm.members.map(m => `<li><span class="av">${esc((m.nameEn || m.name).slice(0, 1))}</span><span><b>${esc(m.name)}</b>${m.uid === tm.leaderUid ? ` <span class="role-chip" data-r="participant">${T("팀장", "Lead", "Trưởng nhóm")}</span>` : ""}</span></li>`).join("")}</ul>
      <div class="msg" id="tMsg" role="status" tabindex="-1"></div></div>
    <div data-sec="sub">${finalFormPanel()}</div>
    <form class="panel" id="up" data-sec="closed" novalidate><h2>${T("결과물 올리기", "Upload your work", "Nộp bài")}</h2>
      <p class="desc">${T("팀원 누구나 올릴 수 있어요. 다시 올리면 이전 것도 남고, 가장 마지막 것이 심사 대상이에요.", "Any member can upload. Earlier uploads are kept; the latest one is judged.", "Thành viên nào cũng nộp được. Bản cũ vẫn lưu; bản mới nhất sẽ được chấm.")}</p>
      <div class="field"${C.STAGES.length < 2 ? " hidden" : ""}><span class="lbl">${T("단계", "Stage", "Giai đoạn")}</span><div class="radio-row">${C.STAGES.map((s, i) => `<label><input type="radio" name="stage" value="${s.id}"${i === 0 ? " checked" : ""}>${esc(t(s))}${latest[s.id] ? " ✓" : ""}</label>`).join("")}</div></div>
      <div class="field" style="margin-top:16px"><span class="lbl">${T("올리는 방법", "How", "Cách nộp")}</span><div class="radio-row">
        <label><input type="radio" name="kind" value="file" checked>${T("파일", "File", "Tệp")}</label><label><input type="radio" name="kind" value="link">${T("링크", "Link", "Liên kết")}</label></div></div>
      <div class="field" id="fileBox" style="margin-top:16px"><div class="file"><input type="file" id="file" class="vh" accept=".pdf,.ppt,.pptx,.key,.doc,.docx,.hwp,.hwpx,.xls,.xlsx,.zip,.mp4,.mov,.png,.jpg,.jpeg"><label for="file" class="btn btn-sm btn-line">${T("파일 선택", "Choose file", "Chọn tệp")}</label><span class="fname" id="fileName">${T("선택된 파일 없음", "No file chosen", "Chưa chọn tệp")}</span><span class="st" id="fileSt">PDF · PPT · ZIP · ${C.MAX_FILE_MB}MB ${T("이하", "max", "tối đa")}</span></div>
        <span class="hint">${T(`파일은 ${C.MAX_FILE_MB}MB까지 올릴 수 있어요. 더 크면 구글 드라이브나 유튜브(일부 공개)에 올리고 링크로 내 주세요.`, `Files up to ${C.MAX_FILE_MB}MB. For anything larger, upload to Google Drive or YouTube (unlisted) and submit the link.`, `Tệp tối đa ${C.MAX_FILE_MB}MB. Tệp lớn hơn: tải lên Google Drive hoặc YouTube (không công khai) rồi nộp liên kết.`)}</span></div>
      <div class="field" id="linkBox" style="margin-top:16px" hidden><label for="link">${T("링크 주소", "Link", "Liên kết")}</label><input type="text" id="link" placeholder="https://"></div>
      <div class="actions" style="margin-top:18px"><button class="btn btn-pri" type="submit" id="upBtn">${T("올리기", "Upload", "Nộp")}</button></div>
      <div class="msg" id="upMsg" role="status" tabindex="-1"></div></form>
    <div class="panel" data-sec="${D.files.length ? "sub" : "closed"}"><h2>${T("홈페이지에 올린 파일", "Files uploaded on this site", "Tệp đã tải lên trang này")}</h2>
      ${D.files.length ? `<p class="desc">${T("★ 표시가 심사 대상이에요.", "★ marks the one that is judged.", "★ là bản sẽ được chấm.")}</p><ul class="sub-list">${D.files.map(f =>
        `<li><span>${latest[f.stage] === f ? "★ " : ""}<b>${esc(stageName(f.stage))}</b> · ${fileLink(f)}</span><span class="when">${esc(f.by)} · ${when(f.at)}</span></li>`).join("")}</ul>`
        : `<p class="empty">${T("아직 올린 결과물이 없어요.", "Nothing uploaded yet.", "Chưa nộp gì.")}</p>`}</div>
    <div class="panel" data-sec="team"><h2>${T("멘토링 기록", "Mentoring notes", "Ghi chú cố vấn")}</h2>
      ${D.mentoring.length ? `<ul class="notes">${D.mentoring.map(r => `<li><div class="n-meta"><b>${esc(r.date)}</b> · ${modeName(r.mode)} · ${esc(r.mentorName)}</div><p>${esc(r.content)}</p></li>`).join("")}</ul>`
        : `<p class="empty">${T("멘토가 기록을 남기면 여기에 보여요.", "Notes from mentors will appear here.", "Ghi chú của cố vấn sẽ hiện ở đây.")}</p>`}</div>
    <p class="leave" data-sec="team"><button class="linkish danger" type="button" id="leave">${T("팀 나가기", "Leave team", "Rời đội")}</button></p>`;
    $("side").innerHTML = `<div class="box"><h3>${T("단계별 마감", "Deadlines", "Hạn nộp")}</h3><dl>${C.STAGES.map(s => `<dt>${esc(t(s))}</dt><dd>${s.due ? (lang() === "vi" ? s.due.slice(8) + "/" + s.due.slice(5, 7) : s.due.slice(5).replace("-", ".")) : T("추후 공지", "TBA", "Sẽ thông báo")}</dd>`).join("")}</dl></div>
      <div class="box"><h3>${T("알아두기", "Good to know", "Lưu ý")}</h3><ul><li>${T("멘토링 기록은 우리 팀과 운영팀만 봐요", "Only your team and organisers see mentoring notes", "Chỉ đội bạn và BTC xem ghi chú cố vấn")}</li></ul></div>` + contactBox();

    if (isLead) $("tEditBtn").onclick = () => { $("tEdit").hidden = !$("tEdit").hidden; };
    app().querySelectorAll("[data-acc],[data-dec]").forEach(b => b.onclick = async () => {
      const r = await api("joinDecide", { id: b.dataset.acc || b.dataset.dec, accept: !!b.dataset.acc });
      if (!r.ok) return showMsg($("rqMsg"), "err", errText(r.error));
      viewMy(true);
    });
    $("tEdit").onsubmit = async ev => {
      ev.preventDefault();
      const r = await api("teamEdit", { teamName: $("eName").value, title: $("eTitle").value });
      if (!r.ok) return showMsg($("tMsg"), "err", errText(r.error));
      viewMy(true);
    };
    $("leave").onclick = async () => {
      if (!leaveArmed) { leaveArmed = true; $("leave").textContent = T("한 번 더 누르면 팀에서 나가요", "Click again to leave", "Bấm lần nữa để rời đội"); setTimeout(() => { leaveArmed = false; const b = $("leave"); if (b) b.textContent = T("팀 나가기", "Leave team", "Rời đội"); }, 4000); return; }
      leaveArmed = false; const r = await api("teamLeave"); if (r.ok) viewMy(true);
    };
    const f = $("up"), syncKind = () => {
      const st = C.STAGES.find(s => s.id === f.stage.value), linkOnly = st && st.linkOnly;
      f.querySelector("[name=kind][value=file]").disabled = !!linkOnly;
      if (linkOnly) f.querySelector("[name=kind][value=link]").checked = true;
      const isLink = f.kind.value === "link"; $("fileBox").hidden = isLink; $("linkBox").hidden = !isLink;
    };
    f.querySelectorAll("[name=stage],[name=kind]").forEach(x => x.onchange = syncKind); syncKind();
    /* 20MB 넘는 파일은 바로 링크 제출로 안내 */
    const bigMsg = () => T(`이 파일은 ${C.MAX_FILE_MB}MB가 넘어서 바로 올릴 수 없어요. 구글 드라이브에 올리고 공유를 "링크가 있는 모든 사용자"로 바꾼 뒤, 그 링크를 아래 칸에 붙여 넣어 주세요.`,
      `This file is over ${C.MAX_FILE_MB}MB, so it can't be uploaded here. Put it on Google Drive, set sharing to "Anyone with the link", then paste that link below.`,
      `Tệp này lớn hơn ${C.MAX_FILE_MB}MB nên không thể tải lên trực tiếp. Hãy tải lên Google Drive, đặt chia sẻ "Bất kỳ ai có đường liên kết", rồi dán liên kết vào ô bên dưới.`);
    $("file").onchange = () => {
      const x = $("file").files[0]; $("fileName").textContent = x ? `${x.name} · ${(x.size / 1048576).toFixed(1)}MB` : T("선택된 파일 없음", "No file chosen", "Chưa chọn tệp");
      if (x && x.size > C.MAX_FILE_MB * 1048576) { $("file").value = ""; $("fileName").textContent = T("선택된 파일 없음", "No file chosen", "Chưa chọn tệp"); f.querySelector("[name=kind][value=link]").checked = true; syncKind(); showMsg($("upMsg"), "err", bigMsg()); $("link").focus(); }
    };
    f.onsubmit = async ev => {
      ev.preventDefault();
      const m = $("upMsg"), p = { stage: f.stage.value };
      if (f.kind.value === "link") { p.link = $("link").value.trim(); if (!/^https?:\/\//i.test(p.link)) { $("link").focus(); return showMsg(m, "err", errText("bad_link")); } }
      else {
        const x = $("file").files[0]; if (!x) return showMsg(m, "err", T("올릴 파일을 골라 주세요.", "Choose a file.", "Hãy chọn tệp."));
        if (x.size > C.MAX_FILE_MB * 1048576) return showMsg(m, "err", bigMsg());
        p.fileName = x.name; p.mime = x.type; p.data = await readFile(x);
      }
      $("upBtn").disabled = true; showMsg(m, "ok", T("올리는 중이에요…", "Uploading…", "Đang tải lên…"));
      const r = await api("upload", p);
      if (!r.ok) { $("upBtn").disabled = false; return showMsg(m, "err", errText(r.error)); }
      D.files = r.files; const keep = p.stage; renderTeam(); $("view").querySelectorAll("[data-sec]").forEach(el => el.hidden = el.dataset.sec !== "sub");
      $("up").stage.value = keep; showMsg($("upMsg"), "ok", T(`${stageName(keep)} 올렸어요.`, `${stageName(keep)} uploaded.`, `Đã nộp ${stageName(keep)}.`));
    };
  }

  const teamBtns = (list, done) => `<div class="team-list" role="group">${list.map(tm => `<button type="button" data-id="${tm.teamId}" aria-pressed="${sel === tm.teamId}" class="${done(tm.teamId) ? "done" : ""}">${esc(tm.teamName)}</button>`).join("")}</div>`;
  const bindTeams = fn => app().querySelectorAll(".team-list button").forEach(b => b.onclick = () => { sel = b.dataset.id; fn(); });
  const membersLine = tm => tm.members.map(m => esc(m.nameEn || m.name)).join(", ");

  function renderMentor() {
    if (!sel && D.teams.length === 1) sel = D.teams[0].teamId; /* 담당 팀이 하나면 바로 선택 */
    const tn = id => (D.teams.find(x => x.teamId === id) || {}).teamName || id, tm = D.teams.find(x => x.teamId === sel);
    const recs = D.records.filter(r => !sel || r.teamId === sel), today = new Date().toISOString().slice(0, 10);
    $("view").innerHTML = D.teams.length ? `<form class="panel" id="mf" novalidate><h2>${T("멘토링 기록하기", "Log a session", "Ghi lại buổi cố vấn")}</h2>
      <p class="desc">${T("팀을 고르세요. 기록은 그 팀과 운영팀이 볼 수 있어요.", "Pick a team. The team and organisers can read your notes.", "Chọn đội. Đội và BTC có thể đọc ghi chú.")}</p>
      ${teamBtns(D.teams, id => D.records.some(r => r.teamId === id))}
      ${tm ? `<div class="sel-box"><p class="sel-title"><b>${esc(tm.teamName)}</b> · ${esc(tm.title)}</p><p class="sm">${membersLine(tm)}</p></div>
      <div class="grid2"><div class="field"><label for="mdate">${T("날짜", "Date", "Ngày")}</label><input type="date" id="mdate" value="${today}"></div>
        <div class="field"><span class="lbl">${T("방식", "Format", "Hình thức")}</span><div class="radio-row"><label><input type="radio" name="mode" value="online" checked>${modeName("online")}</label><label><input type="radio" name="mode" value="offline">${modeName("offline")}</label></div></div>
        <div class="field full"><label for="mtext">${T("멘토링 내용", "Notes", "Nội dung")}</label><textarea id="mtext" rows="5" maxlength="3000" placeholder="${T("논의한 내용, 조언, 다음까지 해 올 것", "What you discussed, advice, next steps", "Nội dung, góp ý, việc tiếp theo")}"></textarea></div></div>
      <div class="actions" style="margin-top:16px"><button class="btn btn-pri" type="submit" id="mBtn">${T("기록 저장", "Save note", "Lưu ghi chú")}</button></div>` : ""}
      <div class="msg" id="mMsg" role="status" tabindex="-1"></div></form>
      <div class="panel"><h2>${sel ? T(`${esc(tn(sel))} 기록`, `Notes for ${esc(tn(sel))}`, `Ghi chú cho ${esc(tn(sel))}`) : T("내 기록", "My notes", "Ghi chú của tôi")}</h2>
      ${recs.length ? `<ul class="notes">${recs.map(r => `<li><div class="n-meta"><b>${esc(r.date)}</b> · ${modeName(r.mode)} · ${esc(tn(r.teamId))}</div><p>${esc(r.content)}</p></li>`).join("")}</ul>` : `<p class="empty">${T("아직 기록이 없어요.", "No notes yet.", "Chưa có ghi chú.")}</p>`}</div>`
      : `<div class="panel"><p class="empty">${T("아직 만들어진 팀이 없어요. 팀이 생기면 여기에 보여요.", "No teams yet.", "Chưa có đội nào.")}</p></div>`;
    $("side").innerHTML = `<div class="box"><h3>${T("기록 팁", "Tips", "Gợi ý")}</h3><ul><li>${T("만날 때마다 한 건씩", "One note per session", "Mỗi buổi một ghi chú")}</li><li>${T("팀이 다음에 할 일을 적어 두기", "Note the team's next steps", "Ghi việc tiếp theo của đội")}</li></ul></div>` + contactBox();
    bindTeams(renderMentor);
    const f = $("mf"); if (!f || !tm) return;
    f.onsubmit = async ev => {
      ev.preventDefault();
      const content = $("mtext").value.trim(); if (!content) { $("mtext").focus(); return showMsg($("mMsg"), "err", T("멘토링 내용을 적어 주세요.", "Write your notes.", "Hãy nhập nội dung.")); }
      $("mBtn").disabled = true;
      const r = await api("mentorSave", { teamId: sel, date: $("mdate").value, mode: f.mode.value, content });
      if (!r.ok) { $("mBtn").disabled = false; return showMsg($("mMsg"), "err", errText(r.error)); }
      D.records = r.records; renderMentor(); showMsg($("mMsg"), "ok", T("저장했어요.", "Saved.", "Đã lưu."));
    };
  }

  function renderJudge() {
    const tm = D.teams.find(x => x.teamId === sel), s = (sel && D.scores[sel]) || { scores: {}, comment: "" }, max = C.CRITERIA.reduce((a, c) => a + c.max, 0);
    $("view").innerHTML = D.teams.length ? `<form class="panel" id="sf" novalidate><h2>${T("점수 입력", "Scoring", "Chấm điểm")}</h2>
      <p class="desc">${T("팀을 고르세요. ✓는 이미 저장한 팀이에요.", "Pick a team. ✓ means saved.", "Chọn đội. ✓ là đã lưu.")}</p>
      ${teamBtns(D.teams, id => !!D.scores[id])}
      ${tm ? `<div class="sel-box"><p class="sel-title"><b>${esc(tm.teamName)}</b> · ${esc(tm.title)}</p><p class="sm" style="margin-bottom:10px">${membersLine(tm)}</p>
        <ul class="files-mini">${C.STAGES.map(st => `<li><span>${esc(t(st))}</span>${tm.files[st.id] ? fileLink(tm.files[st.id]) : `<span class="muted">${T("미제출", "Not submitted", "Chưa nộp")}</span>`}</li>`).join("")}</ul></div>
      <table class="score-table"><thead><tr><th>${T("항목", "Criterion", "Tiêu chí")}</th><th>${T("점수", "Score", "Điểm")}</th><th></th></tr></thead><tbody>${C.CRITERIA.map((c, i) => `${i === 0 || C.CRITERIA[i - 1].g !== c.g ? `<tr class="g-row"><td colspan="3">${esc(t(C.CRITERIA_GROUPS.find(g => g.id === c.g)))} (${C.CRITERIA_GROUPS.find(g => g.id === c.g).max})</td></tr>` : ""}<tr><th scope="row"><div>${esc(t(c))}</div><div class="muted" style="font-weight:400;font-size:13px">${esc(t(c, "d"))}</div></th>
        <td><input type="number" min="0" max="${c.max}" step="1" inputmode="numeric" data-id="${c.id}" value="${s.scores[c.id] ?? ""}" aria-label="${esc(t(c))}"></td><td class="max">/ ${c.max}</td></tr>`).join("")}</tbody></table>
      <div class="total"><span>${T("합계", "Total", "Tổng")}</span><span><span id="sum">0</span> / ${max}</span></div>
      <div class="field" style="margin-top:18px"><label for="cmt">${T("의견 (선택, 운영팀만 봐요)", "Comment (optional, organisers only)", "Nhận xét (tùy chọn, chỉ BTC xem)")}</label><textarea id="cmt" rows="3" maxlength="2000">${esc(s.comment || "")}</textarea></div>
      <div class="actions" style="margin-top:16px"><button class="btn btn-pri" type="submit" id="sBtn">${T("점수 저장", "Save score", "Lưu điểm")}</button>${s.at ? `<span class="muted sm">${T("마지막 저장", "Last saved", "Lưu lần cuối")} ${when(s.at)}</span>` : ""}</div>` : ""}
      <div class="msg" id="sMsg" role="status" tabindex="-1"></div></form>`
      : `<div class="panel"><p class="empty">${T("아직 만들어진 팀이 없어요.", "No teams yet.", "Chưa có đội nào.")}</p></div>`;
    $("side").innerHTML = `<div class="box"><h3>${T("심사 기준", "Criteria", "Tiêu chí")}</h3><dl>${C.CRITERIA.map(c => `<dt>${esc(t(c))}</dt><dd>${c.max}</dd>`).join("")}</dl></div>
      <div class="box"><h3>${T("진행 방법", "How it works", "Cách chấm")}</h3><ul><li>${T("배점 안에서 정수로 입력", "Whole numbers within each maximum", "Số nguyên trong giới hạn")}</li><li>${T("저장 후에도 고칠 수 있어요", "You can edit after saving", "Có thể sửa sau khi lưu")}</li><li>${T("결과는 운영팀만 봐요", "Only organisers see results", "Chỉ BTC xem kết quả")}</li></ul></div>` + contactBox();
    bindTeams(renderJudge);
    const f = $("sf"); if (!f || !tm) return;
    const ins = [...f.querySelectorAll("input[type=number]")], sum = () => $("sum").textContent = ins.reduce((a, i) => a + (Number(i.value) || 0), 0);
    ins.forEach(i => i.oninput = sum); sum();
    f.onsubmit = async ev => {
      ev.preventDefault();
      const bad = ins.find(i => i.value === "" || +i.value < 0 || +i.value > +i.max || !Number.isInteger(+i.value));
      if (bad) { bad.focus(); return showMsg($("sMsg"), "err", errText("bad_score")); }
      $("sBtn").disabled = true;
      const scores = Object.fromEntries(ins.map(i => [i.dataset.id, Number(i.value)]));
      const r = await api("scoreSave", { teamId: sel, scores, comment: $("cmt").value });
      if (!r.ok) { $("sBtn").disabled = false; return showMsg($("sMsg"), "err", errText(r.error)); }
      D.scores[sel] = { scores, comment: $("cmt").value, at: new Date().toISOString() };
      renderJudge(); showMsg($("sMsg"), "ok", T(`저장했어요. 합계 ${r.total}점`, `Saved. Total ${r.total}`, `Đã lưu. Tổng ${r.total}`));
    };
  }

  /* ---------- 운영 관리 ---------- */
  let A = Keep.get("admin"), tab = "teams", filter = "participant";
  /* 운영자 작업 응답에 담겨 온 최신 데이터로 바로 다시 그림 (추가 요청 없음) */
  function adminDone(r) { if (r.dash && r.dash.ok) { A = r.dash; Keep.set("admin", r.dash); viewAdmin(false); } else viewAdmin(true); }
  async function viewAdmin(reload) {
    if (!Session.get()) { location.hash = "#/login"; return; }
    if (reload || !A) {
      app().innerHTML = `<div class="card pad"><p class="muted">${T("불러오는 중…", "Loading…", "Đang tải…")}</p></div>`;
      const my = SEQ;
      const r = await api("dash"); if (my !== SEQ) return;
      if (!r.ok && r.error === "auth") { location.hash = "#/login"; return; }
      if (r.user && r.user.role !== "admin") { location.hash = "#/my"; return; }
      if (!r.ok) return;
      A = r; Keep.set("admin", r);
    }
    const pend = A.users.filter(u => u.status === "pending").length, n = (r, s) => A.users.filter(x => x.role === r && x.status === s).length;
    app().innerHTML = `<div class="page-head card"><span class="tag">${T("운영팀 전용", "Organisers only", "Chỉ ban tổ chức")}</span>
      <h1>${T("운영 관리", "Admin", "Quản trị")}</h1><p>${T("팀별 제출물, 심사 결과, 멘토링 기록을 보고 멘토·심사위원을 관리해요. 심사 결과는 이 화면에서만 보여요.", "See team uploads, results and mentoring notes, and manage mentors and judges. Results are shown only here.", "Xem bài nộp, kết quả và ghi chú cố vấn của các đội, quản lý cố vấn và giám khảo. Kết quả chỉ hiển thị ở đây.")}</p></div>
      <div class="stats stats4">${[[T("승인 대기", "Pending", "Chờ duyệt"), pend], [T("팀", "Teams", "Đội"), A.teams.length], [T("참가 학생", "Students", "Sinh viên"), n("participant", "approved")], [T("멘토 · 심사위원", "Mentors · judges", "Cố vấn · Giám khảo"), n("mentor", "approved") + n("judge", "approved")]]
        .map(([k, v, sub]) => `<div class="card"><small>${k}</small><b>${v}</b>${sub ? `<small style="margin-top:4px">${sub}</small>` : ""}</div>`).join("")}</div>
      <div class="admin-body"><div class="tabs" role="tablist">${[["teams", T("팀·제출", "Teams & uploads", "Đội & bài nộp")], ["results", T("심사 결과", "Results", "Kết quả")], ["mentoring", T("멘토링 기록", "Mentoring", "Cố vấn")], ["people", T("사람 관리", "People", "Thành viên"), pend]]
        .map(([k, l, c]) => `<button role="tab" data-tab="${k}" aria-selected="${tab === k}">${l}${c ? ` <b class="cnt">${c}</b>` : ""}</button>`).join("")}</div>
      <div class="panel" id="pane" role="tabpanel"></div></div>`;
    app().querySelectorAll("[role=tab]").forEach(b => b.onclick = () => { tab = b.dataset.tab; viewAdmin(false); });
    ({ approve: panePeople, people: panePeople, teams: paneTeams, mentoring: paneMentoring, results: paneResults })[tab]();
  }
  const teamOf = id => A.teams.find(t => t.teamId === id);
  /* 사람 관리: 학생 / 멘토 / 심사위원 / 운영 (+ 승인 대기가 있을 때만 대기 중) */
  function panePeople() {
    const pend = A.users.filter(u => u.role !== "admin" && u.status === "pending").length;
    const F = [["participant", T("학생", "Students", "Sinh viên")], ["mentor", T("멘토", "Mentors", "Cố vấn")], ["judge", T("심사위원", "Judges", "Giám khảo")], ["admin", T("운영", "Organisers", "Ban tổ chức")]];
    if (pend) F.push(["pending", T(`승인 대기 ${pend}`, `Pending ${pend}`, `Chờ duyệt ${pend}`)]);
    if (!F.some(([k]) => k === filter)) filter = "participant";
    if (filter === "admin") return paneAdmins(F);
    const staff = filter === "mentor" || filter === "judge";
    const rows = A.users.filter(u => u.role !== "admin").filter(u => filter === "pending" ? u.status === "pending" : u.role === filter)
      .sort((a, b) => ((a.teamId || "zz") > (b.teamId || "zz") ? 1 : (a.teamId || "zz") < (b.teamId || "zz") ? -1 : 0) || (a.name > b.name ? 1 : -1));
    const tmName = id => id && teamOf(id) ? teamOf(id).teamName : "";
    const teamSel = (cur, id) => `<select ${id ? `id="${id}"` : ""} class="msel"${cur === undefined ? "" : ""}><option value="">${T("담당 팀 없음", "No team", "Chưa gán đội")}</option>${A.teams.map(t => `<option value="${t.teamId}"${cur === t.teamId ? " selected" : ""}>${esc(t.teamName)}</option>`).join("")}</select>`;
    $("pane").innerHTML = `<div class="chips">${F.map(([k, l]) => `<button type="button" data-f="${k}" aria-pressed="${filter === k}">${l}</button>`).join("")}</div>
    ${rows.length ? `<div class="tbl-wrap" style="margin-top:12px"><table class="adm"><thead><tr><th>${T("이름", "Name", "Họ tên")}</th><th>${T("이메일", "Email", "Email")}</th>
      <th>${filter === "mentor" ? T("담당 팀", "Team", "Đội phụ trách") : T("팀", "Team", "Đội")}</th><th>${T("소속", "Affiliation", "Đơn vị")}</th><th>${T("상태", "Status", "Trạng thái")}</th><th></th></tr></thead><tbody>
      ${rows.map(u => `<tr><td>${filter === "pending" ? `<span class="role-chip" data-r="${u.role}">${T(...ROLE[u.role])}</span> ` : ""}<b>${esc(u.name)}</b>${u.nameEn && u.nameEn !== u.name ? `<div class="muted sm">${esc(u.nameEn)}</div>` : ""}</td>
        <td class="sm">${esc(u.email)}</td>
        <td class="sm">${u.role === "mentor" ? `<span data-mt="${u.uid}">${teamSel(u.teamId)}</span>` : esc(tmName(u.teamId))}</td><td class="sm">${esc(u.school)}</td>
        <td><span class="badge-st" data-k="${u.status}">${T(...STAT[u.status])}</span></td>
        <td class="act">${u.status === "pending" ? `<button type="button" class="btn-s ok" data-uid="${u.uid}" data-s="approved">${T("승인", "Approve", "Duyệt")}</button><button type="button" class="btn-s" data-uid="${u.uid}" data-s="rejected">${T("반려", "Reject", "Từ chối")}</button>`
          : u.status === "approved" ? (staff ? `<button type="button" class="btn-s" data-uid="${u.uid}" data-s="rejected">${T("로그인 막기", "Disable", "Khóa")}</button>` : "")
          : `<button type="button" class="btn-s ok" data-uid="${u.uid}" data-s="approved">${T("다시 허용", "Enable", "Mở lại")}</button>`}</td></tr>`).join("")}
      </tbody></table></div>` : `<p class="empty" style="margin-top:12px">${T("아직 등록된 사람이 없어요.", "No one yet.", "Chưa có ai.")}</p>`}
    ${staff ? `<form id="pf" novalidate style="margin-top:22px"><h3 style="font-size:15px">${filter === "mentor" ? T("멘토 추가", "Add a mentor", "Thêm cố vấn") : T("심사위원 추가", "Add a judge", "Thêm giám khảo")}</h3>
      <p class="desc">${T("등록하면 바로 그 이메일로 로그인할 수 있어요.", "They can log in with that email right away.", "Họ có thể đăng nhập ngay bằng email đó.")}</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end;margin-top:8px">
        <div class="field" style="flex:1;min-width:140px;margin:0"><label for="pName">${T("이름", "Name", "Họ tên")}</label><input id="pName" type="text" maxlength="60"></div>
        <div class="field" style="flex:1.3;min-width:190px;margin:0"><label for="pEmail">${T("이메일", "Email", "Email")}</label><input id="pEmail" type="email" maxlength="120" autocomplete="off"></div>
        <div class="field" style="flex:1;min-width:130px;margin:0"><label for="pOrg">${T("소속", "Affiliation", "Đơn vị")}</label><input id="pOrg" type="text" maxlength="80"></div>
        ${filter === "mentor" ? `<div class="field" style="min-width:140px;margin:0"><label for="pTeam">${T("담당 팀", "Team", "Đội phụ trách")}</label>${teamSel("", "pTeam")}</div>` : ""}
        <button class="btn btn-pri" type="submit" id="pBtn">${T("추가", "Add", "Thêm")}</button></div>
      <div class="msg" id="pMsg" role="status" tabindex="-1"></div></form>` : ""}
    <div class="msg" id="aMsg" role="status" tabindex="-1"></div>`;
    $("pane").querySelectorAll(".chips button").forEach(b => b.onclick = () => { filter = b.dataset.f; panePeople(); });
    $("pane").querySelectorAll(".btn-s").forEach(b => b.onclick = async () => {
      $("pane").querySelectorAll(".btn-s").forEach(x => x.disabled = true);
      const r = await api("setStatus", { uid: b.dataset.uid, status: b.dataset.s });
      if (!r.ok) { $("pane").querySelectorAll(".btn-s").forEach(x => x.disabled = false); return showMsg($("aMsg"), "err", errText(r.error)); }
      adminDone(r);
    });
    $("pane").querySelectorAll("[data-mt] select").forEach(sl => sl.onchange = async () => {
      sl.disabled = true; const r = await api("setMentorTeam", { uid: sl.parentNode.dataset.mt, teamId: sl.value }); sl.disabled = false;
      if (!r.ok) return showMsg($("aMsg"), "err", errText(r.error));
      const u = A.users.find(x => x.uid === sl.parentNode.dataset.mt); if (u) u.teamId = sl.value;
      showMsg($("aMsg"), "ok", T("담당 팀을 바꿨어요.", "Team updated.", "Đã đổi đội phụ trách."));
    });
    if ($("pf")) $("pf").onsubmit = async ev => {
      ev.preventDefault(); const m = $("pMsg"), name = $("pName").value.trim(), email = $("pEmail").value.trim();
      if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return showMsg(m, "err", T("이름과 올바른 이메일을 적어 주세요.", "Enter a name and a valid email.", "Nhập họ tên và email hợp lệ."));
      $("pBtn").disabled = true;
      const r = await api("addPerson", { role: filter, name, email, org: $("pOrg").value, teamId: $("pTeam") ? $("pTeam").value : "" });
      $("pBtn").disabled = false;
      if (!r.ok) return showMsg(m, "err", r.error === "exists" ? T("이미 등록된 이메일이에요.", "This email is already registered.", "Email này đã được đăng ký.") : errText(r.error));
      adminDone(r);
    };
  }
  function paneAdmins(F) {
    const L = A.admins || [];
    $("pane").innerHTML = `<div class="chips">${F.map(([k, l]) => `<button type="button" data-f="${k}" aria-pressed="${filter === k}">${l}</button>`).join("")}</div>
      <p class="desc" style="margin:14px 0 10px">${T("운영자는 이 이메일로 로그인하면 운영 관리 화면을 봐요. 참가자·멘토·심사위원으로 등록된 이메일은 운영자로 넣을 수 없어요.", "Organisers see this page after logging in with these emails. Emails already registered as students, mentors or judges can't be added.", "Ban tổ chức đăng nhập bằng các email này để xem trang quản lý. Không thể thêm email đã đăng ký là sinh viên, cố vấn hoặc giám khảo.")}</p>
      ${L.length ? `<div class="tbl-wrap"><table class="adm"><thead><tr><th>${T("이름", "Name", "Họ tên")}</th><th>${T("역할", "Role", "Vai trò")}</th><th>${T("이메일", "Email", "Email")}</th><th></th></tr></thead><tbody>
        ${L.map(a => `<tr><td><b>${esc(a.name)}</b>${a.me ? ` <span class="muted sm">${T("(나)", "(you)", "(bạn)")}</span>` : ""}</td><td>${esc(a.title)}</td><td class="sm">${esc(a.email)}</td>
          <td class="act">${a.owner || a.me || L.length < 2 ? "" : `<button type="button" class="btn-s" data-rm="${esc(a.email)}">${T("빼기", "Remove", "Gỡ")}</button>`}</td></tr>`).join("")}
      </tbody></table></div>` : `<p class="empty">${T("서버를 새로 배포하면 여기에 운영자 목록이 보여요.", "The organiser list appears after the server update.", "Danh sách sẽ hiện sau khi cập nhật máy chủ.")}</p>`}
      <h3 style="margin:22px 0 0;font-size:15px">${T("운영자 추가", "Add an organiser", "Thêm ban tổ chức")}</h3>
      <form id="af" class="inline-add" novalidate style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end">
        <div class="field" style="flex:1;min-width:140px;margin:0"><label for="aName">${T("이름", "Name", "Họ tên")}</label><input id="aName" type="text" maxlength="60"></div>
        <div class="field" style="width:120px;margin:0"><label for="aTitle">${T("역할", "Role", "Vai trò")}</label><input id="aTitle" type="text" maxlength="30" placeholder="${T("인솔자", "Chaperone", "Trưởng đoàn")}"></div>
        <div class="field" style="flex:1.4;min-width:200px;margin:0"><label for="aEmail">${T("이메일", "Email", "Email")}</label><input id="aEmail" type="email" maxlength="120" autocomplete="off"></div>
        <button class="btn btn-pri" type="submit" id="aBtn">${T("추가", "Add", "Thêm")}</button></form>
      <div class="msg" id="aMsg" role="status" tabindex="-1"></div>`;
    $("pane").querySelectorAll("[data-f]").forEach(b => b.onclick = () => { filter = b.dataset.f; panePeople(); });
    const msg = r => r.error === "exists" ? T("이미 운영자거나 다른 역할로 등록된 이메일이에요.", "Already an organiser or registered in another role.", "Email đã là ban tổ chức hoặc đã đăng ký vai trò khác.") : errText(r.error);
    $("af").onsubmit = async ev => {
      ev.preventDefault(); const email = $("aEmail").value.trim(), name = $("aName").value.trim(), title = $("aTitle").value.trim();
      if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return showMsg($("aMsg"), "err", T("이름과 올바른 이메일을 적어 주세요.", "Enter a name and a valid email.", "Nhập họ tên và email hợp lệ."));
      $("aBtn").disabled = true; const r = await api("adminAdd", { email, name, title }); $("aBtn").disabled = false;
      if (!r.ok) return showMsg($("aMsg"), "err", msg(r));
      adminDone(r);
    };
    $("pane").querySelectorAll("[data-rm]").forEach(b => b.onclick = async () => {
      b.disabled = true; const r = await api("adminRemove", { email: b.dataset.rm });
      if (!r.ok) { b.disabled = false; return showMsg($("aMsg"), "err", msg(r)); }
      adminDone(r);
    });
  }
  function paneTeams() {
    const latest = id => { const o = {}; A.files.filter(f => f.teamId === id).forEach(f => { if (!o[f.stage]) o[f.stage] = f; }); return o; };
    $("pane").innerHTML = A.teams.length ? `<div class="tbl-wrap"><table class="adm"><thead><tr><th>${T("팀", "Team", "Đội")}</th><th>${T("팀원", "Members", "Thành viên")}</th>${C.STAGES.map(s => `<th>${esc(t(s))}</th>`).join("")}<th class="n">${T("멘토링", "Mentoring", "Cố vấn")}</th></tr></thead><tbody>
      ${A.teams.map(tm => { const f = latest(tm.teamId); return `<tr><td><b>${esc(tm.teamName)}</b><div class="muted sm">${esc(tm.title)}</div></td>
        <td class="sm mem">${tm.members.map(m => `<span>${esc(m.name)}</span>`).join("")}</td>
        ${C.STAGES.map(s => `<td class="sm">${f[s.id] ? `✓ ${fileLink(f[s.id])}<div class="muted">${day(f[s.id].at)}</div>` : `<span class="muted">${T("미제출", "Not yet", "Chưa nộp")}</span>`}</td>`).join("")}
        <td class="n">${A.mentoring.filter(m => m.teamId === tm.teamId).length}</td></tr>`; }).join("")}</tbody></table></div>`
      : `<p class="empty">${T("아직 만들어진 팀이 없어요.", "No teams yet.", "Chưa có đội nào.")}</p>`;
  }
  function paneMentoring() {
    const ids = [...new Set(A.mentoring.map(m => m.teamId))];
    $("pane").innerHTML = ids.length ? ids.map(id => `<h3 class="grp">${esc((teamOf(id) || {}).teamName || id)}</h3><ul class="notes">${A.mentoring.filter(m => m.teamId === id).map(r => `<li><div class="n-meta"><b>${esc(r.date)}</b> · ${modeName(r.mode)} · ${esc(r.mentorName)}</div><p>${esc(r.content)}</p></li>`).join("")}</ul>`).join("")
      : `<p class="empty">${T("아직 멘토링 기록이 없어요.", "No mentoring notes yet.", "Chưa có ghi chú cố vấn.")}</p>`;
  }
  function paneResults() {
    const R = A.results, fx = v => v == null ? "" : String(Math.round(v * 100) / 100);
    /* 항목이 많아 표가 넘치므로 영역(Ⅰ·Ⅱ·Ⅲ)별 합계만 보이고, 항목별 점수는 팀을 펼치면 보임 */
    const G = C.CRITERIA_GROUPS, gsum = (x, g) => { const ids = C.CRITERIA.filter(c => c.g === g.id).map(c => c.id); if (ids.every(id => x.per[id] == null)) return null; return ids.reduce((a, id) => a + (x.per[id] || 0), 0); };
    $("pane").innerHTML = `<p class="desc" style="margin:0 0 16px">${T("운영팀만 볼 수 있어요. 순위는 심사위원별 합계 점수의 평균으로 정하고, 점수가 들어온 팀부터 순위가 붙어요.", "Only organisers can see this. Teams are ranked by the average of each judge's total, once they have scores.", "Chỉ ban tổ chức xem được. Xếp hạng theo trung bình tổng điểm của từng giám khảo, khi đội đã có điểm.")}</p>
    ${R.length && !R.some(x => x.avg != null) ? `<p class="empty" style="margin:0 0 12px">${T("아직 들어온 점수가 없어요.", "No scores yet.", "Chưa có điểm.")}</p>` : ""}
    ${R.length ? `<div class="tbl-wrap"><table class="adm res"><thead><tr><th class="nw">${T("순위", "Rank", "Hạng")}</th><th class="tm">${T("팀", "Team", "Đội")}</th>${G.map(g => `<th class="n">${esc(t(g))}<div class="muted">/${g.max}</div></th>`).join("")}<th class="n nw">${T("평균", "Avg", "TB")}<div class="muted">/100</div></th><th class="n nw">${T("심사 수", "Judges", "Số giám khảo")}</th></tr></thead><tbody>
      ${R.map((x, i) => `<tr><td>${x.avg == null ? "" : i + 1}</td><td class="tm"><b>${esc(x.teamName)}</b><div class="muted sm">${esc(x.title)}</div>
        ${x.avg != null ? `<details class="mem"><summary>${T("항목별 점수", "By criterion", "Theo tiêu chí")}</summary><ul class="crit-mini">${C.CRITERIA.map(c => `<li><span>${esc(t(c))}</span><b>${fx(x.per[c.id])}<span class="muted"> /${c.max}</span></b></li>`).join("")}</ul></details>` : ""}
        ${x.detail.length ? `<details class="mem"><summary>${T("심사위원별", "By judge", "Theo giám khảo")}</summary>${x.detail.map(d => `${esc(d.judge)} · <b>${d.total}</b>${d.comment ? `<div class="muted">${esc(d.comment)}</div>` : ""}`).join("<br>")}</details>` : ""}</td>
        ${G.map(g => `<td class="n">${fx(gsum(x, g))}</td>`).join("")}<td class="n"><b>${fx(x.avg)}</b></td><td class="n">${x.judges}</td></tr>`).join("")}</tbody></table></div>`
      : `<p class="empty">${T("팀이 생기고 점수가 들어오면 여기에 쌓여요.", "Results appear once teams are scored.", "Kết quả sẽ hiện khi các đội được chấm.")}</p>`}`;
  }



  /* ---------- 게시판 (문의) — 글 + 댓글 ---------- */
  /* 게시판은 공개 데이터라 브라우저에 오래 보관해 두고 (다음 방문에도) 바로 보여 준 뒤 뒤에서 새로 받음 */
  const Pub = {
    get(k) { try { return JSON.parse(localStorage.getItem("cp:" + k) || "null"); } catch (e) { return null; } },
    set(k, d) { try { localStorage.setItem("cp:" + k, JSON.stringify(d)); } catch (e) {} }
  };
  let BOARD = Keep.get("board") || Pub.get("board"), bq = "", POSTS = Pub.get("posts") || {};
  const savePosts = () => { const keep = {}; Object.keys(POSTS).slice(-30).forEach(k => keep[k] = POSTS[k]); Pub.set("posts", keep); };
  const gotBoard = posts => { BOARD = posts; Keep.set("board", BOARD); Pub.set("board", BOARD); prefetchPosts(); };
  /* 목록 위쪽 글 몇 개는 미리 받아 둠: 글을 눌렀을 때 기다리지 않게 */
  let prefetching = false;
  function prefetchPosts() {
    if (prefetching || !BOARD) return; prefetching = true;
    /* 아직 없거나 댓글 수가 달라진 글만 받음 */
    const ids = BOARD.slice(0, 8).filter(x => !POSTS[x.id] || POSTS[x.id].comments.length !== x.comments).map(x => x.id);
    if (!ids.length) { prefetching = false; return; }
    Promise.all(ids.map(id => api("boardGet", { id }).then(r => { if (r.ok) POSTS[id] = r.post; }))).then(() => { savePosts(); prefetching = false; });
  }
  /* 첫 화면이 뜬 뒤 조용히 게시판을 받아 둠 (서버도 미리 깨워 둠) */
  setTimeout(() => { if (!/^#\/board/.test(location.hash)) api("boardList").then(b => { if (b.ok) gotBoard(b.posts); }); }, 400);
  let SEQ = 0; /* 화면을 옮기면 늦게 도착한 응답은 버림 */
  const ago = s => { const m = Math.round((Date.now() - new Date(s)) / 60000);
    if (m < 60) return T(`${Math.max(1, m)}분 전`, `${Math.max(1, m)} min ago`, `${Math.max(1, m)} phút trước`);
    const h = Math.round(m / 60); if (h < 24) return T(`${h}시간 전`, `${h} h ago`, `${h} giờ trước`);
    const d = Math.round(h / 24); return T(`${d}일 전`, `${d} days ago`, `${d} ngày trước`); };
  /* 운영팀은 정해진 프로필 이미지(assets/admin-avatar.svg), 나머지는 이름 첫 글자 */
  const av = (name, staff) => staff ? `<span class="b-av staff"><img src="assets/admin-avatar.svg" alt=""></span>` : `<span class="b-av">${esc((name || "?").charAt(0))}</span>`;
  const icoCmt = `<svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 3h11v8h-6l-3 2.5V11h-2z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>`;
  const boardHead = () => heroHTML(T("문의", "Questions", "Hỏi đáp"), T("게시판", "Board", "Bảng tin"),
    T("대회 관련 질문을 올리면 운영팀이 댓글로 답해요.", "Post a question and the organisers reply in the comments.", "Đăng câu hỏi, ban tổ chức sẽ trả lời bằng bình luận."));
  async function viewBoard(reload) {
    const id = (location.hash.split("/")[2] || "").split("?")[0];
    if (id) return viewPost(id);
    if (reload || !BOARD) { app().innerHTML = `<div class="card pad"><p class="muted">${T("불러오는 중…", "Loading…", "Đang tải…")}</p></div>`; const my = SEQ; const r = await api("boardList"); if (my !== SEQ) return; if (r.ok) gotBoard(r.posts); else BOARD = []; }
    const logged = !!Session.get();
    const listHTML = () => { const list = BOARD.filter(x => !bq || x.title.toLowerCase().includes(bq.toLowerCase())); return list.length ? `<ul class="b-list">${list.map(x => `<li class="${x.notice ? "is-notice" : ""}"><a href="#/board/${x.id}">${av(x.author, x.notice)}<div class="b-main">
          <div class="b-tags">${x.notice ? `<span class="tag-notice">${T("공지", "Notice", "Thông báo")}</span>` : `<span class="tag-gen">${T("일반", "General", "Chung")}</span>`}</div>
          <b>${esc(x.title)}</b><span class="b-meta">${esc(x.author)} · ${ago(x.at)} <span class="b-c">${icoCmt} ${x.comments}</span></span></div></a></li>`).join("")}</ul>`
        : `<p class="empty">${bq ? T("검색 결과가 없어요.", "No matching posts.", "Không có kết quả.") : T("아직 올라온 글이 없어요.", "No posts yet.", "Chưa có bài viết.")}</p>`; };
    app().innerHTML = boardHead() + `<div class="panel board">
      <div class="b-top"><h2>${T("게시판", "Board", "Bảng tin")} <span class="b-cnt">${BOARD.length}</span></h2>
        ${logged ? `<a class="btn btn-sm btn-pri" href="#/board/new">${T("글쓰기", "New post", "Viết bài")}</a>` : `<a class="btn btn-sm btn-line" href="#/login">${T("로그인하고 글쓰기", "Log in to post", "Đăng nhập để viết")}</a>`}</div>
      <input type="search" id="bSearch" class="b-search" placeholder="${T("게시글 검색…", "Search posts…", "Tìm bài viết…")}" value="${esc(bq)}">
      <div id="bList">${listHTML()}</div>
    </div>`;
    /* 한글 입력이 끊기지 않게 검색창은 다시 그리지 않고 목록만 바꿈 */
    const sb = $("bSearch"); sb.oninput = () => { bq = sb.value; $("bList").innerHTML = listHTML(); };
  }
  async function viewPost(id) {
    const logged = !!Session.get();
    if (id === "new") {
      if (!logged) { location.hash = "#/login"; return; }
      app().innerHTML = boardHead() + `<form class="panel" id="bf" novalidate><h2>${T("글쓰기", "New post", "Viết bài")}</h2>
        <div class="field"><label for="bTitle">${T("제목", "Title", "Tiêu đề")}</label><input id="bTitle" type="text" maxlength="100"></div>
        <div class="field" style="margin-top:12px"><label for="bBody">${T("내용", "Content", "Nội dung")}</label><textarea id="bBody" rows="6" maxlength="3000"></textarea>
          <span class="hint">${T("게시판 글은 누구나 볼 수 있어요. 이메일 같은 개인정보는 적지 마세요.", "Posts are public. Don't include personal details such as your email.", "Bài viết công khai. Đừng ghi thông tin cá nhân như email.")}</span></div>
        <div class="actions" style="margin-top:14px"><button class="btn btn-pri" type="submit" id="bBtn">${T("등록", "Post", "Đăng")}</button><a class="btn btn-line" href="#/board">${T("취소", "Cancel", "Hủy")}</a></div>
        <div class="msg" id="bMsg" role="status" tabindex="-1"></div></form>`;
      $("bf").onsubmit = async ev => {
        ev.preventDefault();
        if (!$("bTitle").value.trim() || !$("bBody").value.trim()) return showMsg($("bMsg"), "err", T("제목과 내용을 적어 주세요.", "Enter a title and content.", "Nhập tiêu đề và nội dung."));
        $("bBtn").disabled = true;
        const r = await api("boardPost", { title: $("bTitle").value, body: $("bBody").value });
        if (!r.ok) { $("bBtn").disabled = false; return showMsg($("bMsg"), "err", errText(r.error)); }
        if (r.post) POSTS[r.id] = r.post; location.hash = "#/board/" + r.id;
      };
      return;
    }
    app().innerHTML = `<div class="card pad"><p class="muted">${T("불러오는 중…", "Loading…", "Đang tải…")}</p></div>`;
    if (POSTS[id]) { renderPost(POSTS[id]); const my0 = SEQ; api("boardGet", { id }).then(r => { if (my0 !== SEQ || !r.ok || busyTyping()) return; POSTS[id] = r.post; savePosts(); renderPost(r.post); }); return; }
    const my = SEQ; const r = await api("boardGet", { id }); if (my !== SEQ) return; if (r.ok) { POSTS[id] = r.post; savePosts(); }
    if (!r.ok) { app().innerHTML = boardHead() + `<div class="panel"><p class="empty">${T("글을 찾지 못했어요.", "Post not found.", "Không tìm thấy bài viết.")}</p><a class="linkish" href="#/board">${T("목록으로", "Back to list", "Về danh sách")}</a></div>`; return; }
    renderPost(r.post);
  }
  function renderPost(x) {
    const logged = !!Session.get();
    app().innerHTML = `<div class="panel post">
      <a class="linkish back" href="#/board">← ${T("목록", "All posts", "Tất cả bài viết")}</a>
      <div class="b-tags" style="margin-top:14px">${x.notice ? `<span class="tag-notice">${T("공지", "Notice", "Thông báo")}</span>` : `<span class="tag-gen">${T("일반", "General", "Chung")}</span>`}</div>
      <h1 class="post-t">${esc(x.title)}</h1>
      <div class="post-by">${av(x.author, x.notice)}<span><b>${esc(x.author)}</b><span class="b-meta">${when(x.at)}</span></span>
        ${x.mine ? `<button class="linkish quiet" type="button" id="pDel">${T("삭제", "Delete", "Xóa")}</button>` : ""}</div>
      <div class="post-body">${esc(x.body)}</div>
      <h2 class="c-h">${T("댓글", "Comments", "Bình luận")} ${x.comments.length}</h2>
      <ul class="c-list">${x.comments.map(c => `<li>${av(c.author, c.staff)}<div><span class="c-by"><b>${esc(c.author)}</b> <span class="b-meta">${ago(c.at)}</span>
        ${c.mine ? `<button class="linkish quiet" type="button" data-cdel="${c.id}">${T("삭제", "Delete", "Xóa")}</button>` : ""}</span><p>${esc(c.body)}</p></div></li>`).join("")}</ul>
      ${logged ? `<form id="cf" class="c-form" novalidate><textarea id="cBody" rows="2" maxlength="2000" placeholder="${T("댓글을 입력하세요", "Write a comment", "Viết bình luận")}"></textarea><button class="btn btn-pri btn-sm" type="submit">${T("등록", "Post", "Đăng")}</button></form>`
        : `<p class="muted sm"><a class="linkish" href="#/login">${T("로그인", "Log in", "Đăng nhập")}</a> ${T("하면 댓글을 달 수 있어요.", "to comment.", "để bình luận.")}</p>`}
      <div class="msg" id="cMsg" role="status" tabindex="-1"></div></div>`;
    const cf = $("cf");
    if (cf) cf.onsubmit = async ev => {
      ev.preventDefault();
      if (!$("cBody").value.trim()) return $("cBody").focus();
      const r = await api("boardComment", { id: x.id, body: $("cBody").value });
      if (!r.ok) return showMsg($("cMsg"), "err", errText(r.error));
      POSTS[x.id] = r.post; savePosts(); renderPost(r.post);
    };
    app().querySelectorAll("[data-cdel]").forEach(b => b.onclick = async () => { const r = await api("commentDelete", { id: b.dataset.cdel }); if (r.ok) { POSTS[x.id] = r.post; savePosts(); renderPost(r.post); } });
    const pd = $("pDel"); if (pd) pd.onclick = async () => { const r = await api("boardDelete", { id: x.id }); if (r.ok) { if (BOARD) gotBoard(BOARD.filter(z => z.id !== x.id)); delete POSTS[x.id]; savePosts(); location.hash = "#/board"; } };
  }

  /* ---------- 라우터 ---------- */
  async function refreshBg(kind) {
    const my = SEQ;
    const r = await api(kind === "board" ? "boardList" : "dash"); if (my !== SEQ || !r.ok) return;
    if (kind === "board") { gotBoard(r.posts); if (!busyTyping() && !(location.hash.split("/")[2])) viewBoard(false); return; }
    if (kind === "admin") { if (r.user && r.user.role !== "admin") return; A = r; Keep.set("admin", r); if (!busyTyping()) viewAdmin(false); return; }
    if (r.user) ME = r.user; D = r; Keep.set("my", r); if (!busyTyping()) viewMy(false, "submit");
  }
  /* 보관된 데이터가 있으면 먼저 그리고, 최신 데이터는 뒤에서 받아 옴 */
  const fast = (has, draw, kind, full) => () => { if (has() && Session.get()) { draw(); refreshBg(kind); } else full(); };
  const VIEWS = { apply: viewClosed, teams: viewTeams, online: () => { viewOnline(); if (window.maybeGuide) window.maybeGuide(); }, scoring: viewScoring, awards: viewAwards, excursion: viewExcursion, booklet: viewBooklet, login: viewLogin, my: fast(() => ME && D, () => viewMy(false, "submit"), "my", () => viewMy(true, "submit")),
    team: fast(() => ME && D, () => viewMy(false, "submit"), "my", () => viewMy(true, "submit")),
    submit: fast(() => ME && D, () => viewMy(false, "submit"), "my", () => viewMy(true, "submit")),
    admin: fast(() => A, () => viewAdmin(false), "admin", () => viewAdmin(true)),
    review: () => { tab = "teams"; fast(() => A, () => viewAdmin(false), "admin", () => viewAdmin(true))(); },
    board: () => { const id = (location.hash.split("/")[2] || "").split("?")[0]; if (!id && BOARD) { viewBoard(false); refreshBg("board"); } else viewBoard(true); } };
  const RERENDER = { apply: viewClosed, teams: viewTeams, online: viewOnline, scoring: viewScoring, awards: viewAwards, excursion: viewExcursion, booklet: viewBooklet, login: viewLogin, my: () => ME && D ? viewMy(false, "submit") : viewMy(true, "submit"), team: () => ME && D ? viewMy(false, "submit") : viewMy(true, "submit"), submit: () => ME && D ? viewMy(false, "submit") : viewMy(true, "submit"), admin: () => A ? viewAdmin(false) : viewAdmin(true), review: () => A ? viewAdmin(false) : viewAdmin(true), board: () => viewBoard(!BOARD) };
  let current = "";
  function route() {
    const h = location.hash, name = h.startsWith("#/") ? h.slice(2).split(/[?/]/)[0] : "";
    const isView = !!VIEWS[name];
    home().hidden = isView; app().hidden = !isView;
    const hb = document.getElementById("heroBand"); if (hb) hb.hidden = isView;
    setTimeout(syncTop, 0);
    document.body.classList.toggle("photo-top", !isView);
    syncTop();
    document.querySelectorAll("#nav a").forEach(a => a.removeAttribute("aria-current"));
    document.querySelectorAll(".side-nav .item, .stepper a").forEach(a => a.classList.remove("on"));
    if (isView) { const si = document.querySelector(`.side-nav .item[href="#/${name === "login" ? "my" : name}"]`); if (si) si.classList.add("on"); }
    current = isView ? name : ""; SEQ++;
    if (isView) {
      const navA = document.querySelector(`#nav a[href="#/${name}"]`) || (name === "admin" ? document.querySelector('#nav a[href="#/my"]') : null);
      if (navA) navA.setAttribute("aria-current", "page");
      if (name !== "my") ME = name === "admin" ? ME : ME; // keep cache
      VIEWS[name](); window.scrollTo(0, 0);
      document.title = { apply: T("참가 신청", "Apply", "Đăng ký"), teams: T("참가팀", "Teams", "Các đội"), online: T("팀 리그", "Team League", "Giải đấu nhóm"), scoring: T(...SOON.scoring), excursion: T(...SOON.excursion), awards: T("수상팀", "Winners", "Đội đoạt giải"), booklet: T(...SOON.booklet), login: T("로그인", "Log in", "Đăng nhập"), my: T("내 페이지", "My page", "Trang của tôi"), team: T("팀빌딩", "Team building", "Lập đội"), submit: T("최종결과물 제출", "Final submission", "Nộp bài cuối"), review: T("최종결과물 조회", "Final submissions", "Xem bài nộp"), admin: T("운영 관리", "Admin", "Quản trị"), board: T("게시판", "Q&A board", "Hỏi đáp") }[name] + " | Co-Lab 2026";
    } else {
      document.title = T("Global Co-Lab 넷제로 해커톤 2026", "Global Co-Lab Net-Zero Hackathon 2026", "Hackathon Net-Zero Global Co-Lab 2026");
      const id = h.replace(/^#\/?/, "");
      const el = id && document.getElementById(id);
      if (el) { const sec = el.closest(".isec"); if (sec && sec.classList.contains("closed")) sec.querySelector(".sec-head").click(); setTimeout(() => el.scrollIntoView(), 0); }
      else if (h === "#/" || h === "#" || h === "") window.scrollTo(0, 0);
    }
  }
  /* 메인 사진 위에서만 머리말을 어두운 유리로, 내려가면 흰색으로 */
  function syncTop() {
    const hero = document.getElementById("heroBand"), onHome = !home().hidden;
    document.body.classList.toggle("over-photo", !!(onHome && hero && !hero.hidden && window.scrollY < hero.offsetHeight - 70));
  }
  window.addEventListener("scroll", syncTop, { passive: true });
  document.addEventListener("sessionchange", () => { ME = null; D = null; A = null; sel = null; });
  window.addEventListener("hashchange", route);
  document.addEventListener("DOMContentLoaded", route);
  document.addEventListener("langchange", () => { if (current) RERENDER[current](); });
})();
