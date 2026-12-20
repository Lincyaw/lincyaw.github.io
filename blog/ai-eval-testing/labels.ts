// Both editions share the same diagrams, data and animation timelines.
export const labels = (lang: 'en' | 'zh') => (zh: string, en: string) => lang === 'en' ? en : zh
