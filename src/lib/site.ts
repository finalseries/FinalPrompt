export const REPO_URL = "https://github.com/finalseries/FinalPrompt";

/** Next.js adds the base path to links and scripts, but not to plain image addresses. */
export const avatarUrl = (handle: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/avatars/${handle}.jpg`;

export const text = {
  description: "收集大家在 X 上分享的 prompt：是誰寫的、什麼時候寫的、當時用哪一代模型。",
  people: "選擇作者",
  promptsOf: (handle: string, count: number) => `@${handle} 的 ${count} 條 prompt。`,
  copy: "複製",
  copied: "已複製",
  copyFailed: "請手動選取",
  copyNamed: (title: string) => `複製：${title}`,
  openPost: "在 X 上看原文",
  then: "當時",
  modelsThen: "發佈當天的模型",
  nowIs: (name: string) => `現在是 ${name}`,
  search: "搜尋",
  searchTitle: "搜尋所有 prompt",
  searchHint: "人名、標題或內文",
  noResults: "找不到符合的 prompt",
  rights: (handle: string) => `文字屬於 @${handle}`,
  add: "推薦一條",
  notFound: "找不到這一頁",
  notFoundBack: "回到首頁",
};
