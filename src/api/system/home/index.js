import request from '@/utils/request';
//权限
export function queryIndexAndReport(params){
  return request({
    url: `dataProduct/udpHomepageBaseInfo/queryIndexAndReport`,
    method: 'post',
    data:params,
    headers:{
      'Content-Type':'application/json;charset=utf-8'
    }
  });
}
export function getWorkbenchApi(params){
  return request({
    url: `dataProduct/udpHomepageBaseInfo/queryHomepageInfo`,
    method: 'get',
    params: params
  });
}
//推荐工作台
export function shareWorkApi(params){
  return request({
    url: `dataProduct/udpHomepageBaseInfo/recommendHomePage`,
    method: 'post',
    data: params
  });
}
// 查询系统首页列表
export function getSysHomePageList(params) {
  return request({
    url: `dataProduct/udpHomepageBaseInfo/getSysHomePageList`,
    method: 'get',
    params: params
  });
}
// 查询某个首页详情
export function getHomePageInfo(data) {
  return request({
    url: `dataProduct/udpHomepageBaseInfo/getMainHomePageInfo`,
    method: 'post',
    data
  });
}
// 查询dg某个首页详情
export function getDgHomePageInfo(data) {
  return request({
    url: `dataProduct/udpHomepageBaseInfo/getDgHomePageInfo`,
    method: 'post',
    data
  });
}
export function getEditHomePageInfo(data) {
  return request({
    url: `dataProduct/udpHomepageBaseInfo/getHomePageInfo`,
    method: 'post',
    data
  });
}

// 删除某个首页
export function delHomePage(data) {
  return request({
    url: `dataProduct/udpHomepageBaseInfo/delHomePage`,
    method: 'post',
    data
  });
}
export function changeIsDefault(data) {
  return request({
    url: `dataProduct/udpHomepageBaseInfo/saveDefaultHomePage`,
    method: 'post',
    params: data
  });
}
// 保存/修改某个首页信息
export function saveHomePage(data) {
  return request({
    url: `dataProduct/udpHomepageBaseInfo/saveHomePage`,
    method: 'post',
    data
  });
}
// 保存/修改某个首页信息
export function copyHomePage(data) {
  return request({
    url: `dataProduct/udpHomepageBaseInfo/copyHomePage`,
    method: 'post',
    data
  });
}
// 初始化定时发布
export function getInitOnLine(id) {
  return request({
    url: `/dataProduct/udpHomepageBaseInfo/getInitOnLine?homeId=${id}`,
    method: 'get'
  });
}

// 上架 or 下架首页
export function onlineOrOffHomePage(data) {
  return request({
    url: `dataProduct/udpHomepageBaseInfo/onlineOrOffHomePage`,
    method: 'post',
    data
  });
}

// 获取默认首页
export function getDefaultHomePage() {
  return request({
    url: `dataProduct/udpHomepageBaseInfo/getDefaultHomePage`,
    method: 'get'
  });
}
// 获取复制首页列表
export function getCopyHomePageList(params) {
  return request({
    url: `dataProduct/udpHomepageBaseInfo/getCopyHomePageList`,
    method: 'get',
    params: params
  });
}
export function getPersonHomePageList(params) {
  return request({
    url: `dataProduct/udpHomepageBaseInfo/getPersonHomePageList`,
    method: 'get',
    params: params
  });
}
// 保存配置默认首页关系（个人中心下的二级菜单）
export function saveDefaultHomePage(data) {
  return request({
    url: `dataProduct/udpHomepageBaseInfo/saveDefaultHomePage`,
    method: 'post',
    data
  });
}

// 查询复制首页信息
export function getCopyContent(id) {
  return request({
    url: `dataProduct/udpHomepageBaseInfo/getHomePageContentData?homeId=${id}`,
    method: 'get'
  });
}

// 保存可见范围
export function saveHomePageAuth(data) {
  return request({
    url: `dataProduct/udpHomepageBaseInfo/saveHomePageAuth`,
    method: 'post',
    data
  });
}

