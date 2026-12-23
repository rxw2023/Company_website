/**
 * 「在线工具」数据访问层 —— 数据本体在 ./tools.json
 *
 * 2026-12-22 线上版新增：BDM 显示屏尺寸与观看距离计算器。
 * 工具页面本身是一个公开的静态 iframe（public/tools/bdm-display-calculator.html），
 * 这里只放它的标题、简介、公式与适用边界等展示文案。
 */
import catalog from './tools.json';

export interface ToolSection {
  heading: string;
  paragraphs: string[];
}

export interface Tool {
  id: string;
  title: string;
  summary: string;
  description: string;
  category: string;
  badge: string;
  frame: string;
  frameTitle: string;
  minHeight: number;
  highlights: string[];
  formulas: string[];
  sections: ToolSection[];
}

interface ToolCatalog {
  tools: Tool[];
}

const typed = catalog as unknown as ToolCatalog;

export const TOOLS: readonly Tool[] = typed.tools;

const BY_ID: Record<string, Tool> = Object.fromEntries(
  TOOLS.map((t) => [t.id, t])
);

export function getTool(id: string | undefined): Tool | undefined {
  return id ? BY_ID[id] : undefined;
}

export function toolPath(id: string): string {
  return `/insights/tools/${id}`;
}
