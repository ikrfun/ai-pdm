/**
 * dashboard（Web ページ）と todo（シート）
 *  - 元データ: projects/<slug>/dashboard.md と project.md（エージェントが pm-dashboard スキルで更新）
 *  - todo: projects/<slug>/todo.md（管理者が割り振り）＋ members/<id>/todo.md（本人が状態を更新）を ID でつなぐ（parse.gs の mergeTodo_）
 *  - Web ページ: 1PJ1画面。ワークスペースにPJが1つならそれを出す（?pj=<slug> は予備）
 *  - todo シート: syncTodo() が全体の todo を期限順に並べ、settings/todo.csv も書き出す
 */
const TODO_SHEET = 'todo';
const TODO_HEADERS = ['PJ', 'やること', '担当', 'なぜ', '期限', '残り日数', '詳細', '状態', 'メモ'];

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
    slugs: slugs,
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
  }
  const t = HtmlService.createTemplateFromFile('Dashboard');
  t.dataJson = JSON.stringify(data).replace(/</g, '\\u003c');
  return t.evaluate()
    .setTitle('dashboard: ' + slug)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/** 全PJの todo をシートと settings/todo.csv に書き出す（トリガーとメニューから呼ぶ） */
function syncTodo() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) return;
  try {
    const root = DriveApp.getFolderById(getRootId_());
    const projectsDir = child_(root, 'projects', false);
    const today = Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd');
    const rows = [];
    listProjects_(projectsDir).forEach(slug => {
      collectTodo_(root, slug, today).forEach(t => { t.pj = slug; rows.push(t); });
    });

    const ss = SpreadsheetApp.getActive();
    const sheet = ss.getSheetByName(TODO_SHEET) || ss.insertSheet(TODO_SHEET);
    sheet.clear();
    sheet.getRange(1, 1, 1, TODO_HEADERS.length).setValues([TODO_HEADERS]).setFontWeight('bold').setBackground('#f1f3f4');
    sheet.setFrozenRows(1);
    if (rows.length) {
      const values = rows.map(r => [r.pj, r.task, r.owner, r.why, r.due, r.left === null ? '' : r.left,
        r.url ? '=HYPERLINK("' + r.url.replace(/"/g, '""') + '","開く")' : '', r.state, r.note]);
      sheet.getRange(2, 1, values.length, TODO_HEADERS.length).setValues(values);
      const colors = rows.map(r => {
        const c = r.left === null ? null : r.left <= 3 ? '#ffebe9' : r.left <= 7 ? '#fff8c5' : null;
        return TODO_HEADERS.map(() => c);
      });
      sheet.getRange(2, 1, rows.length, TODO_HEADERS.length).setBackgrounds(colors);
    }
    sheet.setColumnWidth(2, 360);
    sheet.setColumnWidth(4, 320);

    const esc = s => { s = String(s); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
    const csv = ['pj,id,task,owner,why,due,days_left,url,state,note']
      .concat(rows.map(r => [r.pj, r.id, r.task, r.owner, r.why, r.due, r.left === null ? '' : r.left, r.url, r.state, r.note].map(esc).join(',')))
      .join('\n') + '\n';
    const settingsDir = child_(root, 'settings', true);
    const it = settingsDir.getFilesByName('todo.csv');
    if (it.hasNext()) it.next().setContent(csv);
    else settingsDir.createFile('todo.csv', csv, MimeType.CSV);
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
    rows = mergeTodo_(slug, parseTodoAssign_(assignText), members);
  } else {
    const dash = readText_(pjDir, 'dashboard.md');
    rows = dash ? parseDashboard_(dash).todo.map(t => ({ id: '', task: t.task, why: t.why, owner: '', due: t.due, link: t.link, state: t.state, note: '' })) : [];
    rows.sort(byDue_);
  }
  rows.forEach(t => { t.url = t.link ? resolveLink_(root, 'projects/' + slug, t.link) : ''; t.left = daysLeft_(t.due, today); });
  return rows;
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
  return it.hasNext() ? it.next().getBlob().getDataAsString('UTF-8') : '';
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
