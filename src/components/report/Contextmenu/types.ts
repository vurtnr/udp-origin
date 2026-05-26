/**
 * 上下文菜单项接口
 */
export interface ContextmenuItem {
  /** 菜单项文本 */
  text?: string;
  /** 菜单项副标题 */
  subText?: string;
  /** 是否为分隔线 */
  divider?: boolean;
  /** 是否禁用 */
  disable?: boolean;
  /** 是否隐藏 */
  hide?: boolean;
  /** 子菜单 */
  children?: ContextmenuItem[];
  /** 点击事件处理函数 */
  handler?: (el: HTMLElement) => void;
}

/**
 * 坐标接口
 */
export interface Axis {
  /** X轴坐标 */
  x: number;
  /** Y轴坐标 */
  y: number;
}