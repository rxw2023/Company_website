/**
 * 图片 / 彩页资源映射表（唯一入口）
 *
 * 线上 2026-12-22 版把图片从十来个静态 import 扩到了思必驰、HRAVC、玩视智能
 * 三个品牌 + 首屏轮播 + 响应式缩略图。逐条写 import 会变成几百行流水账，
 * 这里改用 Vite 的 import.meta.glob 拿到「源文件路径 → 打包后 URL」的映射，
 * 再用文件名反推资源 key（如 "a1-1"、"w1-1"、"logo-aipeech"）。
 *
 * 约定不变：业务数据里只存 key，不存打包后的哈希文件名；
 * 新增图片 → 文件放进 src/assets/images/ → 按文件名自动登记 key。
 */

/** src/assets/images 下所有原始图片（gen/ 是响应式变体，归 responsiveImage 管） */
const imageModules = import.meta.glob('../assets/images/*.{webp,png,jpg,jpeg}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

function fileKey(filePath: string): string {
  // ../assets/images/a1-1.webp → a1-1
  return filePath.replace(/^.*\//, '').replace(/\.(webp|png|jpe?g)$/i, '');
}

const ALL_IMAGES: Record<string, string> = {};
for (const [filePath, url] of Object.entries(imageModules)) {
  ALL_IMAGES[fileKey(filePath)] = url;
}

/**
 * 思必驰产品图集 key → URL（保持旧导出名，Home / 详情页等旧调用方不用改）
 * 新版的品牌图、首屏图也统一并进这张映射：key 在全站是同一个命名空间。
 */
export const IMAGE_BY_KEY: Record<string, string> = { ...ALL_IMAGES };

/** 案例图片 key（"e1" / "e3-1" …）→ URL —— 与统一表同一份，导出名兼容旧调用 */
export const CASE_IMAGE_BY_KEY: Record<string, string> = ALL_IMAGES;

/** 品牌产品图片 key（"h1-1" / "w1-1" / "logo-*" …）→ URL */
export const BRAND_IMAGE_BY_KEY: Record<string, string> = ALL_IMAGES;

/** 首屏轮播图 key（"hd-rmp1w" / "hd-vmm0412" …）→ URL */
export const HERO_IMAGE_BY_KEY: Record<string, string> = ALL_IMAGES;

/** 案例视频 key（"e1" / "e2"）→ URL */
const videoModules = import.meta.glob('../assets/videos/*.mp4', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

export const CASE_VIDEO_BY_KEY: Record<string, string> = {};
for (const [filePath, url] of Object.entries(videoModules)) {
  CASE_VIDEO_BY_KEY[filePath.replace(/^.*\//, '').replace(/\.mp4$/i, '')] = url;
}

/**
 * 彩页文件名 → 打包后的 PDF URL
 * 新版 products.json 的 pdf 字段换成了 ansi 小写文件名（ma600d.pdf 等），
 * 旧版中文文件名的 PDF 还留在磁盘上，glob 一并登记以兼容旧数据。
 */
const pdfModules = import.meta.glob('../assets/pdf/*.pdf', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

export const PDF_BY_FILE: Record<string, string> = {};
for (const [filePath, url] of Object.entries(pdfModules)) {
  PDF_BY_FILE[filePath.replace(/^.*\//, '')] = url;
}
