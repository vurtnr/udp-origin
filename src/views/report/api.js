import request from '@/utils/request';

/**
 * 保存报告的页面详情
 * @param {Object} data - 包含报告页面详情的数据对象
 * @param {string} data.reportId - 报告ID
 * @param {string} data.cycleId - 周期ID
 * @param {Array} data.pageList - 页面列表数据
 * @param {Array} data.elements - 页面元素数据
 * @returns {Promise} 返回请求Promise，包含保存结果
 */
export function saveReportInfo(data) {
  return request({
    url: 'dataProduct/udpReport/saveReportPageDetail',
    method: 'post',
    data: data
  });
}

/**
 * 保存编辑报告的详情页面
 * @param {Object} data - 包含报告页面编辑数据的数据对象
 * @param {string} data.reportId - 报告ID
 * @param {string} data.cycleId - 周期ID
 * @param {Array} data.pageList - 页面列表数据
 * @param {Array} data.elements - 页面元素数据
 * @returns {Promise} 返回请求Promise，包含保存结果
 */
export function saveEditReport(data) {
  return request({
    url: 'dataProduct/udpReport/updateReportPageDetail',
    method: 'post',
    data: data
  });
}

/**
 * 获取报告详情页面
 * @param {Object} params - 查询参数对象
 * @param {string} params.reportId - 报告ID
 * @param {string} params.cycleId - 周期ID（可选）
 * @param {string} params.cycleValue - 周期值（可选）
 * @param {number} params.editOrNot - 是否编辑模式（1=查看，2=编辑）
 * @returns {Promise} 返回请求Promise，包含报告详情数据
 */
export function getReportDetail(params = {}) {
  return request({
    url: `dataProduct/udpReport/listReportPage`,
    method: 'get',
    params
  });
}

/**
 * 预览页面保存回显
 * @param {Object} data - 包含预览报告数据的数据对象
 * @param {string} data.reportId - 报告ID
 * @param {string} data.cycleId - 周期ID
 * @param {Array} data.pageList - 页面列表数据
 * @param {Array} data.elements - 页面元素数据
 * @returns {Promise} 返回请求Promise，包含预览保存结果
 */
export function savePrviewReport(data) {
  return request({
    url: 'dataProduct/udpReport/previewReportPage',
    method: 'post',
    data: data
  });
}

/**
 * 获取数据分类树结构
 * @param {string} parentId - 父级分类ID
 * @returns {Promise} 返回请求Promise，包含分类树数据
 */
export function getDistData(parentId) {
  return request({
    url: `/dataProduct/dgCategory/dgcategoryTreeDy?id=${parentId}`,
    method: 'get'
  });
}

/**
 * 检查有效的周期
 * @param {Object} params - 查询参数对象
 * @param {string} params.reportId - 报告ID
 * @param {string} params.cycleId - 周期ID
 * @returns {Promise} 返回请求Promise，包含周期验证结果
 */
export function checkValidCycle(params) {
  return request({
    url: `/dataProduct/udpReport/checkValidCycle`,
    method: 'get',
    params
  });
}

/**
 * 获取报告基本信息
 * @param {Object} params - 查询参数对象
 * @param {string} params.reportId - 报告ID
 * @returns {Promise} 返回请求Promise，包含报告基本信息数据
 */
export function getReportBasicInfo(params) {
  return request({
    url: `/dataProduct/udpReport/getReportBasicInfo`,
    method: 'get',
    params
  });
}

/**
 * 获取报告基本信息的多语言版本
 * @param {Object} params - 查询参数对象
 * @param {string} params.reportId - 报告ID
 * @param {string} params.lang - 语言代码（如：zh_CN, en_US）
 * @returns {Promise} 返回请求Promise，包含多语言版本的报告基本信息数据
 */
export function getReportBasicInfoLang(params) {
  return request({
    url: `/dataProduct/udpReport/getReportBasicInfoLang`,
    method: 'get',
    params
  });
}

/**
 * 对比报告信息
 * @param {Object} data - 包含对比数据的数据对象
 * @param {string} data.reportId1 - 第一个报告ID
 * @param {string} data.reportId2 - 第二个报告ID
 * @param {string} data.cycleId1 - 第一个报告周期ID
 * @param {string} data.cycleId2 - 第二个报告周期ID
 * @returns {Promise} 返回请求Promise，包含报告对比结果
 */
export function compareReport(data) {
  return request({
    url: 'dataProduct/udpReport/contrastReport',
    method: 'post',
    data: data
  });
}

/**
 * 全屏预览保存数据
 * @param {Object} data - 包含全屏预览数据的数据对象
 * @param {string} data.reportId - 报告ID
 * @param {string} data.cycleValue - 周期值
 * @param {Array} data.pageList - 页面列表数据
 * @param {Array} data.elements - 页面元素数据
 * @returns {Promise} 返回请求Promise，包含全屏预览保存结果
 */
export function saveFullScreen(data) {
  return request({
    url: '/dataProduct/udpReport/savePreviewReport',
    method: 'post',
    data: data
  });
}

/**
 * 获取永洪报表的截图
 * @param {string} serviceId - 永洪报表的服务ID
 * @param {string} langConfigId - 多语言配置ID（可选，默认为空字符串）
 * @returns {Promise} 返回请求Promise，包含永洪报表截图URL
 */
export function getYongHongImg(serviceId,langConfigId='') {
  return request({
    url: `/dataProduct/dgService/getYonghongAddress?serviceId=${serviceId}&langConfigId=${langConfigId}`,
    method: 'get'
  });
}