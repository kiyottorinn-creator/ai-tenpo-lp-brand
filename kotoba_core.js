// kotoba_core.js — 「どの店にも書いてある言い方」の辞書と、その検出
// 辞書に出典はありません。著者が決めた基準です。ただし bunrui が "iisugi" の6件だけは
// 景品表示法（不当景品類及び不当表示防止法）第5条の優良誤認・有利誤認の考え方を根拠にしています。

const JISHO = [
  // --- 中身が無い言い方（著者の基準・18件）---
  { go: 'アットホーム', bunrui: 'kuusho', riyuu: '店の空気を書いたつもりで、読む人の頭には何も映りません。狭いのか、話しかけられるのか、静かなのかが分かりません', kakikae: '席数と「同時に何人まで入れるか」を書く。例: 3席で、同じ時間に入るのは2人までです' },
  { go: 'こだわり', bunrui: 'kuusho', riyuu: '何にこだわったかが書いてありません。こだわっていない店がそう書かないので、差がつきません', kakikae: 'こだわった対象と、やめたことを並べる。例: 1人に2時間の枠を取るので、同時に別の人を進めません' },
  { go: 'お客様第一', bunrui: 'kuusho', riyuu: '反対のことを書く店がないので、読む人の判断材料になりません', kakikae: '客のために捨てたものを書く。例: 当日の飛び込みは受けていません。前の人の仕上げが途中になるからです' },
  { go: '心を込め', bunrui: 'kuusho', riyuu: '気持ちの表明で、やっていることが分かりません', kakikae: '手順にして書く。例: 最初の20分は切らずに、今の髪の状態と前回からの伸び方を見ます' },
  { go: '上質', bunrui: 'kuusho', riyuu: '誰が決めた上質かが書いてありません。値段の根拠にもなりません', kakikae: '物の名前で書く。例: 床は無垢のオーク材、照明は裸電球のペンダントです' },
  { go: 'ひととき', bunrui: 'kuusho', riyuu: '時間の長さも中身も分かりません。雑誌の見出しの言い方です', kakikae: '時間を数字で書く。例: 2時間の枠です。そのうち30分はシャンプー台で寝られます' },
  { go: '洗練', bunrui: 'kuusho', riyuu: '仕上がりの絵が浮かびません。写真があるなら言葉はいりません', kakikae: '写真の説明に置き換える。例: 下の6枚は、染めずにハイライトだけを入れた後の髪です' },
  { go: '丁寧なカウンセリング', bunrui: 'kuusho', riyuu: '丁寧の中身がありません。どの店も同じ言い方をします', kakikae: '聞く項目を数字で出す。例: 最初に、家でのドライヤーの時間と、朝に直す手間を聞きます' },
  { go: '癒し', bunrui: 'kuusho', riyuu: '感想を先に言ってしまっています。感じるのは読む人の仕事です', kakikae: '静かさの条件を書く。例: 同じ時間に入るのは2人までなので、話し声は基本的にしません' },
  { go: '自分らしさ', bunrui: 'kuusho', riyuu: '誰にでも当てはまるので、来る人を選べません', kakikae: '来てほしい人の生活を書く。例: 平日の10時から14時に動ける人向けです' },
  { go: '寄り添', bunrui: 'kuusho', riyuu: '何をするかが書いてありません。美容室以外の業種でもそのまま使えてしまいます', kakikae: '具体的な対応に置き換える。例: 染めるかどうか決まっていない人には、その日は染めない案も出します' },
  { go: '一人ひとり', bunrui: 'kuusho', riyuu: 'まとめて扱う店がないので、差がつきません', kakikae: '枠の取り方で書く。例: 1人に2時間です。同時進行はしません' },
  { go: '落ち着いた雰囲気', bunrui: 'kuusho', riyuu: '写真を見れば分かることを、言葉で言い直しています', kakikae: '音と人数で書く。例: BGMは小さめ、同じ時間に入るのは2人までです' },
  { go: 'リラックス', bunrui: 'kuusho', riyuu: '結果の感想です。条件が書いてありません', kakikae: '条件を書く。例: 施術中に話しかけられたくない人は、予約のときにそう書いてください' },
  { go: 'トータル', bunrui: 'kuusho', riyuu: '全部やると書くと、何が得意なのか分からなくなります', kakikae: '得意なもの1つに絞る。例: 白髪を染めずに明るく見せるハイライトが中心です' },
  { go: 'ナチュラル', bunrui: 'kuusho', riyuu: '人によって意味が逆になります。言われた側は確認できません', kakikae: '見え方で書く。例: 伸びてきても根元の境目が出にくい入れ方です' },
  { go: 'おしゃれ', bunrui: 'kuusho', riyuu: '誰が見ておしゃれかが分かりません。来てほしい年代も伝わりません', kakikae: '年代と場面で書く。例: 40代で、仕事の日も休みの日も同じ髪でいたい人向けです' },
  { go: '居心地', bunrui: 'kuusho', riyuu: '感想の先取りです。来る前の人には確かめようがありません', kakikae: '席の構造で書く。例: 奥の1席は仕切りがあり、子どもを連れて来られます' },

  // --- 根拠が要る言い方（景品表示法 第5条の考え方・6件）---
  { go: '業界最安', bunrui: 'iisugi', riyuu: '取引条件が著しく有利だと見せる表示にあたる可能性があります。何と比べて最安かを示せないなら書けません', kakikae: '自店の金額だけを書く。例: カット5,500円です', konkyo: '景品表示法 第5条2号（有利誤認表示）' },
  { go: '日本一', bunrui: 'iisugi', riyuu: '実際より著しく優良だと見せる表示にあたる可能性があります。順位の出どころが必要です', kakikae: '数えられる事実に置き換える。例: 2019年に開いて、今年で8年目です', konkyo: '景品表示法 第5条1号（優良誤認表示）' },
  { go: '絶対', bunrui: 'iisugi', riyuu: '例外がないことを示せません。1件でも外れると表示が嘘になります', kakikae: '条件つきに書き換える。例: 髪の状態によっては、その日は染めない案を出します', konkyo: '景品表示法 第5条1号（優良誤認表示）' },
  { go: 'どんな髪質でも', bunrui: 'iisugi', riyuu: '全部に効くという意味になります。確かめた範囲を超えています', kakikae: '向かない場合を書く。例: 直近3か月以内に黒染めをした髪は、明るくしにくいです', konkyo: '景品表示法 第5条1号（優良誤認表示）' },
  { go: '誰でも', bunrui: 'iisugi', riyuu: '対象を絞らない言い方は、来てほしい人に届かなくなるうえ、例外の説明もできません', kakikae: '対象を書く。例: 白髪が出始めて、染めるかどうかで迷っている人向けです', konkyo: '景品表示法 第5条1号（優良誤認表示）' },
  { go: '必ず', bunrui: 'iisugi', riyuu: '結果を約束する言い方です。髪の状態は人によって違います', kakikae: '実際にあった言葉を引く。例: 伸びてきても根元が目立たない、と言われます', konkyo: '景品表示法 第5条1号（優良誤認表示）' },
];

