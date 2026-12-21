/**
 * dashboard（Web ページ）と todo（シート）
 *  - 元データ: projects/<slug>/dashboard.md と project.md（エージェントが pm-dashboard スキルで更新）
 *  - todo: projects/<slug>/todo.md（管理者が割り振り）＋ members/<id>/todo.md（本人が状態を更新）を ID でつなぐ（parse.gs の mergeTodo_）
 *  - Web ページ: 1PJ1画面（1ワークスペース＝1PJ）。_ で始まるサンプルは除く。?pj=<slug> は予備
 *  - todo シート: syncTodo() が全体の todo を期限順に並べ、settings/todo.csv も書き出す
 */
const TODO_SHEET = 'todo';
const TODO_HEADERS = ['PJ', 'タイトル', '担当', '内容', '完了条件', '着手日', '期限', '残り日数', '詳細', '状態', '備考', 'ID'];
/** シートで直してよい列（本人の todo.md に書き戻す。決定ログ D-28） */
const TODO_EDITABLE = ['状態', '備考'];
const TODO_STATES = ['未着手', '対応中', '完了', '見送り'];
const INTAKE_SHEET = '受付リスト';
const INTAKE_HEADERS = ['PJ', 'ID', '日付', 'クライアント', '情報源の会議', '発言・要約', 'いまの動き', '期待する動き', '機能', '担当', '判定', 'Issue'];

