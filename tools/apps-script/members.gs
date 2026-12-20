/**
 * pm-harness メンバー管理シート用 Apps Script
 *  - シートに行を足すと members/<id>/（personal.md, now.md, todo.md, log/, machines/）を作る
 *  - members.csv を settings/ に書き出す（PC上のエージェントが読むため）
 *  - dashboard（Web ページ）と todo シートは dashboard.gs
 * pm-harness フォルダ: このシートが置かれているフォルダを自動で使う
 *   （別の場所に置く場合だけ、スクリプトプロパティ PM_HARNESS_FOLDER_ID で上書き）。
 * 初期設定: シートのメニュー「pm-harness → 初期設定（最初に1回）」で権限を許可し、トリガーを作る。
 * デプロイ: エージェントが clasp で行う（.agents/skills/gas-deploy）。
 */
const SHEET_NAME = 'members';
const HEADERS = ['id', 'name', 'email', 'role', 'projects', 'status', 'created'];

function onOpen() {
  SpreadsheetApp.getUi().createMenu('pm-harness')
    .addItem('初期設定（最初に1回）', 'setupTriggers')
    .addItem('個人領域を作成・CSVを書き出し', 'syncMembers')
    .addItem('todo を更新', 'syncTodo')
    .addItem('dashboard の URL を表示', 'showDashboardUrl')
    .addToUi();
}

function setupTriggers() {
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  const ss = SpreadsheetApp.getActive();
  ScriptApp.newTrigger('syncMembers').forSpreadsheet(ss).onEdit().create();
  ScriptApp.newTrigger('syncMembers').timeBased().everyHours(1).create();
  ScriptApp.newTrigger('syncTodo').timeBased().everyHours(1).create();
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
    const values = sheet.getDataRange().getValues();
    for (let r = 1; r < values.length; r++) {
      const row = rowObj_(values[r]);
      if (!row.id) continue;
      if (!/^[a-z0-9][a-z0-9-]*$/.test(row.id)) {
        sheet.getRange(r + 1, 7).setValue('エラー: idは英小文字・数字・ハイフン');
        continue;
      }
      if (row.status === 'inactive' || row.created) continue;
      const dir = child_(membersDir, row.id, true);
      child_(dir, 'log', true);
      child_(dir, 'machines', true);
      ['personal.md', 'now.md', 'todo.md'].forEach(name => {
        if (dir.getFilesByName(name).hasNext()) return;
        const body = readTemplate_(membersDir, name)
          .replace(/{{ID}}/g, row.id).replace(/{{NAME}}/g, row.name || row.id)
          .replace(/{{ROLE}}/g, row.role || '').replace(/{{PROJECTS}}/g, row.projects || '');
        dir.createFile(name, body, MimeType.PLAIN_TEXT);
      });
      sheet.getRange(r + 1, 7).setValue(Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd'));
    }
    writeCsv_(settingsDir, sheet.getDataRange().getValues());
  } finally {
    lock.releaseLock();
  }
}

function getRootId_() {
  const id = PropertiesService.getScriptProperties().getProperty('PM_HARNESS_FOLDER_ID');
  if (id) return id;
  const parents = DriveApp.getFileById(SpreadsheetApp.getActive().getId()).getParents();
  if (!parents.hasNext()) throw new Error('シートを pm-harness フォルダに移動してください');
  return parents.next().getId();
}

function ensureHeader_() {
  const ss = SpreadsheetApp.getActive();
  const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) sheet.appendRow(HEADERS);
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