// 查询可见范围
export function getHomePageAuth(params) {
  return request({
    url: `dataProduct/udpHomepageBaseInfo/getHomePageAuth`,
    method: 'get',
    params: params
  });
}
export function overallSearch(data) {
  return request({
    url: '/dataProduct/overallSearch/listOverallSearchResult',
    method: 'post',
    data
  });
}

// 查询未设置名单
export function getUnallocatedList(params) {
  return request({
    url: `dataProduct/udpHomepageBaseInfo/unallocatedList`,
    method: 'get',
    params: params
  });
}

// 取消授权可见范围
export const authUserCancel = (data) => {
  return request({
    url: '/dataProduct/udpHomepageBaseInfo/cancelHomePageAuth',
    method: 'post',
    data: data
  });
};

// 查询我的常用
export function getCommonUseList(url, params) {
  return request({
    url,
    method: 'get',
    params
  });
}

// 查询我的待办
export function getMyTodoList() {
  return request({
    url: `dataProduct/udpHomepageBaseInfo/getMyTodoList`,
    method: 'get'
  });
}
// 查询我的待办 更新后的版本
export function listApproveTodo(params) {
  return request({
    url: `dataProduct/udpCombination/listApproveTodo`,
    method: 'get',
    params
  });
}
// 查询个人中心首页
export function getMyHomePage() {
  return request({
    url: `dataProduct/udpHomepageBaseInfo/getMyHomePageForNavigation`,
    method: 'get'
  });
}
export function getEchartsData(params) {
  return request({
    url: 'dataProduct/udpHomepageBaseInfo/getEchartsData',
    method: 'get',
    params
  });
}

// 切换语言环境
export const saveLange = (data) => {
  return request({
    url: 'system/sysLanguage/changeLang',
    method: 'post',
    data: data
  });
};

// 常用报表组件查询报表
export function getSysServList(params) {
  return request({
    url: 'dataProduct/udpHomepageBaseInfo/homePageServiceList',
    method: 'get',
    params
  });
}
export function addIndexToHomePage(params) {
  return request({
    url: 'dataProduct/udpHomepageBaseInfo/addIndexToHomePage',
    method: 'get',
    params
  });
}
// 置顶报表
export function serviceTopping(params) {
  return request({
    url: 'dataProduct/udpHomepageBaseInfo/homePageServiceTopping',
    method: 'get',
    params
  });
}
// 取消置顶
export function serviceCancelTopping(params) {
  return request({
    url: 'dataProduct/udpHomepageBaseInfo/homePageServiceCancelTopping',
    method: 'get',
    params
  });
}
// 初始化报告共享弹框左侧
export function initReportShareList(params) {
  return request({
    url: '/system/user/initReportShareList',
    method: 'get',
    params
  });
}
// 报告共享保存接口
export function saveReportShare(data) {
  return request({
    url: 'dataProduct/udpReport/saveReportShare',
    method: 'post',
    data: data
  });
}
// 报告共享取消接口
export function cancelReportShare(data) {
  return request({
    url: 'dataProduct/udpReport/cancelReportShare',
    method: 'post',
    data: data
  });
}
// 查询报告已共享用户分页接口
export function selectReportShareUserList(params) {
  return request({
    url: 'dataProduct/udpReport/selectReportShareUserList',
    method: 'get',
    params
  });
}
export function updateEditable(params) {
  return request({
    url: 'dataProduct/udpReport/updateEditable',
    method: 'get',
    params
  });
}
export function updateReportManager(params) {
  return request({
    url: 'dataProduct/udpReport/updateReportManager',
    method: 'get',
    params
  });
}
// 工作台资讯组件查询
export function getHomeActivityList(params) {
  return request({
    url: 'dataProduct/dgActivityInfo/homePageActivityList',
    method: 'get',
    params
  });
}
// 工作台资讯组件偏好设置初始化
export function getPreferenceList(params) {
  return request({
    url: 'dataProduct/dgActivityInfo/activityPreferenceList',
    method: 'get',
    params
  });
}
// 资讯组件保存偏好设置
export function saveActivityPreference(data) {
  return request({
    url: 'dataProduct/dgActivityInfo/saveActivityPreference',
    method: 'post',
    data: data
  });
}

