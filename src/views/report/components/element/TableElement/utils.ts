import { TableCellStyle } from '@/types/report/slides'

/**
 * 计算单元格文本样式
 * @param style 单元格文本样式原数据
 */
export const getTextStyle = (style?: TableCellStyle) => {
  if (!style) return {}
  const {
    bold,
    em,
    underline,
    strikethrough,
    color,
    backcolor,
    fontsize,
    fontname,
    align,
  } = style

  // 处理文本装饰样式 - 支持下划线和删除线
  let textDecoration = `${underline ? 'underline' : ''} ${strikethrough ? 'line-through' : ''}`
  if (textDecoration === ' ') textDecoration = 'none'

  // 返回完整的文本样式对象
  return {
    fontWeight: bold ? 'bold' : 'normal',  // 字体粗细
    fontStyle: em ? 'italic' : 'normal',   // 字体样式（斜体）
    textDecoration,                         // 文本装饰（下划线、删除线）
    color: color || '#000',                // 文字颜色，默认黑色
    backgroundColor: backcolor || '',      // 背景颜色
    fontSize: fontsize || '14px',          // 字体大小，默认14px
    fontFamily: fontname || '微软雅黑',    // 字体族，默认微软雅黑
    textAlign: align || 'left',            // 文本对齐方式，默认左对齐
  }
}

/**
 * 格式化文本内容 - 处理换行和空格显示
 * @param text 待格式化的文本内容
 */
export const formatText = (text: string) => {
  // 将换行符转换为HTML换行标签，将空格转换为HTML空格实体
  return text.replace(/\n/g, '</br>').replace(/ /g, '&nbsp;')
}