function doGet(e) {
  const root = DriveApp.getFolderById(getRootId_());
  const projectsDir = child_(root, 'projects', false);
  const slugs = listProjects_(projectsDir);
  if (!slugs.length) return HtmlService.createHtmlOutput('projects/ にPJがありません');
  const slug = (e && e.parameter && slugs.indexOf(e.parameter.pj) >= 0) ? e.parameter.pj : slugs[0];
  const pjDir = child_(projectsDir, slug, false);
  const today = Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd');

  const dashText = readText_(pjDir, 'dashboard.md');
  const data = {
    slug: slug,
    today: today,
    baseUrl: ScriptApp.getService().getUrl(),
    project: parseProject_(readText_(pjDir, 'project.md')),
    dash: dashText ? parseDashboard_(dashText) : null,
    rubric: parseRubric_(readText_(pjDir, 'rubric.md')),
    proposals: parseProposals_(readText_(pjDir, 'proposals.md'))
  };
  data.rubricUrl = resolveLink_(root, 'projects/' + slug, 'rubric.md');
  data.proposalsUrl = resolveLink_(root, 'projects/' + slug, 'proposals.md');
  data.proposals.forEach(p => { p.url = p.link ? resolveLink_(root, 'projects/' + slug, p.link) : data.proposalsUrl; });
  if (data.dash) {
    const resolve = rel => rel ? resolveLink_(root, 'projects/' + slug, rel) : '';
    data.dash.links.forEach(l => { l.url = resolve(l.link); });
    data.dash.links.unshift({ name: 'Drive のPJフォルダ', url: pjDir.getUrl() });
    data.dash.hyps.forEach(h => { h.url = resolve(h.link); });
    data.dash.risks.forEach(r => { r.url = resolve(r.link); });
    data.dash.todo = collectTodo_(root, slug, today);
    const intake = parseIntake_(readText_(pjDir, 'intake.md'));
    const open = intake.filter(x => x.verdict === '未対応' || x.verdict === '');
    data.intake = { open: open.length, noFeat: open.filter(x => !x.feat).length, total: intake.length, url: resolveLink_(root, 'projects/' + slug, 'intake.md') };
  }
  const t = HtmlService.createTemplateFromFile('Dashboard');
  t.dataJson = JSON.stringify(data).replace(/</g, '\\u003c');
  return t.evaluate()
    .setTitle('dashboard: ' + slug)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/** PJの todo をシートと settings/todo.csv に、受付リストを「受付リスト」タブに書き出す（トリガーとメニューから呼ぶ） */
function syncTodo() {
  retuneTodoTrigger_();
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) return;
  try {
    const root = DriveApp.getFolderById(getRootId_());
    const projectsDir = child_(root, 'projects', false);
    const today = Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd');
    const rows = [];
    const bySlug = {};
    listProjects_(projectsDir).forEach(slug => {
      bySlug[slug] = collectTodo_(root, slug, today);
      bySlug[slug].forEach(t => { t.pj = slug; rows.push(t); });
    });

    const ss = SpreadsheetApp.getActive();
    const sheet = ss.getSheetByName(TODO_SHEET) || ss.insertSheet(TODO_SHEET);
    sheet.getRange(1, 1, sheet.getMaxRows(), sheet.getMaxColumns()).clearDataValidations();
    sheet.clear();
    sheet.getRange(1, 1, 1, TODO_HEADERS.length).setValues([TODO_HEADERS]).setFontWeight('bold').setBackground('#f1f3f4');
    sheet.setFrozenRows(1);
    if (rows.length) {
      const values = rows.map(r => [r.pj, r.task, r.owner, r.body, r.done, r.start, r.due, r.left === null ? '' : r.left,
        r.url ? '=HYPERLINK("' + r.url.replace(/"/g, '""') + '","開く")' : '', r.state, r.note, r.id || '']);
      sheet.getRange(2, 1, values.length, TODO_HEADERS.length).setValues(values);
      const colors = rows.map(r => {
        const c = r.left === null ? null : r.left <= 3 ? '#ffebe9' : r.left <= 7 ? '#fff8c5' : null;
        return TODO_HEADERS.map(() => c);
      });
      sheet.getRange(2, 1, rows.length, TODO_HEADERS.length).setBackgrounds(colors);
    }
    sheet.setColumnWidth(2, 300);
    sheet.setColumnWidth(4, 320);
    sheet.setColumnWidth(5, 240);
    sheet.hideColumns(TODO_HEADERS.length);
    const stCol = TODO_HEADERS.indexOf('状態') + 1;
    if (rows.length) sheet.getRange(2, stCol, rows.length, 1)
      .setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(TODO_STATES, true).build());
    protectSheet_(sheet, TODO_EDITABLE.map(h => TODO_HEADERS.indexOf(h) + 1), rows.length);

    const esc = s => { s = String(s); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
    const csv = ['pj,id,title,owner,body,done,start,due,days_left,url,state,note']
      .concat(rows.map(r => [r.pj, r.id, r.task, r.owner, r.body, r.done, r.start, r.due, r.left === null ? '' : r.left, r.url, r.state, r.note].map(esc).join(',')))
      .join('\n') + '\n';
    const settingsDir = child_(root, 'settings', true);
    const it = settingsDir.getFilesByName('todo.csv');
    if (it.hasNext()) it.next().setContent(csv);
    else settingsDir.createFile('todo.csv', csv, MimeType.CSV);
    syncIntake_(root, projectsDir, ss);
    syncLedgers_(root, projectsDir, ss);
    syncMetrics_(root, projectsDir, ss, today, bySlug);
  } finally {
    lock.releaseLock();
  }
}

/**
 * 1PJ分の全体 todo（期限順）。todo.md が無いPJは、以前の書き方（dashboard.md の todo 欄）を読む
 */
function collectTodo_(root, slug, today) {
  const pjDir = child_(child_(root, 'projects', false), slug, false);
  const assignText = readText_(pjDir, 'todo.md');
  let rows;
  if (assignText) {
    const members = {};
    const membersDir = child_(root, 'members', false);
    if (membersDir) {
      const it = membersDir.getFolders();
      while (it.hasNext()) {
        const f = it.next();
        const id = f.getName();
        if (!/^[a-z0-9][a-z0-9-]*$/.test(id)) continue;
        members[id] = parseMemberTodo_(readText_(f, 'todo.md'));
      }
    }
    const project = parseProject_(readText_(pjDir, 'project.md'));
    rows = mergeTodo_(slug, parseTodoAssign_(assignText), members,
      intakeTodos_(parseIntake_(readText_(pjDir, 'intake.md')), listFeatures_(pjDir), project.manager));
  } else {
    const dash = readText_(pjDir, 'dashboard.md');
    rows = dash ? parseDashboard_(dash).todo.map(t => ({ id: '', task: t.task, body: t.why, done: '', owner: '', due: t.due, link: t.link, state: t.state, start: '', note: '' })) : [];
    rows.sort(byDue_);
  }
  rows.forEach(t => { t.url = t.link ? resolveLink_(root, 'projects/' + slug, t.link) : ''; t.left = daysLeft_(t.due, today); });
  return rows;
}

/** features/ の各 FEAT の feature.md を読んで {FEAT_xxx: {name, owner}} */
function listFeatures_(pjDir) {
  const out = {};
  const fdir = child_(pjDir, 'features', false);
  if (!fdir) return out;
  const it = fdir.getFolders();
  while (it.hasNext()) {
    const f = parseFeature_(readText_(it.next(), 'feature.md'));
    if (f.id) out[f.id] = f;
  }
  return out;
}

/** 受付リスト（projects/<slug>/intake.md が正本）をシートの「受付リスト」タブに写す。人はフィルタで見る */
function syncIntake_(root, projectsDir, ss) {
  const rows = [];
  listProjects_(projectsDir).forEach(slug => {
    const pjDir = child_(projectsDir, slug, false);
    const feats = listFeatures_(pjDir);
    parseIntake_(readText_(pjDir, 'intake.md')).forEach(x => {
      const link = u => !u ? '' : '=HYPERLINK("' + resolveLink_(root, 'projects/' + slug, u).replace(/"/g, '""') + '","開く")';
      const feat = x.feat && feats[x.feat] ? feats[x.feat].name + '（' + x.feat + '）' : x.feat;
      rows.push([slug, x.id, x.date, x.client, link(x.source), x.said, x.now, x.want, feat, x.owner || (feats[x.feat] || {}).owner || '', x.verdict, link(x.issue)]);
    });
  });
  const sheet = ss.getSheetByName(INTAKE_SHEET) || ss.insertSheet(INTAKE_SHEET);
  if (sheet.getFilter()) sheet.getFilter().remove();
  sheet.clear();
  sheet.getRange(1, 1, 1, INTAKE_HEADERS.length).setValues([INTAKE_HEADERS]).setFontWeight('bold').setBackground('#f1f3f4');
  sheet.setFrozenRows(1);
  if (rows.length) sheet.getRange(2, 1, rows.length, INTAKE_HEADERS.length).setValues(rows);
  sheet.getRange(1, 1, Math.max(rows.length, 1) + 1, INTAKE_HEADERS.length).createFilter();
  [6, 7, 8].forEach(c => sheet.setColumnWidth(c, 260));
  protectSheet_(sheet, [], rows.length);
}

/**
 * 列の多い記録（仮説台帳・レビュー記録）をシートのタブに写す。正本は md、人はシートのフィルタで読む（決定ログ D-25）。
 * 列は md の見出しをそのまま使う。リンクの列（見出しに「リンク」）は「開く」にする
 */
function syncLedgers_(root, projectsDir, ss) {
  const hyp = { headers: [], rows: [] };
  const rev = { headers: [], rows: [] };
  listProjects_(projectsDir).forEach(slug => {
    const pjDir = child_(projectsDir, slug, false);
    const base = 'projects/' + slug;
    const h = tableByHead_(readText_(pjDir, 'hypotheses.md'), 'ID');
    if (h.headers.length) {
      hyp.headers = ['PJ'].concat(h.headers);
      h.rows.forEach(r => hyp.rows.push([slug].concat(linkCells_(root, base, h.headers, r))));
    }
    const fdir = child_(pjDir, 'features', false);
    if (!fdir) return;
    const it = fdir.getFolders();
    while (it.hasNext()) {
      const f = it.next();
      const feat = parseFeature_(readText_(f, 'feature.md'));
      const t = tableByHead_(readText_(f, 'reviews.md'), '回');
      if (!t.headers.length) continue;
      rev.headers = ['PJ', '機能'].concat(t.headers);
      const name = feat.id ? (feat.name ? feat.name + '（' + feat.id + '）' : feat.id) : f.getName();
      t.rows.forEach(r => rev.rows.push([slug, name].concat(linkCells_(root, base + '/features/' + f.getName(), t.headers, r))));
    }
  });
  writeTab_(ss, '仮説台帳', hyp);
  writeTab_(ss, 'レビュー記録', rev);
}

/**
 * 指標を記録から数え、settings/metrics.csv に1日1行ためて「指標の推移」タブに写す（AI の判断を入れない）。
 * 人が入れる数字（projects/<slug>/metrics.md）は「指標（人が入れる）」タブに写す
 */
function syncMetrics_(root, projectsDir, ss, today, todoBySlug) {
  const settingsDir = child_(root, 'settings', true);
  let csv = readText_(settingsDir, 'metrics.csv');
  const manual = { headers: [], rows: [] };
  const projectsCsv = readText_(settingsDir, 'projects.csv');
  const states = (text, head) => {
    const t = tableByHead_(text, head);
    const k = t.headers.indexOf('状態');
    return k < 0 ? [] : t.rows.map(r => r[k]);
  };
  listProjects_(projectsDir).forEach(slug => {
    const pjDir = child_(projectsDir, slug, false);
    const feats = [];
    const fdir = child_(pjDir, 'features', false);
    if (fdir) {
      const it = fdir.getFolders();
      while (it.hasNext()) {
        const f = it.next();
        feats.push({
          state: parseFeature_(readText_(f, 'feature.md')).state,
          reviews: tableByHead_(readText_(f, 'reviews.md'), '回').rows.length,
          feedback: tableByHead_(readText_(f, 'feedback.md'), '日付').rows.length
        });
      }
    }
    const values = countMetrics_({
      rubric: parseRubric_(readText_(pjDir, 'rubric.md')),
      proposals: parseProposals_(readText_(pjDir, 'proposals.md')),
      feats: feats,
      intake: parseIntake_(readText_(pjDir, 'intake.md')),
      hyps: states(readText_(pjDir, 'hypotheses.md'), 'ID'),
      experiments: states(readText_(child_(pjDir, 'research', false), 'experiments.md'), 'ID'),
      todo: (todoBySlug[slug] || []).filter(t => t.state !== '完了' && t.state !== '見送り'),
      github: githubCounts_(reposOf_(projectsCsv, slug), today)
    });
    csv = upsertMetricsCsv_(csv, today, slug, values);
    const m = tableByHead_(readText_(pjDir, 'metrics.md'), '日付');
    if (m.headers.length) {
      manual.headers = ['PJ'].concat(m.headers);
      m.rows.forEach(r => manual.rows.push([slug].concat(r)));
    }
  });
  const it = settingsDir.getFilesByName('metrics.csv');
  if (it.hasNext()) it.next().setContent(csv);
  else settingsDir.createFile('metrics.csv', csv, MimeType.CSV);
  const lines = csv.trim().split('\n').slice(1);
  writeTab_(ss, '指標の推移', {
    headers: ['日付', 'PJ'].concat(METRICS_.map(x => x.label)),
    rows: lines.map(l => l.split(',').map(c => c.replace(/^"|"$/g, '')))
  });
  writeTab_(ss, '指標（人が入れる）', manual);
}

/**
 * GitHub の直近7日の「閉じた Issue」「マージした PR」の数（settings/projects.csv の repos 列のリポジトリ）。
 * 公開リポジトリは設定なしで数える。非公開はスクリプトのプロパティ GITHUB_TOKEN（読み取り専用）があれば数える。数えられなければ空
 */
function githubCounts_(repos, today) {
  if (!repos.length) return {};
  const since = Utilities.formatDate(new Date(new Date(today + 'T00:00:00+09:00').getTime() - 7 * 86400000), 'Asia/Tokyo', 'yyyy-MM-dd');
  const token = PropertiesService.getScriptProperties().getProperty('GITHUB_TOKEN');
  const headers = { Accept: 'application/vnd.github+json' };
  if (token) headers.Authorization = 'Bearer ' + token;
  const count = q => {
    const res = UrlFetchApp.fetch('https://api.github.com/search/issues?per_page=1&q=' + encodeURIComponent(q), { headers: headers, muteHttpExceptions: true });
    if (res.getResponseCode() !== 200) throw new Error('GitHub ' + res.getResponseCode());
    return JSON.parse(res.getContentText()).total_count;
  };
  try {
    const r = repos.map(x => 'repo:' + x).join(' ');
    return { issues: count(r + ' is:issue is:closed closed:>=' + since), prs: count(r + ' is:pr is:merged merged:>=' + since) };
  } catch (e) {
    return {};
  }
}

function linkCells_(root, base, headers, row) {
  return row.map((c, k) => {
    if (!c || !/リンク/.test(headers[k])) return c;
    const m = c.match(/\[([^\]]*)\]\(([^)]+)\)/);
    const target = m ? m[2] : c;
    if (!/^https?:\/\//.test(target) && !/^[\w.\-\/]+\.(md|html|csv)$/.test(target)) return c;  // 「会話 2026-12-19」などはそのまま
    const url = resolveLink_(root, base, target);
    return url ? '=HYPERLINK("' + url.replace(/"/g, '""') + '","' + (m ? m[1] : '開く').replace(/"/g, '""') + '")' : c;
  });
}

function writeTab_(ss, name, t) {
  if (!t.headers.length) return;
  const sheet = ss.getSheetByName(name) || ss.insertSheet(name);
  if (sheet.getFilter()) sheet.getFilter().remove();
  sheet.clear();
  const n = t.headers.length;
  sheet.getRange(1, 1, 1, n).setValues([t.headers]).setFontWeight('bold').setBackground('#f1f3f4').setWrap(true);
  sheet.setFrozenRows(1);
  if (t.rows.length) sheet.getRange(2, 1, t.rows.length, n).setValues(t.rows).setWrap(true).setVerticalAlignment('top');
  sheet.getRange(1, 1, Math.max(t.rows.length, 1) + 1, n).createFilter();
  protectSheet_(sheet, [], t.rows.length);
}

/**
 * 自動で作り直すタブに「警告だけの保護」をかける（編集しようとすると、次の更新で消えることを知らせる）。
 * editableCols の列（2行目以降）だけは警告なしで直せる
 */
function protectSheet_(sheet, editableCols, nRows) {
  sheet.getProtections(SpreadsheetApp.ProtectionType.SHEET).forEach(p => p.remove());
  const p = sheet.protect().setWarningOnly(true)
    .setDescription('自動で作られる表です。直すときはエージェントに話しかけてください（todo の状態・備考だけはここで直せます）');
  if (editableCols.length && nRows) p.setUnprotectedRanges(editableCols.map(c => sheet.getRange(2, c, nRows, 1)));
}

/**
 * シートを直接編集したとき（インストール型の onEdit）。todo タブの状態・備考を、行の担当者の members/<id>/todo.md に書き戻す。
 * 編集した人のメールがわかり、担当者のメールと違うときは元に戻す（1ファイル1人。決定ログ D-18・D-28）
 */
function onSheetEdit(e) {
  const sheet = e.range.getSheet();
  if (sheet.getName() !== TODO_SHEET || e.range.getRow() < 2) return;
  const col = e.range.getColumn();
  const head = TODO_HEADERS[col - 1];
  if (TODO_EDITABLE.indexOf(head) < 0 || e.range.getNumRows() !== 1 || e.range.getNumColumns() !== 1) return;
  const ss = sheet.getParent();
  const row = sheet.getRange(e.range.getRow(), 1, 1, TODO_HEADERS.length).getValues()[0];
  const get = h => String(row[TODO_HEADERS.indexOf(h)] || '').trim();
  const owner = get('担当'), state = get('状態') || '未着手';
  const undo = msg => { e.range.setValue(e.oldValue === undefined ? '' : e.oldValue); ss.toast(msg, 'todo', 8); };
  if (!owner || !/^[a-z0-9][a-z0-9-]*$/.test(owner)) return undo('担当が決まっていない行は、ここでは直せません。エージェントに話しかけてください。');
  if (TODO_STATES.indexOf(state) < 0) return undo('状態は ' + TODO_STATES.join(' / ') + ' のどれかにしてください。');
  const editor = (e.user && e.user.getEmail && e.user.getEmail()) || '';
  const ownerEmail = memberEmail_(ss, owner);
  if (editor && ownerEmail && editor.toLowerCase() !== ownerEmail.toLowerCase()) return undo('自分の担当の行だけ直せます（' + owner + ' さんの行です）。');
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return undo('ほかの更新中でした。少し待ってからもう一度直してください。');
  try {
    const dir = child_(child_(DriveApp.getFolderById(getRootId_()), 'members', false), owner, false);
    const it = dir ? dir.getFilesByName('todo.md') : null;
    if (!it || !it.hasNext()) return undo('members/' + owner + '/todo.md が見つかりません。');
    const file = it.next();
    const today = Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd');
    const next = setMemberTodo_(docsClean_(file.getBlob().getDataAsString('UTF-8')),
      { id: get('ID'), title: get('タイトル'), state: state, note: get('備考'), today: today });
    if (next === null) return undo('この行を ' + owner + ' さんの todo で見つけられませんでした。エージェントに話しかけてください。');
    file.setContent(next);
    if (state === '対応中' && !get('着手日')) sheet.getRange(e.range.getRow(), TODO_HEADERS.indexOf('着手日') + 1).setValue(today);
    ss.toast(owner + ' さんの todo に書き戻しました。', 'todo', 4);
  } finally {
    lock.releaseLock();
  }
}

/** メンバー表（members タブ）から id のメールを引く */
function memberEmail_(ss, id) {
  const sh = ss.getSheetByName('members');
  if (!sh) return '';
  const v = sh.getDataRange().getValues();
  const ci = v[0].indexOf('id'), ce = v[0].indexOf('email');
  if (ci < 0 || ce < 0) return '';
  for (let r = 1; r < v.length; r++) if (String(v[r][ci]).trim() === id) return String(v[r][ce]).trim();
  return '';
}

/** 以前の「1時間ごと」の syncTodo トリガーを、人の操作なしで TODO_EVERY_MIN_ 分ごとに付け替える */
function retuneTodoTrigger_() {
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty('TODO_TRIGGER') === String(TODO_EVERY_MIN_) + '+edit') return;
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'syncTodo').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('syncTodo').timeBased().everyMinutes(TODO_EVERY_MIN_).create();
  ensureEditTrigger_();
  props.setProperty('TODO_TRIGGER', String(TODO_EVERY_MIN_) + '+edit');
}