// 初始化报表分享弹框左侧
export function initStateShareList(params) {
  return request({
    url: '/system/user/selectAllUserList',
    method: 'get',
    params
  });
}

// 主题
export function saveTheme(theme) {
  return request({
    url: `/system/user/changeTheme?themeId=${theme}`,
    method: 'get'
  });
}

export function getHomeCollectList() {
  return request({
    url: 'dataProduct/udpTopic/listHomePageTopic',
    method: 'get'
  });
}
// 工作台我的报表组件----左侧组合树 （多语言版本
export function getHomePageServList(params) {
  return request({
    url: 'dataProduct/udpHomepageBaseInfo/listHomePageComTree',
    method: 'get',
    params
  });
}
export function listHomePageComRefServiceApi(params) {
  return request({
    url: 'dataProduct/udpHomepageBaseInfo/listHomePageComRefService',
    method: 'get',
    params
  });
}
// 工作台我的报表组件----删除关联报表
export function delHomePageComRel(data) {
  return request({
    url: `dataProduct/udpHomepageBaseInfo/delHomePageComRel`,
    method: 'post',
    data
  });
}
// 工作台我的报表组件----添加报表
export function saveHomePageComRel(data) {
  return request({
    url: 'dataProduct/udpHomepageBaseInfo/saveHomePageComRel',
    method: 'post',
    data: data
  });
}
// 工作台我的报表组件----选择报表弹框，左侧组合的数据（多语言版本）
export function getSubCom(params) {
  return request({
    url: 'dataProduct/udpHomepageBaseInfo/listSubComForHomePage',
    method: 'get',
    params
  });
}
// 工作台我的报表组件----选择报表弹框，右侧报表的数据（多语言版本）
export function getSubComService(params) {
  return request({
    url: 'dataProduct/udpHomepageBaseInfo/listSubComServiceForHomePage',
    method: 'get',
    params
  });
}
// 报表详情接口-已上架报表
export function getDgServiceOnlineDetailByIdLang(params) {
  return request({
    url: `dataProduct/dgService/getDgServiceOnlineDetailByIdLang`,
    method: 'get',
    params
  });
}
// 报告详情接口-已上架报告
export function getOnLineReportInfoByLangId(params) {
  return request({
    url: `dataProduct/udpReport/getOnLineReportInfoByLangId`,
    method: 'get',
    params
  });
}

export function saveComTreeSort(data) {
  return request({
    url: 'dataProduct/udpHomepageBaseInfo/homePageComTreeSort',
    method: 'post',
    data: data
  });
}

export function getApprovingBusiCount() {
  return request({
    url: 'dataProduct/udpCombination/getApprovingBusiCount',
    method: 'get'
  });
}
export function getHomePageListByHomeType(params) {
  return request({
    url: 'dataProduct/udpHomepageBaseInfo/getHomePageListByHomeType',
    method: 'get',
    params
  });
}
export function changeHomePageReadStatus(data) {
  return request({
    url: 'dataProduct/udpHomepageBaseInfo/changeHomePageReadStatus',
    method: 'post',
    data
  });
}
export function getNewHomePageMsg(data) {
  return request({
    url: 'dataProduct/udpHomepageBaseInfo/getNewHomePageMsg',
    method: 'get',
    data
  });
}

export function resetUserPwdByUserName(params) {
  return request({
    url: 'system/user/profile/resetUserPwdByUserName',
    method: 'put',
    params
  });
}


// 根据角色查询授权的工作台
export function queryRoleAuthHomePage(params) {
  return request({
    url: 'dataProduct/udpHomepageBaseInfo/queryRoleAuthHomePage',
    method: 'get',
    params
  });
}
