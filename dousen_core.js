// dousen_core.js — 問い合わせの導線7つと、見せる順番5ブロックを数える
// 「安っぽい」とは別の問題で、問い合わせが来ないページはここが抜けていることが多い

const DOUSEN = [
  { id: 'denwa', namae: '電話番号', shiraberu: t => /0\d{1,3}-\d{2,4}-\d{3,4}/.test(t), naze: '年代が上の人は電話で予約します。番号が無いと、その人は戻ってきません' },
  { id: 'yoyaku', namae: '予約できる場所へのリンク', shiraberu: t => /https?:\/\//.test(t) && /(予約|LINE|ライン|ネット予約)/.test(t), naze: 'ページを読んで行く気になった瞬間に、押す場所が必要です' },
  { id: 'jikan', namae: '営業時間', shiraberu: t => /[0-9０-９]{1,2}\s*[:：時]\s*[0-9０-９]{0,2}\s*分?\s*(から|〜|~|-|–|ー)\s*[0-9０-９]{1,2}\s*[:：時]/.test(t), naze: '開いている時間が分からないと、電話をかける判断ができません' },
  { id: 'teikyuu', namae: '定休日', shiraberu: t => /(定休|休み|休業|お休み)/.test(t), naze: '行こうと思った日が休みだと、その人はもう調べ直しません' },
  { id: 'juusho', namae: '住所または地域名', shiraberu: t => /(都|道|府|県|市|区|町|村)/.test(t), naze: '近いかどうかが最初の判断です。地域名が無いと検索にも出ません' },
  { id: 'access', namae: '最寄り駅からの所要時間', shiraberu: t => /(駅|停).{0,12}(徒歩|歩いて).{0,6}[0-9０-９]{1,2}\s*分|[0-9０-９]{1,2}\s*分.{0,8}(駅|停)/.test(t), naze: '徒歩何分かで、行く行かないが決まります' },
  { id: 'chuusha', namae: '駐車場があるかないか', shiraberu: t => /(駐車|パーキング|コインP|停められ)/.test(t), naze: '車で来る人には、無いと書いてあるほうが親切です。無いと分からないまま来て遅れます' },
];

// 見せる順番。この順に出てくるのが望ましい
const JUNBAN = [
  { id: 'dare', namae: '誰向けか', shiraberu: t => /([0-9０-９]{2}\s*(代|歳)|こんな人|こんな方|向いて(い|ま)|向けです|向きです|人のため|方のため|人へ|方へ|迷っている|決めていない|気になっている|困っている)/.test(t) },
  { id: 'chigai', namae: 'ほかと何が違うか', shiraberu: t => /(違うこと|違います|違うのは|ほかの店と|他店と|やりません|しません|進めません|進めない|受けていません|取っていません|だけです|専門|中心です|だけを)/.test(t) },
  { id: 'shouko', namae: '証拠（客の言葉・年数・写真）', shiraberu: t => /(と言われ|という声|年目|から[0-9０-９]{4}年|写真|下の[0-9０-９]{1,2}枚|枚です)/.test(t) },
  { id: 'nedan', namae: '値段', shiraberu: t => /[0-9０-９,]{3,7}\s*円/.test(t) },
  { id: 'yoyaku_hou', namae: '予約の取り方', shiraberu: t => /(予約|ご来店|お電話|LINE)/.test(t) },
];

function shiraberu(honbun) {
  const t = String(honbun || '');
  const dousen = DOUSEN.map(d => ({ id: d.id, namae: d.namae, ari: d.shiraberu(t), naze: d.naze }));
  const kaketa = dousen.filter(d => !d.ari);

  // 順番は「そのブロックを示す言い方が、本文の何文字目で最初に出たか」で見る
  const ichi = JUNBAN.map(j => {
    let saisho = -1;
    const bun = t.split(/\n+|(?<=[。！？])/);
    let moji = 0;
    for (const b of bun) {
      if (saisho < 0 && j.shiraberu(b)) saisho = moji;
      moji += b.length;
    }
    return { id: j.id, namae: j.namae, ari: saisho >= 0, ichi: saisho };
  });
  const atta = ichi.filter(x => x.ari);
  // 望ましい順番どおりに並んでいる組の数
  let junchou = 0, kumi = 0;
  for (let a = 0; a < atta.length - 1; a++) {
    for (let b = a + 1; b < atta.length; b++) {
      kumi++;
      if (atta[a].ichi <= atta[b].ichi) junchou++;
    }
  }
  return {
    dousen, dousen_ari: dousen.filter(d => d.ari).length, dousen_zen: DOUSEN.length, kaketa: kaketa.map(d => d.namae),
    junban: ichi, junban_ari: atta.length, junban_zen: JUNBAN.length,
    junban_tadashii_kumi: kumi ? `${junchou}/${kumi}` : null,
  };
}

module.exports = { DOUSEN, JUNBAN, shiraberu };
