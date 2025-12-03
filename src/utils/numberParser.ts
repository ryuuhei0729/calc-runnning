/**
 * 日本語の数字文字列を数値に変換する
 * 0-50の範囲に対応
 */
export function parseJapaneseNumber(text: string): number | null {
  // 空白や句読点を除去
  const normalized = text.trim().replace(/[、。，．]/g, '');

  // 数字のマッピング
  const numberMap: {[key: string]: number} = {
    ぜろ: 0,
    れい: 0,
    ゼロ: 0,
    零: 0,
    いち: 1,
    一: 1,
    に: 2,
    二: 2,
    さん: 3,
    三: 3,
    よん: 4,
    し: 4,
    四: 4,
    ご: 5,
    五: 5,
    ろく: 6,
    六: 6,
    なな: 7,
    しち: 7,
    七: 7,
    はち: 8,
    八: 8,
    きゅう: 9,
    く: 9,
    九: 9,
    じゅう: 10,
    十: 10,
  };

  // 直接マッチする場合
  if (numberMap[normalized] !== undefined) {
    return numberMap[normalized];
  }

  // 二桁の数字をパース（例: 「じゅういち」「じゅうよん」など）
  const twoDigitPattern =
    /^(じゅう|十)(いち|に|さん|よん|し|ご|ろく|なな|しち|はち|きゅう|く|一|二|三|四|五|六|七|八|九)$/;
  const twoDigitMatch = normalized.match(twoDigitPattern);
  if (twoDigitMatch) {
    const ones = numberMap[twoDigitMatch[2]];
    if (ones !== undefined) {
      return 10 + ones;
    }
  }

  // 「にじゅう」「さんじゅう」「よんじゅう」「ごじゅう」などのパターン
  const tensPattern =
    /^(いち|に|さん|よん|し|ご|ろく|なな|しち|はち|きゅう|く|一|二|三|四|五|六|七|八|九)(じゅう|十)(いち|に|さん|よん|し|ご|ろく|なな|しち|はち|きゅう|く|一|二|三|四|五|六|七|八|九)?$/;
  const tensMatch = normalized.match(tensPattern);
  if (tensMatch) {
    const tens = numberMap[tensMatch[1]];
    const ones = tensMatch[3] ? numberMap[tensMatch[3]] : 0;
    if (tens !== undefined && ones !== undefined) {
      const result = tens * 10 + ones;
      if (result >= 0 && result <= 50) {
        return result;
      }
    }
  }

  // アラビア数字が含まれている場合
  const arabicMatch = normalized.match(/^\d+$/);
  if (arabicMatch) {
    const num = parseInt(arabicMatch[0], 10);
    if (num >= 0 && num <= 50) {
      return num;
    }
  }

  return null;
}

/**
 * 音声認識の結果から数字を抽出する
 * 数字以外の言葉を無視し、最初に見つかった数字を返す
 */
export function extractNumberFromSpeech(text: string): number | null {
  // 数字のパターンを抽出
  const patterns = [
    // 0-9
    /(ぜろ|れい|ゼロ|零|いち|一|に|二|さん|三|よん|し|四|ご|五|ろく|六|なな|しち|七|はち|八|きゅう|く|九)/g,
    // 10-19
    /(じゅう|十)(いち|に|さん|よん|し|ご|ろく|なな|しち|はち|きゅう|く|一|二|三|四|五|六|七|八|九)/g,
    // 20-29
    /(に|二)(じゅう|十)(いち|に|さん|よん|し|ご|ろく|なな|しち|はち|きゅう|く|一|二|三|四|五|六|七|八|九)?/g,
    // 30-39
    /(さん|三)(じゅう|十)(いち|に|さん|よん|し|ご|ろく|なな|しち|はち|きゅう|く|一|二|三|四|五|六|七|八|九)?/g,
    // 40-49
    /(よん|し|四)(じゅう|十)(いち|に|さん|よん|し|ご|ろく|なな|しち|はち|きゅう|く|一|二|三|四|五|六|七|八|九)?/g,
    // 50
    /(ご|五)(じゅう|十)/g,
    // アラビア数字
    /\b([0-9]|[1-4][0-9]|50)\b/g,
  ];

  for (const pattern of patterns) {
    const matches = text.match(pattern);
    if (matches && matches.length > 0) {
      const parsed = parseJapaneseNumber(matches[0]);
      if (parsed !== null && parsed >= 0 && parsed <= 50) {
        return parsed;
      }
    }
  }

  return null;
}
