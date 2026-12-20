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
    now: now
  };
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
  module.exports = { parseDashboard_, parseProject_, parseRubric_, parseProposals_, daysLeft_, normalizePath_, STAGES_ };
}
