/** 由 scripts/english-content-check.mjs 生成：各内容包去重后的收录数量 */
export interface PackCount {
  words: number
  sentences: number
}

export const PACK_COUNTS: Record<string, PackCount> = {
  "basic": { words: 219, sentences: 0 },
  "college": { words: 210, sentences: 0 },
  "cet": { words: 259, sentences: 0 },
  "cet6": { words: 413, sentences: 0 },
  "postgrad": { words: 464, sentences: 0 },
  "cs": { words: 184, sentences: 120 },
  "ee": { words: 189, sentences: 120 },
  "mech": { words: 375, sentences: 110 },
  "civil": { words: 346, sentences: 100 },
  "med": { words: 405, sentences: 110 },
  "econ": { words: 372, sentences: 100 },
  "mgmt": { words: 135, sentences: 100 },
  "law": { words: 227, sentences: 100 },
  "art": { words: 211, sentences: 100 },
  "chem": { words: 197, sentences: 100 },
  "agri": { words: 209, sentences: 100 },
  "edu": { words: 159, sentences: 100 },
  "logistics": { words: 269, sentences: 100 },
  "media": { words: 193, sentences: 100 },
  "aviation": { words: 275, sentences: 100 },
  "mathphys": { words: 158, sentences: 100 },
  "daily": { words: 518, sentences: 0 },
  "business": { words: 212, sentences: 0 },
  "travel": { words: 169, sentences: 0 },
  "academic": { words: 197, sentences: 0 },
  "phrase": { words: 0, sentences: 210 },
  "sent-daily": { words: 0, sentences: 360 },
  "sent-campus": { words: 0, sentences: 360 },
  "sent-academic": { words: 0, sentences: 360 },
  "sent-business": { words: 0, sentences: 360 },
  "sent-travel": { words: 0, sentences: 359 },
}
