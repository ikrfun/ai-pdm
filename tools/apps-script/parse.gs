/**
 * dashboard.md / project.md の解析（Drive に触らない純粋な関数。node でもテストできる）
 * 書式は templates/dashboard.md と .agents/skills/pm-dashboard を参照。
 */
const STAGES_ = {
  '新規事業': ['アイデア', '課題の検証', '解決策の検証', '市場適合', '拡大'],
  '研究': ['探索', '仮説検証', '有効性確認', '統合・実用化', 'まとめ・終了']
};
const STAGE_EXIT_ = {
  'アイデア': '誰のどんな課題かと、確かめる仮説が決まる',
  '課題の検証': '致命的な課題の仮説が支持され、利用者・顧客の声が十分に集まる',
  '解決策の検証': '解決策を使ってもらい、解決策の仮説が支持される',
  '市場適合': '自分たち以外にも使われ、北極星指標が伸び続ける',
  '拡大': '他のチーム・市場へ広げる',
  '探索': '研究課題・主指標・ベースラインが決まり、反証できる仮説が1つ以上ある',
  '仮説検証': '主要な仮説が支持され、ベースラインに判定基準以上で勝つ',
  '有効性確認': '別の期間・条件でも再現し、限界が書けている',
  '統合・実用化': '実運用または模擬運用で主指標を保てている',
  'まとめ・終了': '結論・限界・次の研究をまとめる'
};

/**
 * Google ドキュメントで編集された md を元の書き方に戻す（決定ログ D-25 の調査で確認）。
 * Docs は保存時に、記号の前に \ を足す（1\. FEAT\_001 \* \[ など）、行末に空白2つ、&nbsp;、
 * 表の区切りを :---- 、URL を [https\://…](…) にする。表の中の \| はそのまま残す
 */
