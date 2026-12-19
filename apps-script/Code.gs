/* ===== 아래 CORE 부분은 assets/core.js 와 같은 코드입니다 (수정은 core.js에서 하고 다시 합치세요) ===== */
/* =========================================================
   핵심 처리 로직 — 브라우저(데모 모드)와 Apps Script(실제 운영)가 같은 코드를 씁니다.
   저장소(db)와 메일·파일·암호화 함수(cfg)만 바꿔 끼웁니다.
   db : { all(table) -> [row], add(table, row), patch(table, keyField, keyVal, patchObj) }
   cfg: { adminEmails, criteria{id:max}, stages[], linkOnly[], maxFileMB, teamMax,
          saveFile(teamId, stage, name, mime, b64) -> {url,size},
          sendCode(email, code, lang), hash(text) -> text, random(len, chars) -> text, exposeCode }
   로그인: 비밀번호 없이, 승인된 이메일로 6자리 인증코드를 보내 확인합니다.
   ========================================================= */
var CORE = (function () {
  var ROLES = ["participant", "judge", "mentor"];
  var STATUSES = ["pending", "approved", "rejected"];
  var CODE_MIN = 10, SESSION_DAYS = 14, DAY_TRIES = 10;
  /* 올릴 수 있는 파일 종류 (발표자료·문서·영상·이미지·압축) */
  var FILE_MIME = { pdf: "application/pdf", ppt: "application/vnd.ms-powerpoint", pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    key: "application/octet-stream", doc: "application/msword", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    hwp: "application/octet-stream", hwpx: "application/octet-stream", xls: "application/vnd.ms-excel", xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    zip: "application/zip", mp4: "video/mp4", mov: "video/quicktime", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg" };
  var MAX_FILES_PER_STAGE = 30;

  function nowIso() { return new Date().toISOString(); }
  function later(min) { return new Date(Date.now() + min * 60000).toISOString(); }
  function str(v, max) { v = v == null ? "" : String(v).trim(); return max ? v.slice(0, max) : v; }
  function lower(v) { return str(v).toLowerCase(); }
  function err(code) { return { ok: false, error: code }; }
  function parse(s, d) { try { return s ? JSON.parse(s) : d; } catch (e) { return d; } }
  function validEmail(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e); }

  function make(db, cfg) {
    var admins = (cfg.adminEmails || []).map(lower);
    /* 운영자 이름·역할(PM, PL 등)과, 빼거나 바꿀 수 없는 기본 운영자 */
    var adminInfo = cfg.adminInfo || {}, owners = (cfg.ownerEmails || []).map(lower);
    var teamMax = cfg.teamMax || 4;

    function users() { return db.all("Users"); }
    function byEmail(e) { e = lower(e); return users().filter(function (u) { return lower(u.email) === e; })[0]; }
    function byUid(id) { return users().filter(function (u) { return u.uid === id; })[0]; }
    function pubUser(u) { return { uid: u.uid, email: u.email, name: u.name, nameEn: u.nameEn, school: u.school, role: u.role, interest: u.interest, status: u.status, teamId: u.teamId, createdAt: u.createdAt, decidedAt: u.decidedAt }; }
    function members(teamId) {
      return users().filter(function (u) { return teamId && u.teamId === teamId && u.status === "approved" && u.role === "participant"; })
        .map(function (u) { return { uid: u.uid, name: u.name, nameEn: u.nameEn, school: u.school }; });
    }
    function team(id, withCode) {
      var t = db.all("Teams").filter(function (x) { return x.teamId === id; })[0];
      if (!t) return null;
      var o = { teamId: t.teamId, teamName: t.teamName, title: t.title, leaderUid: t.leaderUid, leaderName: (byUid(t.leaderUid) || {}).name || "", members: members(t.teamId), createdAt: t.createdAt };
      return o;
    }
    function activeTeams(withCode) {
      return db.all("Teams").map(function (t) { return team(t.teamId, withCode); }).filter(function (t) { return t && t.members.length; });
    }
    function mask(n) { n = str(n); return n ? n.charAt(0) + "**" : ""; }
    /* 작성자 이름: 운영팀에게만 실제 이름·이메일, 나머지에게는 가린 이름 */
    function authorOf(uid, viewer) {
      var a = byUid(uid) || {};
      if (a.role === "admin") return "운영팀";
      return viewer && viewer.role === "admin" ? (a.name || "") + (a.email ? " · " + a.email : "") : mask(a.name);
    }
    function comments(postId, viewer) {
      return db.all("Comments").filter(function (c) { return c.postId === postId && c.status !== "deleted"; }).map(function (c) {
        var a = byUid(c.uid) || {};
        return { id: c.id, body: c.body, at: c.at, author: authorOf(c.uid, viewer), staff: a.role === "admin", mine: !!(viewer && (viewer.uid === c.uid || viewer.role === "admin")) };
      }).sort(function (x, y) { return x.at < y.at ? -1 : 1; });
    }
    function posts(viewer) {
      var cs = db.all("Comments").filter(function (c) { return c.status !== "deleted"; });
      return db.all("Posts").filter(function (x) { return x.status !== "deleted"; }).map(function (x) {
        var a = byUid(x.uid) || {};
        return { id: x.id, title: x.title, author: authorOf(x.uid, viewer), notice: a.role === "admin", at: x.at,
          comments: cs.filter(function (c) { return c.postId === x.id; }).length };
      }).sort(function (p1, p2) { return (p2.notice - p1.notice) || (p1.at < p2.at ? 1 : -1); });
    }
    function postDetail(id, viewer) {
      var x = db.all("Posts").filter(function (y) { return y.id === id && y.status !== "deleted"; })[0];
      if (!x) return null;
      var a = byUid(x.uid) || {};
      return { id: x.id, title: x.title, body: x.body, author: authorOf(x.uid, viewer), notice: a.role === "admin", at: x.at,
        mine: !!(viewer && (viewer.uid === x.uid || viewer.role === "admin")), comments: comments(x.id, viewer) };
    }
    function requests(filter) { return db.all("Requests").filter(filter); }
    /* 한 팀에 들어가면 다른 팀에 낸 합류 신청은 자동으로 닫음 */
    function closeMyRequests(uid, exceptId) {
      requests(function (r) { return r.uid === uid && r.status === "pending" && r.id !== exceptId; })
        .forEach(function (r) { db.patch("Requests", "id", r.id, { status: "cancelled", decidedAt: nowIso() }); });
    }
    function newUid() { return "u" + Date.now().toString(36) + cfg.random(4, "abcdefghijklmnopqrstuvwxyz0123456789"); }

    function filesFor(teamId) {
      return db.all("Files").filter(function (f) { return !teamId || f.teamId === teamId; })
        .map(function (f) { return { at: f.at, teamId: f.teamId, stage: f.stage, kind: f.kind, name: f.name, url: f.url, size: Number(f.size) || 0, by: (byUid(f.byUid) || {}).name || "" }; })
        .sort(function (a, b) { return a.at < b.at ? 1 : -1; });
    }
    function latestByStage(list) { var o = {}; list.forEach(function (f) { if (!o[f.stage]) o[f.stage] = f; }); return o; }
    function mentoring(filter) {
      return db.all("Mentoring").filter(filter).map(function (r) {
        return { id: r.id, at: r.at, teamId: r.teamId, mentorName: r.mentorName, mentorUid: r.mentorUid, date: r.date, mode: r.mode, content: r.content };
      }).sort(function (a, b) { return a.date === b.date ? (a.at < b.at ? 1 : -1) : (a.date < b.date ? 1 : -1); });
    }
    function results() {
      var sc = db.all("Scores"), keys = Object.keys(cfg.criteria);
      return activeTeams(false).map(function (t) {
        var rows = sc.filter(function (s) { return s.teamId === t.teamId; });
        var per = {}; keys.forEach(function (k) {
          var v = rows.map(function (r) { return Number(parse(r.scoresJson, {})[k]); }).filter(function (x) { return !isNaN(x); });
          per[k] = v.length ? v.reduce(function (a, b) { return a + b; }, 0) / v.length : null;
        });
        var tot = rows.map(function (r) { return Number(r.total); });
        return { teamId: t.teamId, teamName: t.teamName, title: t.title, judges: rows.length,
          avg: tot.length ? tot.reduce(function (a, b) { return a + b; }, 0) / tot.length : null, per: per,
          detail: rows.map(function (r) { return { judge: (byUid(r.judgeUid) || {}).name || r.judgeName, total: Number(r.total), comment: r.comment }; }) };
      }).sort(function (a, b) {
        /* 동점이면 Ⅱ 해커톤 결과 합 → 프로토타입 완성도 순 (cfg.tie) */
        var d = (b.avg == null ? -1 : b.avg) - (a.avg == null ? -1 : a.avg); if (d) return d;
        var tie = cfg.tie || {}, sum = function (x) { return (tie.group || []).reduce(function (s, k) { return s + (x.per[k] || 0); }, 0); };
        d = sum(b) - sum(a); if (d) return d;
        return (b.per[tie.last] || 0) - (a.per[tie.last] || 0);
      });
    }
    function sessionUser(token) {
      if (!token) return null;
      var h = cfg.hash("s:" + token), n = nowIso();
      var s = db.all("Sessions").filter(function (x) { return x.tokenHash === h && x.expiresAt > n; })[0];
      var u = s ? byUid(s.uid) : null;
      /* 운영자 목록에서 빠진 운영자는 기존 로그인도 바로 무효 */
      if (u && u.role === "admin" && admins.indexOf(lower(u.email)) < 0) return null;
      return u;
    }
    function ensureAdmin(email) {
      var u = byEmail(email);
      if (u || admins.indexOf(lower(email)) < 0) return u;
      u = { uid: newUid(), email: lower(email), name: "운영팀", nameEn: "Organiser", school: "", role: "admin", interest: "", status: "approved", teamId: "", createdAt: nowIso(), decidedAt: nowIso() };
      db.add("Users", u); return u;
    }

    /* dash 응답에 내 정보도 같이 담아 왕복을 한 번 줄임 */
    /* 왕복 횟수를 줄이려고, 로그인 직후와 운영자 작업 뒤에는 화면 데이터(dash)를 같은 응답에 담아 보냄 */
    var WITH_DASH = { verifyCode: 1, setStatus: 1, addPerson: 1, setMentorTeam: 1, adminAdd: 1, adminRemove: 1 };
    function withUser(out, token) { if (out && out.ok) { var u = sessionUser(token); if (u) out.user = pubUser(u); } return out; }
    return function (action, p) {
      var out = handle(action, p);
      if (action === "dash") return withUser(out, str((p || {}).token));
      if (WITH_DASH[action] && out && out.ok) {
        var tk = action === "verifyCode" ? out.token : str((p || {}).token);
        out.dash = withUser(handle("dash", { token: tk }), tk);
      }
      return out;
    };

    function handle(action, p) {
      p = p || {};

      /* ---------- 로그인 없이 쓰는 것 ---------- */
      if (action === "apply") {
        if (!cfg.applyOpen) return err("apply_closed"); /* 참가 신청은 마감 (팀 확정) */
        var role = str(p.role), email = lower(p.email);
        if (ROLES.indexOf(role) < 0 || !validEmail(email) || !str(p.name) || !str(p.school)) return err("bad_input");
        if (role === "participant" && !str(p.nameEn)) return err("bad_input");
        if (byEmail(email) || admins.indexOf(email) >= 0) return err("exists");
        db.add("Users", { uid: newUid(), email: email, name: str(p.name, 60), nameEn: str(p.nameEn, 80), school: str(p.school, 80), role: role,
          interest: role === "participant" ? str(p.interest, 20) : "", status: "pending", teamId: "", createdAt: nowIso(), decidedAt: "" });
        return { ok: true };
      }
      if (action === "requestCode") {
        var u = ensureAdmin(p.email);
        if (!u || (u.role === "admin" && admins.indexOf(lower(u.email)) < 0)) return err("no_application");
        if (u.status === "pending") return err("not_approved");
        if (u.status === "rejected") return err("rejected");
        var key = lower(u.email), prev = db.all("Codes").filter(function (c) { return c.email === key; })[0];
        if (prev && prev.sentAt && Date.now() - new Date(prev.sentAt).getTime() < 60000) return err("rate");
        /* 틀린 횟수는 코드를 다시 받아도 이어짐 (마지막 발송 뒤 24시간이 지나야 초기화) */
        var carry = prev && prev.sentAt && Date.now() - new Date(prev.sentAt).getTime() < 86400000 ? Number(prev.tries) || 0 : 0;
        if (carry >= DAY_TRIES) return err("too_many");
        var code = cfg.random(6, "0123456789");
        var row = { email: key, codeHash: cfg.hash("c:" + key + ":" + code), expiresAt: later(CODE_MIN), tries: carry, sentAt: nowIso() };
        if (prev) db.patch("Codes", "email", key, row); else db.add("Codes", row);
        cfg.sendCode(u.email, code, str(p.lang) || "ko");
        var out = { ok: true, minutes: CODE_MIN };
        if (cfg.exposeCode) out.demoCode = code;
        return out;
      }
      if (action === "verifyCode") {
        var em = lower(p.email), c = db.all("Codes").filter(function (x) { return x.email === em; })[0];
        if (!c || !c.codeHash) return err("bad_code");
        if (c.expiresAt < nowIso()) return err("code_expired");
        if (Number(c.tries) >= DAY_TRIES) return err("too_many");
        if (cfg.hash("c:" + em + ":" + str(p.code)) !== c.codeHash) { db.patch("Codes", "email", em, { tries: Number(c.tries) + 1 }); return err("bad_code"); }
        db.patch("Codes", "email", em, { codeHash: "", tries: 0 });
        var who = byEmail(em); if (!who || who.status !== "approved") return err("not_approved");
        var token = cfg.random(40, "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789");
        db.add("Sessions", { tokenHash: cfg.hash("s:" + token), uid: who.uid, expiresAt: later(SESSION_DAYS * 1440), createdAt: nowIso() });
        return { ok: true, token: token, user: pubUser(who) };
      }

      /* 게시판 목록은 누구나 볼 수 있음 (이름은 가림) */
      if (action === "boardList") return { ok: true, posts: posts(sessionUser(str(p.token))) };
      if (action === "boardGet") {
        var pd0 = postDetail(str(p.id), sessionUser(str(p.token)));
        return pd0 ? { ok: true, post: pd0 } : err("bad_input");
      }

      /* ---------- 여기부터는 로그인 필요 ---------- */
      var me = sessionUser(str(p.token));
      if (!me) return err("auth");
      if (me.status !== "approved") return err("not_approved");

      if (action === "logout") {
        db.patch("Sessions", "tokenHash", cfg.hash("s:" + str(p.token)), { expiresAt: nowIso() });
        return { ok: true };
      }
      if (action === "me") return { ok: true, user: pubUser(me), team: me.teamId ? team(me.teamId, true) : null };

      if (action === "dash") {
        if (me.role === "participant") return { ok: true, teamMax: teamMax, team: me.teamId ? team(me.teamId) : null,
          openTeams: me.teamId ? [] : activeTeams().filter(function (t) { return t.members.length < teamMax; }).map(function (t) {
            t.members = t.members.map(function (m) { return { name: m.name, nameEn: m.nameEn, school: m.school }; }); return t; }),
          myRequests: requests(function (r) { return r.uid === me.uid && r.status === "pending"; }).map(function (r) { return r.teamId; }),
          incoming: me.teamId && team(me.teamId).leaderUid === me.uid ? requests(function (r) { return r.teamId === me.teamId && r.status === "pending"; }).map(function (r) {
            var u = byUid(r.uid) || {}; return { id: r.id, name: u.name, nameEn: u.nameEn, school: u.school, interest: u.interest, message: r.message, at: r.at }; }) : [],
          files: me.teamId ? filesFor(me.teamId) : [], mentoring: me.teamId ? mentoring(function (r) { return r.teamId === me.teamId; }).map(function (r) { delete r.mentorUid; return r; }) : [] };
        if (me.role === "mentor") return { ok: true, teams: activeTeams(false).filter(function (t) { return !me.teamId || t.teamId === me.teamId; }), records: mentoring(function (r) { return r.mentorUid === me.uid; }) };
        if (me.role === "judge") {
          var mine = {}; db.all("Scores").forEach(function (s) { if (s.judgeUid === me.uid) mine[s.teamId] = { scores: parse(s.scoresJson, {}), comment: s.comment, at: s.at }; });
          return { ok: true, scores: mine, teams: activeTeams(false).map(function (t) { t.files = latestByStage(filesFor(t.teamId)); return t; }) };
        }
        if (me.role === "admin") return { ok: true, admins: admins.map(function (e) { var x = adminInfo[e] || {}; return { email: e, name: x.name || "", title: x.title || "", owner: owners.indexOf(e) >= 0, me: e === lower(me.email) }; }), users: users().map(pubUser), teams: activeTeams(true), files: filesFor(""),
          mentoring: mentoring(function () { return true; }), results: results() };
        return err("forbidden");
      }

      /* 팀: 팀장이 팀을 만들고, 팀원은 원하는 팀에 합류 신청 → 팀장이 수락 (참가자) */
      if (["teamCreate", "joinRequest", "joinCancel", "joinDecide", "teamLeave", "teamEdit"].indexOf(action) >= 0) {
        if (me.role !== "participant") return err("forbidden");
        if (!cfg.teamsOpen) return err("teams_locked"); /* 팀은 확정됨: 바꾸려면 운영팀에 문의 */
        if (action === "teamCreate") {
          if (me.teamId) return err("has_team");
          if (!str(p.teamName) || !str(p.title)) return err("bad_input");
          var n = db.all("Teams").length + 1, id = "T" + (n < 10 ? "0" + n : n);
          db.add("Teams", { teamId: id, teamName: str(p.teamName, 60), title: str(p.title, 120), inviteCode: "", leaderUid: me.uid, createdAt: nowIso() });
          db.patch("Users", "uid", me.uid, { teamId: id });
          closeMyRequests(me.uid, "");
          return { ok: true };
        }
        if (action === "joinRequest") {
          if (me.teamId) return err("has_team");
          var tj = team(str(p.teamId));
          if (!tj || !tj.members.length) return err("bad_input");
          if (tj.members.length >= teamMax) return err("team_full");
          if (requests(function (r) { return r.uid === me.uid && r.teamId === tj.teamId && r.status === "pending"; }).length) return err("already_requested");
          db.add("Requests", { id: "R" + Date.now().toString(36) + cfg.random(3, "0123456789"), teamId: tj.teamId, uid: me.uid, message: str(p.message, 300), status: "pending", at: nowIso(), decidedAt: "" });
          return { ok: true };
        }
        if (action === "joinCancel") {
          requests(function (r) { return r.uid === me.uid && r.teamId === str(p.teamId) && r.status === "pending"; })
            .forEach(function (r) { db.patch("Requests", "id", r.id, { status: "cancelled", decidedAt: nowIso() }); });
          return { ok: true };
        }
        if (!me.teamId) return err("no_team");
        var cur = team(me.teamId);
        if (action === "joinDecide") {
          if (cur.leaderUid !== me.uid) return err("leader_only");
          var rq = requests(function (r) { return r.id === str(p.id) && r.teamId === me.teamId && r.status === "pending"; })[0];
          if (!rq) return err("bad_input");
          if (!p.accept) { db.patch("Requests", "id", rq.id, { status: "declined", decidedAt: nowIso() }); return { ok: true }; }
          var who2 = byUid(rq.uid);
          if (!who2 || who2.status !== "approved" || who2.teamId) { db.patch("Requests", "id", rq.id, { status: "cancelled", decidedAt: nowIso() }); return err("gone"); }
          if (cur.members.length >= teamMax) return err("team_full");
          db.patch("Users", "uid", who2.uid, { teamId: me.teamId });
          db.patch("Requests", "id", rq.id, { status: "accepted", decidedAt: nowIso() });
          closeMyRequests(who2.uid, rq.id);
          return { ok: true };
        }
        if (action === "teamEdit") {
          if (cur.leaderUid !== me.uid) return err("leader_only");
          if (!str(p.teamName) || !str(p.title)) return err("bad_input");
          db.patch("Teams", "teamId", me.teamId, { teamName: str(p.teamName, 60), title: str(p.title, 120) });
          return { ok: true };
        }
        db.patch("Users", "uid", me.uid, { teamId: "" });
        if (cur.leaderUid === me.uid) {
          var next = cur.members.filter(function (m) { return m.uid !== me.uid; })[0];
          db.patch("Teams", "teamId", me.teamId, { leaderUid: next ? next.uid : "" });
        }
        return { ok: true };
      }

      if (action === "boardPost") {
        var title = str(p.title, 100), body = str(p.body, 3000);
        if (!title || !body) return err("bad_input");
        var pid = "P" + Date.now().toString(36) + cfg.random(3, "0123456789");
        db.add("Posts", { id: pid, uid: me.uid, title: title, body: body, at: nowIso(), status: "open" });
        return { ok: true, id: pid, post: postDetail(pid, me) };
      }
      if (action === "boardComment") {
        var cb = str(p.body, 2000), pc = postDetail(str(p.id), me);
        if (!pc || !cb) return err("bad_input");
        db.add("Comments", { id: "C" + Date.now().toString(36) + cfg.random(3, "0123456789"), postId: pc.id, uid: me.uid, body: cb, at: nowIso(), status: "open" });
        return { ok: true, post: postDetail(pc.id, me) };
      }
      if (action === "boardDelete") {
        var pd = db.all("Posts").filter(function (x) { return x.id === str(p.id); })[0];
        if (!pd || (pd.uid !== me.uid && me.role !== "admin")) return err("forbidden");
        db.patch("Posts", "id", pd.id, { status: "deleted" });
        return { ok: true };
      }
      if (action === "commentDelete") {
        var cd = db.all("Comments").filter(function (x) { return x.id === str(p.id); })[0];
        if (!cd || (cd.uid !== me.uid && me.role !== "admin")) return err("forbidden");
        db.patch("Comments", "id", cd.id, { status: "deleted" });
        return { ok: true, post: postDetail(cd.postId, me) };
      }

      if (action === "upload") {
        if (me.role !== "participant") return err("forbidden");
        if (!me.teamId) return err("no_team");
        var stage = str(p.stage);
        if ((cfg.stages || []).indexOf(stage) < 0) return err("bad_input");
        /* 마감(한국 시간 그날 23:59:59) 뒤에는 제출 불가 */
        var due = (cfg.stageDue || {})[stage];
        if (due && Date.now() > new Date(due + "T23:59:59+09:00").getTime()) return err("closed");
        if (filesFor(me.teamId).filter(function (x) { return x.stage === stage; }).length >= MAX_FILES_PER_STAGE) return err("too_many_files");
        var f = { at: nowIso(), teamId: me.teamId, stage: stage, kind: "", name: "", url: "", size: 0, byUid: me.uid };
        if (p.link) {
          var l = str(p.link, 500); if (!/^https?:\/\//i.test(l)) return err("bad_link");
          f.kind = "link"; f.name = l; f.url = l;
        } else {
          if ((cfg.linkOnly || []).indexOf(stage) >= 0) return err("bad_input");
          var b = str(p.data); if (!b) return err("bad_input");
          var fname = str(p.fileName, 150), ext = (fname.match(/\.([A-Za-z0-9]+)$/) || [])[1];
          if (!ext || !FILE_MIME[ext.toLowerCase()]) return err("bad_type");
          if (b.length * 0.75 > (cfg.maxFileMB || 20) * 1048576) return err("too_big");
          var saved = cfg.saveFile(me.teamId, stage, fname, FILE_MIME[ext.toLowerCase()], b); /* 파일 종류는 확장자로 정함 */
          f.kind = "file"; f.name = str(p.fileName, 150); f.url = saved.url; f.size = saved.size;
        }
        db.add("Files", f);
        return { ok: true, files: filesFor(me.teamId) };
      }

      if (action === "mentorSave") {
        if (me.role !== "mentor") return err("forbidden");
        var tid = str(p.teamId); if (!team(tid) || !members(tid).length) return err("bad_input");
        if (me.teamId && tid !== me.teamId) return err("forbidden"); /* 담당 팀만 기록 */
        var content = str(p.content, 3000), date = str(p.date, 10), mode = str(p.mode);
        if (!content || !/^\d{4}-\d{2}-\d{2}$/.test(date) || ["online", "offline"].indexOf(mode) < 0) return err("bad_input");
        db.add("Mentoring", { id: "M" + Date.now().toString(36) + cfg.random(3, "0123456789"), at: nowIso(), mentorUid: me.uid, mentorName: me.name, teamId: tid, date: date, mode: mode, content: content });
        return { ok: true, records: mentoring(function (r) { return r.mentorUid === me.uid; }) };
      }

      if (action === "scoreSave") {
        if (me.role !== "judge") return err("forbidden");
        var st = str(p.teamId); if (!team(st) || !members(st).length) return err("bad_input");
        var s = p.scores || {}, clean = {}, total = 0, keys = Object.keys(cfg.criteria);
        for (var i = 0; i < keys.length; i++) {
          var k = keys[i], v = Number(s[k]);
          if (s[k] === "" || s[k] == null || isNaN(v) || v < 0 || v > cfg.criteria[k] || Math.round(v) !== v) return err("bad_score");
          clean[k] = v; total += v;
        }
        var sk = me.uid + "|" + st, rec = { key: sk, judgeUid: me.uid, judgeName: me.name, teamId: st, scoresJson: JSON.stringify(clean), total: total, comment: str(p.comment, 2000), at: nowIso() };
        if (db.all("Scores").some(function (x) { return x.key === sk; })) db.patch("Scores", "key", sk, rec); else db.add("Scores", rec);
        return { ok: true, total: total };
      }

      /* 운영자 추가·삭제 (운영자 이메일 목록은 서버 설정에 저장) */
      if (action === "adminAdd" || action === "adminRemove") {
        if (me.role !== "admin") return err("forbidden");
        if (typeof cfg.saveAdmins !== "function") return err("bad_input");
        var ae = lower(str(p.email, 120));
        if (!validEmail(ae)) return err("bad_input");
        if (action === "adminAdd") {
          if (admins.indexOf(ae) >= 0) return err("exists");
          var other = byEmail(ae); if (other && other.role !== "admin") return err("exists");
          if (!str(p.name)) return err("bad_input");
          admins.push(ae); adminInfo[ae] = { name: str(p.name, 60), title: str(p.title, 30) };
        } else {
          if (owners.indexOf(ae) >= 0 || ae === lower(me.email) || admins.length < 2) return err("forbidden");
          var k = admins.indexOf(ae); if (k < 0) return err("not_found"); admins.splice(k, 1); delete adminInfo[ae];
          var gone = byEmail(ae);
          if (gone) db.all("Sessions").forEach(function (x) { if (x.uid === gone.uid && x.expiresAt > nowIso()) db.patch("Sessions", "tokenHash", x.tokenHash, { expiresAt: nowIso() }); });
        }
        cfg.saveAdmins(admins.slice(), adminInfo);
        return { ok: true };
      }
      /* 운영자가 멘토·심사위원을 바로 등록 (신청 마감 후용) */
      if (action === "addPerson") {
        if (me.role !== "admin") return err("forbidden");
        var role2 = str(p.role), em2 = lower(str(p.email, 120));
        if (["mentor", "judge"].indexOf(role2) < 0 || !validEmail(em2) || !str(p.name)) return err("bad_input");
        if (byEmail(em2) || admins.indexOf(em2) >= 0) return err("exists");
        var mt = role2 === "mentor" ? str(p.teamId) : ""; if (mt && !team(mt)) return err("bad_input");
        db.add("Users", { uid: newUid(), email: em2, name: str(p.name, 60), nameEn: str(p.nameEn, 80), school: str(p.org, 80), role: role2,
          interest: "", status: "approved", teamId: mt, createdAt: nowIso(), decidedAt: nowIso() });
        return { ok: true };
      }
      /* 멘토 담당 팀 바꾸기 (운영자) */
      if (action === "setMentorTeam") {
        if (me.role !== "admin") return err("forbidden");
        var mu = users().filter(function (u) { return u.uid === str(p.uid); })[0], nt = str(p.teamId);
        if (!mu || mu.role !== "mentor" || (nt && !team(nt))) return err("bad_input");
        db.patch("Users", "uid", mu.uid, { teamId: nt });
        return { ok: true };
      }
      if (action === "setStatus") {
        if (me.role !== "admin") return err("forbidden");
        var target = byUid(str(p.uid)), ns = str(p.status);
        if (!target || target.role === "admin" || STATUSES.indexOf(ns) < 0) return err("bad_input");
        var patch = { status: ns, decidedAt: nowIso() };
        if (ns !== "approved") {
          if (target.teamId && target.role === "participant") {
            patch.teamId = "";
            var tt = team(target.teamId);
            if (tt && tt.leaderUid === target.uid) {
              var nx = tt.members.filter(function (m) { return m.uid !== target.uid; })[0];
              db.patch("Teams", "teamId", target.teamId, { leaderUid: nx ? nx.uid : "" });
            }
          }
          closeMyRequests(target.uid, "");
        }
        db.patch("Users", "uid", target.uid, patch);
        return { ok: true };
      }
      return err("unknown");
    };
  }

  /* 시트 탭과 열 순서 (Apps Script setup()과 데모 저장소가 함께 씀) */
  var TABLES = {
    Users: ["uid", "email", "name", "nameEn", "school", "role", "interest", "status", "teamId", "createdAt", "decidedAt"],
    Teams: ["teamId", "teamName", "title", "inviteCode", "leaderUid", "createdAt"],
    Files: ["at", "teamId", "stage", "kind", "name", "url", "size", "byUid"],
    Mentoring: ["id", "at", "mentorUid", "mentorName", "teamId", "date", "mode", "content"],
    Scores: ["key", "judgeUid", "judgeName", "teamId", "scoresJson", "total", "comment", "at"],
    Requests: ["id", "teamId", "uid", "message", "status", "at", "decidedAt"],
    Posts: ["id", "uid", "title", "body", "at", "status"],
    Comments: ["id", "postId", "uid", "body", "at", "status"],
    Codes: ["email", "codeHash", "expiresAt", "tries", "sentAt"],
    Sessions: ["tokenHash", "uid", "expiresAt", "createdAt"]
  };
  return { make: make, TABLES: TABLES };
})();

/* =========================================================
   Co-Lab 2026 서버 (Google Apps Script) — 신청·로그인(이메일 인증코드)·팀·제출·멘토링·심사
   데이터는 이 스프레드시트에, 제출 파일은 드라이브 폴더에 저장됩니다.

   스크립트 속성 (프로젝트 설정 → 스크립트 속성):
     ADMIN_EMAILS  운영팀 이메일, 여러 개면 쉼표로 구분 (이 이메일은 신청 없이 바로 로그인 = 관리자)
     FOLDER_ID     (선택) 제출 파일을 모을 드라이브 폴더 ID. 비우면 자동으로 만듭니다.
   ========================================================= */

/* 홈페이지 assets/config.js 와 똑같이 맞춰 주세요 */
var CRITERIA = { tb: 10, pre: 15, comm: 5, prob: 10, crea: 15, tech: 20, feas: 10, pres: 5, collab: 10 };
var TIE = { group: ["prob", "crea", "tech", "feas", "pres"], last: "tech" };  /* 동점 시: Ⅱ 해커톤 결과 합 → 프로토타입 완성도 */
var STAGES = ["final"];
var STAGE_DUE = { final: "2026-12-28" }; /* 한국 시간 기준 마감일 */
var LINK_ONLY = [];
var MAX_FILE_MB = 20;
var TEAM_MAX = 6;

/* 시트에 묶이지 않은(독립) 스크립트면 시트 ID를 적어 주세요. */
var SHEET_ID = "";
var SS_ = null;
function ss_() { return SS_ || (SS_ = SHEET_ID ? SpreadsheetApp.openById(SHEET_ID) : SpreadsheetApp.getActive()); }
function prop_(k) { return PropertiesService.getScriptProperties().getProperty(k) || ""; }

/* 처음 한 번 실행: 시트 탭과 머리글을 만듭니다. */
function setup() {
  var ss = ss_();
  Object.keys(CORE.TABLES).forEach(function (name) {
    var sh = ss.getSheetByName(name) || ss.insertSheet(name), cols = CORE.TABLES[name];
    sh.getRange(1, 1, 1, cols.length).setValues([cols]).setFontWeight("bold");
    sh.setFrozenRows(1);
    sh.getRange(1, 1, sh.getMaxRows(), cols.length).setNumberFormat("@");
  });
  ["Codes", "Sessions"].forEach(function (n) { ss.getSheetByName(n).hideSheet(); }); // 로그인용 내부 탭
  var first = ss.getSheetByName("Sheet1") || ss.getSheetByName("시트1");
  if (first && first.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(first);
}

/* 시트를 표처럼 쓰는 저장소 */
var memo_ = {}, sheets_ = {};
/* 표 내용을 잠깐(5분) 캐시에 두어 시트 읽기를 줄임. 쓰면 바로 지움 */
var CACHE_SEC = 300;
function cache_() { return CacheService.getScriptCache(); }
function clean_(v) { if (v == null) return ""; if (typeof v === "string" && /^[=+\-@]/.test(v)) return "'" + v; return v; }
var sheetDB = {
  sh: function (t) { return sheets_[t] || (sheets_[t] = ss_().getSheetByName(t)); },
  all: function (t) {
    if (!memo_[t]) {
      var hit = null;
      try { hit = cache_().get("t:" + t); } catch (e) {}
      if (hit) memo_[t] = JSON.parse(hit);
      else {
        var v = this.sh(t).getDataRange().getValues(), h = v.shift() || [];
        memo_[t] = v.filter(function (r) { return r.join("") !== ""; }).map(function (r) {
          var o = {}; h.forEach(function (k, i) { o[k] = r[i] instanceof Date ? r[i].toISOString() : String(r[i]); }); return o; });
        try { var j = JSON.stringify(memo_[t]); if (j.length < 90000) cache_().put("t:" + t, j, CACHE_SEC); } catch (e) {}
      }
    }
    return memo_[t].map(function (o) { return Object.assign({}, o); });
  },
  drop: function (t) { delete memo_[t]; try { cache_().remove("t:" + t); } catch (e) {} },
  add: function (t, o) { this.sh(t).appendRow(CORE.TABLES[t].map(function (k) { return clean_(o[k]); })); this.drop(t); },
  patch: function (t, kf, kv, p) {
    var sh = this.sh(t), cols = CORE.TABLES[t], v = sh.getDataRange().getValues(), ki = cols.indexOf(kf);
    for (var r = 1; r < v.length; r++) if (String(v[r][ki]) === kv) {
      cols.forEach(function (k, i) { if (k in p) sh.getRange(r + 1, i + 1).setValue(clean_(p[k])); });
      break;
    }
    this.drop(t);
  }
};

function hash_(s) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s + "|" + prop_("SALT"), Utilities.Charset.UTF_8)
    .map(function (b) { return ((b + 256) % 256).toString(16).padStart(2, "0"); }).join("");
}
function random_(len, chars) {
  var out = "";
  while (out.length < len) {
    var hex = Utilities.getUuid().replace(/-/g, "");
    for (var i = 0; i + 1 < hex.length && out.length < len; i += 2) {
      var n = parseInt(hex.substr(i, 2), 16);
      if (n < 256 - (256 % chars.length)) out += chars[n % chars.length];
    }
  }
  return out;
}
function sendCode_(email, code, lang) {
  var subj = { ko: "[Co-Lab 2026] 로그인 인증코드", vi: "[Co-Lab 2026] Mã đăng nhập", en: "[Co-Lab 2026] Your login code" }[lang] || "[Co-Lab 2026] 로그인 인증코드 / Login code";
  var body = "인증코드 / Mã xác nhận / Code: " + code + "\n\n" +
    "10분 안에 입력해 주세요. 요청한 적이 없다면 이 메일은 무시하세요.\n" +
    "Nhập trong 10 phút. Nếu bạn không yêu cầu, hãy bỏ qua email này.\n" +
    "Enter it within 10 minutes. If you didn't ask for it, ignore this email.";
  /* 학교 도메인(stu.jejunu.ac.kr)은 DKIM 서명이 없어 Gmail이 막음 → 개인 Gmail 계정의 발송기(별도 Apps Script 웹 앱)로 보냄.
     스크립트 속성 MAILER_URL, MAILER_SECRET 이 있으면 발송기 사용, 없거나 실패하면 이 계정에서 직접 보냄 */
  var pr = PropertiesService.getScriptProperties(), url = pr.getProperty("MAILER_URL"), key = pr.getProperty("MAILER_SECRET");
  if (url && key) {
    try {
      var res = UrlFetchApp.fetch(url, { method: "post", contentType: "text/plain", muteHttpExceptions: true, followRedirects: true,
        payload: JSON.stringify({ secret: key, to: email, subject: subj, body: body }) });
      var j = JSON.parse(res.getContentText() || "{}");
      if (j.ok) return;
      console.warn("mailer failed: " + res.getContentText());
    } catch (e) { console.warn("mailer error: " + e); }
  }
  MailApp.sendEmail({ to: email, subject: subj, body: body, name: "Co-Lab 2026" });
}
function folder_(teamId) {
  var id = prop_("FOLDER_ID"), root;
  if (id) root = DriveApp.getFolderById(id);
  else { root = DriveApp.createFolder("Co-Lab 2026 제출물"); PropertiesService.getScriptProperties().setProperty("FOLDER_ID", root.getId()); }
  var it = root.getFoldersByName(teamId);
  return it.hasNext() ? it.next() : root.createFolder(teamId);
}
function saveFile_(teamId, stage, name, mime, b64) {
  var blob = Utilities.newBlob(Utilities.base64Decode(b64), mime || "application/octet-stream", stage + "_" + name);
  var f = folder_(teamId).createFile(blob);
  try { f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (e) { /* 학교 계정 정책으로 막히면 운영팀만 열람 */ }
  return { url: f.getUrl(), size: f.getSize() };
}

function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function doGet() { return json_({ ok: true, service: "Co-Lab 2026" }); }

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    if (!prop_("SALT")) PropertiesService.getScriptProperties().setProperty("SALT", Utilities.getUuid());
    var p = JSON.parse(e.postData.contents || "{}");
    var READ = { boardList: 1, boardGet: 1, me: 1, dash: 1 };
    if (!READ[p.action]) lock.waitLock(20000);
    memo_ = {};
    /* 캐시에 있는 표를 한 번에 꺼내 둠 (표마다 따로 부르면 느림) */
    try {
      var keys = Object.keys(CORE.TABLES).map(function (t) { return "t:" + t; }), got = cache_().getAll(keys);
      Object.keys(got).forEach(function (k) { memo_[k.slice(2)] = JSON.parse(got[k]); });
    } catch (x) {}
    var handle = CORE.make(sheetDB, {
      adminEmails: prop_("ADMIN_EMAILS").split(",").map(function (s) { return s.trim(); }).filter(String),
      adminInfo: (function () { try { return JSON.parse(prop_("ADMIN_INFO") || "{}"); } catch (e) { return {}; } })(),
      ownerEmails: prop_("OWNER_EMAILS").split(",").map(function (s) { return s.trim(); }).filter(String),
      saveAdmins: function (list, info) { var ps = PropertiesService.getScriptProperties(); ps.setProperty("ADMIN_EMAILS", list.join(",")); ps.setProperty("ADMIN_INFO", JSON.stringify(info || {})); },
      criteria: CRITERIA, tie: TIE, stages: STAGES, stageDue: STAGE_DUE, linkOnly: LINK_ONLY, maxFileMB: MAX_FILE_MB, teamMax: TEAM_MAX,
      saveFile: saveFile_, sendCode: sendCode_, hash: hash_, random: random_, exposeCode: false
    });
    return json_(handle(p.action, p));
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: "unknown" });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}
