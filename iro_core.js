// iro_core.js — 雰囲気の3語から配色を決める。安っぽく見える原因の半分は、色を決めていないこと
// 色は4つのパレットから選ぶ。語に当たらなければ最初のものになる（勝手に新しい色を作らない）

const PALETTE = [
  { id: 'ki', namae: '木とベージュ', ate: ['木', 'ナチュラル', 'あたたか', '温か', '優し', '静か', 'オーク', '無垢', '漆喰'],
    iro: { ji: '#2c2520', haikei: '#faf7f2', waku: '#e4dcd0', accent: '#8a6b47', botan: '#8a6b47', botan_ji: '#ffffff', obi: '#f1ebe1' },
    moji: { midashi: "'Hiragino Mincho ProN','Yu Mincho',serif", honbun: "'Hiragino Sans','Noto Sans JP',sans-serif" } },
  { id: 'shiro', namae: '白と黒のはっきり', ate: ['シャープ', 'モダン', 'かっこい', '黒', 'コンクリート', '都会', 'ミニマル'],
    iro: { ji: '#15161a', haikei: '#ffffff', waku: '#e2e3e7', accent: '#15161a', botan: '#15161a', botan_ji: '#ffffff', obi: '#f4f5f7' },
    moji: { midashi: "'Hiragino Sans','Noto Sans JP',sans-serif", honbun: "'Hiragino Sans','Noto Sans JP',sans-serif" } },
  { id: 'midori', namae: '濃い緑と真鍮', ate: ['緑', '植物', '観葉', 'レトロ', '落ち着', '大人', '真鍮', '喫茶'],
    iro: { ji: '#1d2a24', haikei: '#f6f7f3', waku: '#d6ded5', accent: '#2f5244', botan: '#2f5244', botan_ji: '#ffffff', obi: '#e8ede6' },
    moji: { midashi: "'Hiragino Mincho ProN','Yu Mincho',serif", honbun: "'Hiragino Sans','Noto Sans JP',sans-serif" } },
  { id: 'kusumi', namae: 'くすみピンクと生成り', ate: ['かわい', '柔らか', 'やわらか', 'ピンク', '花', '女性らし', '明る'],
    iro: { ji: '#3a2c2e', haikei: '#fdf8f6', waku: '#ecdcd9', accent: '#a9625f', botan: '#a9625f', botan_ji: '#ffffff', obi: '#f7ebe8' },
    moji: { midashi: "'Hiragino Mincho ProN','Yu Mincho',serif", honbun: "'Hiragino Sans','Noto Sans JP',sans-serif" } },
];

function erabu(san_go, sozai) {
  const moji = [...(san_go || []), ...(sozai || [])].join(' ');
  const ten = PALETTE.map(p => ({ p, ten: p.ate.filter(a => moji.includes(a)).length, atatta: p.ate.filter(a => moji.includes(a)) }));
  ten.sort((a, b) => b.ten - a.ten);
  const kachi = ten[0];
  return {
    id: kachi.p.id, namae: kachi.p.namae, iro: kachi.p.iro, moji: kachi.p.moji,
    atatta_go: kachi.atatta, ten: kachi.ten,
    riyuu: kachi.ten > 0 ? `雰囲気の語のうち「${kachi.atatta.join('・')}」が当たったので「${kachi.p.namae}」にしました` : '当たる語がなかったので、既定の「木とベージュ」にしました',
    hoka: ten.slice(1).map(x => ({ namae: x.p.namae, ten: x.ten })),
  };
}

module.exports = { PALETTE, erabu };