/** シートの直接編集を書き戻すトリガー（無ければ作る） */
function ensureEditTrigger_() {
  if (ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === 'onSheetEdit')) return;
  ScriptApp.newTrigger('onSheetEdit').forSpreadsheet(SpreadsheetApp.getActive()).onEdit().create();
}

/** dashboard の Web ページの URL をシートに知らせる（メニューから） */
function showDashboardUrl() {
  const url = ScriptApp.getService().getUrl();
  SpreadsheetApp.getUi().alert(url ? 'dashboard: ' + url : 'まだ Web アプリとしてデプロイされていません（gas-deploy の手順4）');
}

function listProjects_(projectsDir) {
  if (!projectsDir) return [];
  const out = [];
  const it = projectsDir.getFolders();
  while (it.hasNext()) {
    const f = it.next();
    const name = f.getName();
    if (name.charAt(0) === '_' || name.charAt(0) === '.') continue;
    if (!f.getFilesByName('project.md').hasNext()) continue;
    out.push(name);
  }
  return out.sort();
}

function readText_(folder, name) {
  if (!folder) return '';
  const it = folder.getFilesByName(name);
  return it.hasNext() ? docsClean_(it.next().getBlob().getDataAsString('UTF-8')) : '';  // Docs で編集された書き方を戻す
}

/** PJフォルダからの相対パスを Drive の URL に変える。見つからなければそのPJフォルダの URL */
function resolveLink_(root, base, rel) {
  if (!rel) return '';
  if (/^https?:\/\//.test(rel)) return rel;
  const path = normalizePath_(base, rel).split('/');
  let folder = root;
  for (let i = 0; i < path.length; i++) {
    const name = path[i];
    const last = i === path.length - 1;
    if (last) {
      const files = folder.getFilesByName(name);
      if (files.hasNext()) return files.next().getUrl();
    }
    const sub = folder.getFoldersByName(name);
    if (!sub.hasNext()) return folder.getUrl();
    folder = sub.next();
  }
  return folder.getUrl();
}

function byDue_(a, b) {
  const x = a.due || '9999-99-99', y = b.due || '9999-99-99';
  return x < y ? -1 : x > y ? 1 : 0;
}