function docsClean_(text) {
  return String(text || '')
    .replace(/&nbsp;/g, ' ')
    .replace(/\[(https?)\\:\/\/[^\]]*\]\((https?:\/\/[^)]*)\)/g, '$2')
    .replace(/\\([\\`*_{}\[\]()#+\-.!:<>~])/g, '$1')
    .replace(/[ \t]+$/gm, '');
}

function splitSections_(text) {
  const out = {};
  let cur = null;
  String(text).split(/\r?\n/).forEach(line => {
    const m = line.match(/^##\s+(.+?)\s*$/);
    if (m) { cur = m[1]; out[cur] = []; return; }
    if (cur) out[cur].push(line);
  });
  return out;
}

function stripComments_(lines) {
  return (lines || []).join('\n').replace(/<!--[\s\S]*?-->/g, '').split('\n');
}

function tableRows_(lines) {
  const rows = stripComments_(lines).filter(l => /^\s*\|/.test(l));
  return rows.slice(2)
    .map(r => r.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim()))
    .filter(cells => cells.some(c => c !== ''));
}

function sentence_(lines) {
  return stripComments_(lines).map(l => l.trim()).filter(l => l && !/^[-|#]/.test(l)).join(' ');
}

/** dashboard.md を解析する */
function parseDashboard_(text) {
  const s = splitSections_(text);
  const updated = (String(text).match(/^-\s*更新:\s*(\S+)/m) || [])[1] || '';
  const flow = [];
  let blk = null;
  stripComments_(s['この先のタスク（暫定）']).forEach(l => {
    const h = l.match(/^###\s+(.+?)\s*$/);
    if (h) { blk = { when: h[1], items: [] }; flow.push(blk); return; }
    const it = l.match(/^\s*-\s+(.+?)\s*$/);
    if (it && blk) blk.items.push(it[1]);
  });
  const kpiKey = s['KGI・KPI'] ? 'KGI・KPI' : '指標';
  return {
    updated: updated,
    links: tableRows_(s['リンク']).filter(r => r[0] && r[1]).map(r => ({ name: r[0], link: r[1] })),
    purpose: sentence_(s['目的']),
    direction: sentence_(s['向かっている方向']),
    metrics: tableRows_(s[kpiKey]).map(r => ({ name: r[0], value: r[1] || '—', note: r[2] || '' })),
    flow: flow.filter(f => f.items.length),
    hyps: tableRows_(s['いまある課題と仮説']).map(r => ({ name: r[0], weight: r[1] || '', state: r[2] || '', how: r[3] || '', link: r[4] || '' })),
    risks: tableRows_(s['気になっているリスク']).map(r => ({ name: r[0], link: r[1] || '' })),
    todo: tableRows_(s['todo（人のタスクだけ）']).map(r => ({ task: r[0], why: r[1] || '', due: r[2] || '', link: r[3] || '', state: r[4] || '未着手' }))
      .filter(t => t.task && t.state !== '完了')
  };
}

/** rubric.md（評価軸・スコアラー）を解析する */
function parseRubric_(text) {
  const s = splitSections_(text);
  const guards = stripComments_(s['絶対に守ること（ガードレール。採点の前に満たすこと）'] || [])
    .map(l => (l.match(/^\s*-\s+(.+?)\s*$/) || [])[1]).filter(Boolean);
  return {
    version: ((String(text || '').match(/^-\s*版\s*[:：]\s*(v[\d.]+)/m) || [])[1] || ''),
    guards: guards,
    scorers: tableRows_(s['スコアラー']).filter(r => r[0]).map(r => ({ name: r[0], what: r[1] || '', method: r[2] || '', scale: r[3] || '', pass: r[4] || '', weight: r[5] || '' }))
  };
}

/** proposals.md（施策の一覧）を解析する。最初の表だけを読む */
function parseProposals_(text) {
  const head = String(text || '').split(/^##\s/m)[0];
  return tableRows_(head.split(/\r?\n/)).filter(r => r[0]).map(r => ({
    name: r[0], aim: r[1] || '', score: parseFloat(r[2]) || 0, why: r[3] || '', ask: r[4] || '', state: r[5] || '', date: r[6] || '', link: r[7] || ''
  }));
}

/** 毎日の指標（シート「指標の推移」と settings/metrics.csv の列）。key は csv、label はシートの見出し */
const METRICS_ = [
  { key: 'rubric_version', label: 'ルーブリック版' },
  { key: 'proposals_open', label: '施策（提案中）' },
  { key: 'proposals_adopted', label: '施策（採用後）' },
  { key: 'features_released', label: '機能（リリース済み）' },
  { key: 'reviews', label: 'レビュー回数' },
  { key: 'feedback', label: 'リリース後の意見' },
  { key: 'intake_open', label: '受付（未対応）' },
  { key: 'intake_total', label: '受付（全件）' },
  { key: 'hypotheses_decided', label: '仮説（判定済み）' },
  { key: 'hypotheses_total', label: '仮説（全件）' },
  { key: 'experiments_done', label: '実験（完了）' },
  { key: 'todo_open', label: 'todo（未完了）' },
  { key: 'todo_overdue', label: 'todo（期限切れ）' },
  { key: 'issues_closed_7d', label: '閉じた Issue（直近7日）' },
  { key: 'prs_merged_7d', label: 'マージした PR（直近7日）' }
];

/**
 * 記録から指標を数える（AI の判断を入れない。scripts/metrics.sh と同じ規則）。
 * d = {rubric, proposals, feats: [{state, reviews, feedback}], intake, hyps: [状態], experiments: [状態], todo: [{left}], github: {issues, prs}}
 */
function countMetrics_(d) {
  const n = (a, f) => (a || []).filter(f).length;
  const adopted = ['採用', '実施中', '結果確認', '完了'];
  const v = {
    rubric_version: (d.rubric || {}).version || '',
    proposals_open: n(d.proposals, p => p.state === '提案'),
    proposals_adopted: n(d.proposals, p => adopted.indexOf(p.state) >= 0),
    features_released: n(d.feats, f => f.state === 'リリース済み' || f.state === '完了'),
    reviews: (d.feats || []).reduce((s, f) => s + (f.reviews || 0), 0),
    feedback: (d.feats || []).reduce((s, f) => s + (f.feedback || 0), 0),
    intake_open: n(d.intake, x => x.verdict === '未対応' || x.verdict === ''),
    intake_total: (d.intake || []).length,
    hypotheses_decided: n(d.hyps, s => s === '支持' || s === '棄却'),
    hypotheses_total: (d.hyps || []).length,
    experiments_done: n(d.experiments, s => s === '完了'),
    todo_open: (d.todo || []).length,
    todo_overdue: n(d.todo, t => t.left !== null && t.left !== undefined && t.left < 0),
    issues_closed_7d: (d.github || {}).issues === undefined ? '' : d.github.issues,
    prs_merged_7d: (d.github || {}).prs === undefined ? '' : d.github.prs
  };
  return METRICS_.map(m => v[m.key]);
}

/** settings/projects.csv の repos 列から、slug の GitHub リポジトリ（owner/name）を返す */
function reposOf_(csv, slug) {
  const lines = String(csv || '').split(/\r?\n/).filter(l => l.trim());
  if (!lines.length) return [];
  const head = lines[0].split(',');
  const k = head.indexOf('repos');
  const row = lines.slice(1).map(l => l.split(',')).find(r => r[0] === slug);
  if (k < 0 || !row) return [];
  return (row[k] || '').split(/[\s;]+/).map(u => (u.match(/github\.com\/([\w.-]+\/[\w.-]+?)(?:\.git)?\/?$/) || [])[1]).filter(Boolean);
}

/** settings/metrics.csv に1日1PJ1行で入れる（同じ日・同じPJの行は置き換える）。日付・PJ順に並べた csv を返す */
function upsertMetricsCsv_(csv, date, pj, values) {
  const head = ['date', 'pj'].concat(METRICS_.map(m => m.key)).join(',');
  const esc = s => { s = String(s); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const rows = String(csv || '').split(/\r?\n/).slice(1).filter(l => l.trim() && l.indexOf(date + ',' + pj + ',') !== 0);
  rows.push([date, pj].concat(values).map(esc).join(','));
  rows.sort();
  return head + '\n' + rows.join('\n') + '\n';
}

/** project.md から種類と現在のステージを読む */
function parseProject_(text) {
  text = String(text || '');
  const kind = /^-\s*種類:\s*研究/m.test(text) ? '研究' : '新規事業';
  const typeLabel = ((text.match(/^-\s*種類:\s*([^<\n]+)/m) || [])[1] || kind).trim();
  const m = text.match(/^-\s*(?:事業|研究)ステージ:\s*([^\s（(<]+)/m);
  const stages = STAGES_[kind];
  const now = m ? stages.indexOf(m[1]) : -1;
  return {
    kind: kind,
    typeLabel: typeLabel,
    stages: stages.map(name => ({ name: name, exit: STAGE_EXIT_[name] || '' })),
    now: now,
    manager: ((text.match(/^-\s*管理者[^:：]*[:：]\s*([a-z0-9][a-z0-9-]*)/m) || [])[1] || '')
  };
}

/**
 * todo の集約（同時編集が起きないように、ファイルごとに書く人を1人に決めている）
 *  - projects/<slug>/todo.md       管理者（project.md の「- 管理者:」1名）だけが書く。タスクを作って担当を割り振る
 *  - members/<id>/todo.md          本人だけが書く。割り振られたタスクの状態と、自分で足したタスク
 *  - 全体の todo = 上の2つを ID でつないだもの（同じ入力なら必ず同じ結果）
 */
const TODO_CLOSED_ = ['完了', '見送り'];

/** projects/<slug>/todo.md: [{id, task, body, done, owner, due, link}]（task=タイトル, body=内容, done=完了条件） */
function parseTodoAssign_(text) {
  const s = splitSections_(text);
  return tableRows_(s['タスクと担当'] || []).map(r => ({ id: r[0], task: r[1] || '', body: r[2] || '', done: r[3] || '', owner: r[4] || '', due: r[5] || '', link: r[6] || '' }))
    .filter(t => t.id && t.task);
}

/** members/<id>/todo.md: {assigned: {ID: {state, start, note}}, own: [{task, body, done, due, link, state, start, note}]} */
function parseMemberTodo_(text) {
  const s = splitSections_(text);
  const assigned = {};
  tableRows_(s['割り振られたタスク'] || []).forEach(r => { if (r[0]) assigned[r[0]] = { state: r[1] || '未着手', start: r[2] || '', note: r[3] || '' }; });
  const own = tableRows_(s['自分で足したタスク'] || []).map(r => ({ task: r[0] || '', body: r[1] || '', done: r[2] || '', due: r[3] || '', link: r[4] || '', state: r[5] || '未着手', start: r[6] || '', note: r[7] || '' }))
    .filter(t => t.task);
  return { assigned: assigned, own: own };
}

/** projects/<slug>/intake.md（受付リスト）: [{id, date, client, source, said, now, want, feat, owner, verdict, issue}] */
function parseIntake_(text) {
  const s = splitSections_(text);
  return tableRows_(s['受付'] || []).map(r => ({ id: r[0], date: r[1] || '', client: r[2] || '', source: r[3] || '', said: r[4] || '', now: r[5] || '', want: r[6] || '', feat: r[7] || '', owner: r[8] || '', verdict: r[9] || '未対応', issue: r[10] || '' }))
    .filter(x => x.id);
}

/**
 * 見出し行の1マス目が head に一致する最初の表を {headers, rows} で返す（列は md のまま。列を足しても壊れない）。
 * Docs で編集されたときのエスケープ（\| 以外の \x）は外す
 */
function tableByHead_(text, head) {
  const lines = stripComments_(String(text || '').split(/\r?\n/));
  const cells = l => l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim().replace(/\\([^|])/g, '$1'));
  const i = lines.findIndex(l => /^\s*\|/.test(l) && cells(l)[0] === head);
  if (i < 0) return { headers: [], rows: [] };
  const headers = cells(lines[i]);
  const rows = [];
  for (let j = i + 2; j < lines.length && /^\s*\|/.test(lines[j]); j++) {
    const r = cells(lines[j]);
    if (r.some(c => c !== '')) rows.push(headers.map((_, k) => r[k] || ''));
  }
  return { headers, rows };
}

/**
 * シートの todo タブで直した「状態・備考」を、本人の members/<id>/todo.md に書き戻した文章を返す（決定ログ D-28）。
 * id があれば「割り振られたタスク」の行（無ければ足す）、無ければ「自分で足したタスク」をタイトルで探す。
 * 状態を「対応中」にしたとき、着手日が空なら today を入れる。見つからなければ null
 */
function setMemberTodo_(text, t) {
  const lines = String(text || '').split('\n');
  const sec = name => {
    const h = lines.findIndex(l => new RegExp('^##\\s+' + name).test(l));
    if (h < 0) return null;
    let i = h + 1; while (i < lines.length && !/^\s*\|/.test(lines[i]) && !/^##\s/.test(lines[i])) i++;
    if (i >= lines.length || /^##\s/.test(lines[i])) return null;
    let e = i + 2; while (e < lines.length && /^\s*\|/.test(lines[e])) e++;
    return { head: i, end: e };
  };
  const cells = l => l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
  const row = c => '| ' + c.join(' | ') + ' |';
  const esc = v => String(v == null ? '' : v).replace(/\|/g, '／').replace(/\n/g, ' ');
  const start = (old, state) => old || (state === '対応中' ? t.today : '');
  if (t.id) {
    const r = sec('割り振られたタスク'); if (!r) return null;
    for (let i = r.head + 2; i < r.end; i++) {
      const c = cells(lines[i]);
      if (c[0] === t.id) { lines[i] = row([t.id, esc(t.state), start(c[2], t.state), esc(t.note)]); return lines.join('\n'); }
    }
    lines.splice(r.end, 0, row([t.id, esc(t.state), start('', t.state), esc(t.note)]));
    return lines.join('\n');
  }
  const r = sec('自分で足したタスク'); if (!r) return null;
  for (let i = r.head + 2; i < r.end; i++) {
    const c = cells(lines[i]);
    if (c[0] === t.title) { while (c.length < 8) c.push(''); c[5] = esc(t.state); c[6] = start(c[6], t.state); c[7] = esc(t.note); lines[i] = row(c); return lines.join('\n'); }
  }
  return null;
}

/** feature.md から {id, name, owner}（owner は先頭の id だけ） */
function parseFeature_(text) {
  text = String(text || '');
  const h = text.match(/^#\s*(FEAT_\d+)\s*[:：]\s*(.+?)\s*$/m) || [];
  const o = text.match(/^-\s*担当[^:：\n]*[:：]\s*([a-z0-9][a-z0-9-]*)/m) || [];  // 「担当（企画）」が先なら企画担当
  const st = text.match(/^-\s*状態\s*[:：]\s*([^\s<]+)/m) || [];
  return { id: h[1] || '', name: h[2] || '', owner: o[1] || '', state: st[1] || '' };
}

/**
 * 受付リストから、機能の担当者の todo を作る（機能ごとに「未対応の受付 n件を判定する」1行）。
 * feats = {FEAT_xxx: {name, owner}}。機能のない未対応は管理者（manager）の「週次の全員会議で判定」1行にまとめる
 */
function intakeTodos_(intake, feats, manager) {
  const open = intake.filter(x => x.verdict === '未対応' || x.verdict === '');
  const by = {};
  open.forEach(x => { const k = x.feat || ''; (by[k] = by[k] || []).push(x); });
  const out = [];
  Object.keys(by).sort().forEach(k => {
    const f = feats[k];
    const n = by[k].length;
    if (k && f) out.push({ id: 'IN:' + k, task: '「' + f.name + '」の受付 ' + n + '件を判定する', body: by[k].map(x => x.id).join(' '), done: '各行の判定（Issue にする／見送り／保留）が埋まる', owner: by[k][0].owner || f.owner, due: '', link: 'intake.md', state: '未着手', start: '', note: '' });
    else out.push({ id: 'IN:', task: '機能のない受付 ' + n + '件を全員会議で判定する', body: by[k].map(x => x.id).join(' '), done: '各行の判定が埋まる', owner: manager || '', due: '', link: 'intake.md', state: '未着手', start: '', note: '' });
  });
  return out;
}

/**
 * 全体の todo を作る（1ワークスペース＝1PJ）。members = {id: parseMemberTodo_ の結果}、extra = intakeTodos_ の結果
 * 返り値: [{id, task, body, done, owner, due, link, state, start, note}]（完了・見送りを除き、期限→担当→ID の順）
 */
function mergeTodo_(slug, assigns, members, extra) {
  const out = [];
  assigns.forEach(a => {
    const m = members[a.owner];
    const st = (m && m.assigned[a.id]) || { state: '未着手', start: '', note: '' };
    out.push({ id: a.id, task: a.task, body: a.body, done: a.done, owner: a.owner, due: a.due, link: a.link, state: st.state, start: st.start, note: st.note });
  });
  Object.keys(members).sort().forEach(id => {
    members[id].own.forEach(t => {
      out.push({ id: '', task: t.task, body: t.body, done: t.done, owner: id, due: t.due, link: t.link, state: t.state, start: t.start, note: t.note });
    });
  });
  (extra || []).forEach(t => out.push(t));
  const key = t => [t.due || '9999-99-99', t.owner, t.id || '~', t.task].join('\u0000');
  return out.filter(t => TODO_CLOSED_.indexOf(t.state) < 0).sort((a, b) => key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0);
}

/** 期限までの日数（YYYY-MM-DD 同士）。期限なしは null */
function daysLeft_(due, today) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(due || '')) return null;
  const d = Date.UTC(+due.slice(0, 4), +due.slice(5, 7) - 1, +due.slice(8, 10));
  const t = Date.UTC(+today.slice(0, 4), +today.slice(5, 7) - 1, +today.slice(8, 10));
  return Math.round((d - t) / 86400000);
}

/** 相対パスを PJフォルダ基準で正規化する（../ を解決）。絶対URLはそのまま */
function normalizePath_(base, rel) {
  if (/^https?:\/\//.test(rel)) return rel;
  const parts = (base ? base.split('/') : []).concat(String(rel).split('#')[0].split('/'));
  const out = [];
  parts.forEach(p => {
    if (!p || p === '.') return;
    if (p === '..') out.pop(); else out.push(p);
  });
  return out.join('/');
}

if (typeof module !== 'undefined') {
  module.exports = { setMemberTodo_, docsClean_, tableByHead_, parseTodoAssign_, parseMemberTodo_, parseIntake_, parseFeature_, intakeTodos_, mergeTodo_, parseDashboard_, parseProject_, parseRubric_, parseProposals_, countMetrics_, upsertMetricsCsv_, reposOf_, METRICS_, daysLeft_, normalizePath_, STAGES_ };
}