// 本文から辞書の語を探す。返すのは語・分類・何回出たか・前後の文字
function sagasu(honbun) {
  const text = String(honbun || '');
  const atari = [];
  for (const e of JISHO) {
    let i = 0;
    const basho = [];
    while ((i = text.indexOf(e.go, i)) !== -1) {
      basho.push({ ichi: i, mae_ato: text.slice(Math.max(0, i - 16), i + e.go.length + 16).replace(/\s+/g, ' ') });
      i += e.go.length;
    }
    if (basho.length) atari.push({ go: e.go, bunrui: e.bunrui, kaisuu: basho.length, riyuu: e.riyuu, kakikae: e.kakikae, konkyo: e.konkyo || '著者の基準（出典はありません）', basho });
  }
  const goukei = atari.reduce((a, b) => a + b.kaisuu, 0);
  return {
    jisho_kensuu: JISHO.length,
    kuusho_kensuu: JISHO.filter(e => e.bunrui === 'kuusho').length,
    iisugi_kensuu: JISHO.filter(e => e.bunrui === 'iisugi').length,
    atari, goukei,
    iisugi_atari: atari.filter(a => a.bunrui === 'iisugi').reduce((a, b) => a + b.kaisuu, 0),
  };
}

module.exports = { JISHO, sagasu };
