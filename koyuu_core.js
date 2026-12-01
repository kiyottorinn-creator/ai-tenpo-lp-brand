// koyuu_core.js — 「店名を他店に差し替えても、そのまま通ってしまう文」が何割あるかを数える
// 考え方: 1つの文の中に、この店にしか無い情報が1つも入っていなければ、その文は他店のページに
// そのまま貼れてしまう。それを「入れ替え可能文」と呼んで数える。
// 見出し（句点が無く14文字以下の行）は数えません。見出しはどの店でも同じ言葉になるからです。

// カルテから「この店にしか無い語」の一覧を作る
function koyuugo(karte) {
  const k = karte, go = new Set();
  const ire = v => { const s = String(v || '').trim(); if (s.length >= 2) go.add(s); };
  ire(k.mise?.namae);
  ire(k.mise?.gyoushu);
  ire(k.basho?.chiiki);
  ire(k.basho?.eki);
  ire(k.eigyou?.jikan);
  ire(k.eigyou?.teikyuu);
  // 「火曜と第3水曜」から「火曜」「第3水曜」も拾う（定休日は店ごとに違う事実）
  String(k.eigyou?.teikyuu || '').split(/と|、|・|\//).forEach(ire);
  (k.fun_iki?.sozai || []).forEach(s => {
    ire(s);
    // 「無垢のオーク材の床」から「オーク材」「漆喰」のような中身の語も拾う
    String(s).split(/の|と|が/).forEach(t => { if (t.length >= 3) ire(t); });
  });
  (k.nedan || []).forEach(n => ire(n.menu));
  (k.chigau_koto || []).forEach(s => String(s).split(/、|。/).forEach(t => { if (t.length >= 6) ire(t); }));
  (k.homerareru_kotoba || []).forEach(ire);
  return [...go];
}

// 数字そのもの（金額・分・席・年・人・枚・時・歳・鉢・台）
const SUUJI = /([0-9０-９]{1,6}(?:,[0-9]{3})*)\s*(円|分|席|年|人|枚|時|歳|鉢|台|名|日|か月|週|%|％)/;
const JIKAN = /[0-9０-９]{1,2}\s*[:：時]\s*[0-9０-９]{0,2}/;
const DENWA = /0\d{1,3}-\d{2,4}-\d{3,4}/;
const URL = /https?:\/\/[^\s）)」】]+/;

// 文に分ける。改行・。・！・？で切る。箇条書きの行頭記号は落とす
function bun_ni_wakeru(honbun) {
  return String(honbun || '')
    .replace(/\r/g, '')
    .split(/\n+|(?<=[。！？!?])/)
    .map(s => s.replace(/^[\s・\-*>#|]+/, '').replace(/[\s|]+$/, '').trim())
    .filter(s => s.replace(/[。、\s]/g, '').length >= 6);
}

// 見出しかどうか。句点・読点が無く、14文字以下
const midashi_ka = s => !/[。、！？]/.test(s) && s.length <= 14;

function hantei(honbun, karte) {
  const go = koyuugo(karte);
  const zen = bun_ni_wakeru(honbun);
  const midashi = zen.filter(midashi_ka);
  const bun = zen.filter(s => !midashi_ka(s));
  const kekka = bun.map(b => {
    const ataru = go.filter(g => b.includes(g));
    const suuji = SUUJI.test(b), jikan = JIKAN.test(b), denwa = DENWA.test(b), url = URL.test(b);
    return { bun: b, koyuu_ari: ataru.length > 0 || suuji || jikan || denwa || url, atatta_go: ataru.slice(0, 4), suuji, jikan, denwa, url };
  });
  const irekae = kekka.filter(x => !x.koyuu_ari);
  return {
    gyou_zen: zen.length,
    midashi_suu: midashi.length,
    bun_suu: kekka.length,
    koyuu_ari_suu: kekka.length - irekae.length,
    irekae_suu: irekae.length,
    irekae_wariai: kekka.length ? Math.round(irekae.length / kekka.length * 1000) / 10 : null,
    koyuugo_suu: go.length,
    irekae_bun: irekae.map(x => x.bun),
    meisai: kekka,
  };
}

module.exports = { koyuugo, bun_ni_wakeru, midashi_ka, hantei };
