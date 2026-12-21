/**
 * メンバー管理シート用 Apps Script（1ワークスペース＝1PJ。このシートはそのPJのメンバー表。名前は「<PJ> メンバー」に自動でそろう）
 *  - シートに行を足すと members/<id>/（personal.md, now.md, todo.md, log/, machines/）を作る
 *  - 役割（role）に「管理者」を含む人は1名だけ。project.md の「- 管理者:」と食い違えば role のセルにメモで警告する
 *  - members.csv を settings/ に書き出す（PC上のエージェントが読むため）
 *  - dashboard（Web ページ）と todo シートは dashboard.gs
 * ワークスペースのフォルダ: このシートが置かれているフォルダを自動で使う
 *   （別の場所に置く場合だけ、スクリプトプロパティ AIPDM_HARNESS_FOLDER_ID で上書き）。
 * 初期設定: シートのメニュー「メンバー管理 → 初期設定（最初に1回）」で権限を許可し、トリガーを作る。
 * デプロイ: エージェントが clasp で行う（.agents/skills/gas-deploy）。
 */
const SHEET_NAME = 'members';
const HEADERS = ['id', 'name', 'email', 'role', 'status', 'created'];
const COL_CREATED = HEADERS.indexOf('created') + 1;

function onOpen() {
  SpreadsheetApp.getUi().createMenu('メンバー管理')
    .addItem('初期設定（最初に1回）', 'setupTriggers')
    .addItem('個人領域を作成・CSVを書き出し', 'syncMembers')
    .addItem('todo を更新', 'syncTodo')
    .addItem('dashboard の URL を表示', 'showDashboardUrl')
    .addToUi();
}

/** todo・受付リスト・仮説台帳などをシートに写す間隔（分）。md を変えてからシートに出るまでの最大の遅れ */
const TODO_EVERY_MIN_ = 10;

function setupTriggers() {
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  const ss = SpreadsheetApp.getActive();
  ScriptApp.newTrigger('syncMembers').forSpreadsheet(ss).onEdit().create();
  ScriptApp.newTrigger('syncMembers').timeBased().everyHours(1).create();
  ScriptApp.newTrigger('syncTodo').timeBased().everyMinutes(TODO_EVERY_MIN_).create();
  ScriptApp.newTrigger('onSheetEdit').forSpreadsheet(ss).onEdit().create();
  PropertiesService.getScriptProperties().setProperty('TODO_TRIGGER', String(TODO_EVERY_MIN_) + '+edit');
  ensureHeader_();
  syncMembers();
  syncTodo();
  SpreadsheetApp.getActive().toast('初期設定が終わりました。行を足すと個人領域が作られます。');
}

function syncMembers() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) return;
  try {
    const root = DriveApp.getFolderById(getRootId_());
    const membersDir = child_(root, 'members', true);
    const settingsDir = child_(root, 'settings', true);

    const sheet = ensureHeader_();
    const slug = listProjects_(child_(root, 'projects', false))[0] || '';
    const ss = SpreadsheetApp.getActive();
    if (slug && ss.getName() !== slug + ' メンバー') ss.rename(slug + ' メンバー');
    const values = sheet.getDataRange().getValues();
    const manager = slug ? parseProject_(readText_(child_(child_(root, 'projects', false), slug, false), 'project.md')).manager : '';
    const admins = [];
    for (let r = 1; r < values.length; r++) { const o = rowObj_(values[r]); if (o.id && /管理者/.test(o.role)) admins.push(r); }
    const roleCol = HEADERS.indexOf('role') + 1;
    for (let r = 1; r < values.length; r++) {
      const o = rowObj_(values[r]);
      let msg = '';
      if (admins.indexOf(r) >= 0 && admins.length > 1) msg = '警告: 管理者は1名だけにしてください';
      else if (admins.indexOf(r) >= 0 && manager && o.id !== manager) msg = '警告: project.md の管理者は ' + manager + ' です';
      else if (manager && o.id === manager && admins.indexOf(r) < 0) msg = '警告: project.md ではこの人が管理者です（role に「管理者」を）';
      sheet.getRange(r + 1, roleCol).setNote(msg);
    }
    for (let r = 1; r < values.length; r++) {
      const row = rowObj_(values[r]);
      if (!row.id) continue;
      if (!/^[a-z0-9][a-z0-9-]*$/.test(row.id)) {
        sheet.getRange(r + 1, COL_CREATED).setValue('エラー: idは英小文字・数字・ハイフン');
        continue;
      }
      if (row.status === 'inactive' || /^\d{4}-/.test(row.created)) continue;
      const dir = child_(membersDir, row.id, true);
      child_(dir, 'log', true);
      child_(dir, 'machines', true);
      ['personal.md', 'now.md', 'todo.md'].forEach(name => {
        if (dir.getFilesByName(name).hasNext()) return;
        const body = readTemplate_(membersDir, name)
          .replace(/{{ID}}/g, row.id).replace(/{{NAME}}/g, row.name || row.id)
          .replace(/{{ROLE}}/g, row.role || '');
        dir.createFile(name, body, MimeType.PLAIN_TEXT);
      });
      sheet.getRange(r + 1, COL_CREATED).setValue(Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd'));
    }
    writeCsv_(settingsDir, sheet.getDataRange().getValues());
  } finally {
    lock.releaseLock();
  }
}

function getRootId_() {
  const id = PropertiesService.getScriptProperties().getProperty('AIPDM_HARNESS_FOLDER_ID') || PropertiesService.getScriptProperties().getProperty('PM_HARNESS_FOLDER_ID');
  if (id) return id;
  const parents = DriveApp.getFileById(SpreadsheetApp.getActive().getId()).getParents();
  if (!parents.hasNext()) throw new Error('シートをワークスペースのフォルダに移動してください');
  return parents.next().getId();
}

function ensureHeader_() {
  const ss = SpreadsheetApp.getActive();
  const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) sheet.appendRow(HEADERS);
  // 以前の版の projects 列（複数PJの同居を前提にしていた）を消す
  const head = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(String);
  const pc = head.indexOf('projects');
  if (pc >= 0) sheet.deleteColumn(pc + 1);
  return sheet;
}

function rowObj_(v) {
  const o = {};
  HEADERS.forEach((h, i) => { o[h] = String(v[i] === undefined ? '' : v[i]).trim(); });
  return o;
}

function child_(parent, name, create) {
  const it = parent.getFoldersByName(name);
  if (it.hasNext()) return it.next();
  return create ? parent.createFolder(name) : null;
}

function readTemplate_(membersDir, name) {
  const t = child_(membersDir, '_template', false);
  if (t) {
    const f = t.getFilesByName(name);
    if (f.hasNext()) return f.next().getBlob().getDataAsString('UTF-8');
  }
  return '# ' + name + ': {{NAME}}（{{ID}}）\n';
}

function writeCsv_(settingsDir, values) {
  const esc = s => {
    s = String(s);
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  const csv = values.map(r => HEADERS.map((_, i) => esc(r[i] === undefined ? '' : r[i])).join(',')).join('\n') + '\n';
  const it = settingsDir.getFilesByName('members.csv');
  if (it.hasNext()) it.next().setContent(csv);
  else settingsDir.createFile('members.csv', csv, MimeType.CSV);
}
