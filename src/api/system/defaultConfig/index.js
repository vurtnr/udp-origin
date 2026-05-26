import request from '@/utils/request';


//----------获取门户配置数据------------------
//字典查询 （分类：activity_type  组件：portal_tmp_type）分类
export function typeByCdn(dictType) {
  return request({
    url: `/system/dict/data/typeByCdn?dictType=${dictType}`,
    method: 'get'
  });
}

//查询有效门户首页配置数据接口
export function getEftPortalData(swiperId = 1) {
  return request({
    url: `/dataProduct/portalManage/getEftPortalData/${swiperId}`,
    method: 'get'
  });
}

//按条件查询活动与报表关系数据接口
export function getBusRptRefDataByCdn(params) {
  return request({
    url: `/dataProduct/portalManage/getBusRptRefDataByCdn`,
    method: 'get',
    params
  });
}

//门户首页基础配置暂存 接口
export function saveProtalData(data = {}) {
  return request({
    url: `dataProduct/portalManage/saveProtalData`,
    method: 'post',
    data
  });
}

//门户首页基础配置发布接口
export function publishProtalData(data = {}) {
  return request({
    url: `dataProduct/portalManage/releasePortalData`,
    method: 'post',
    data
  });
}

//保存活动附件关系
export function saveActFileData(data = {}) {
  return request({
    url: `dataProduct/homeActFile/saveActFileData`,
    method: 'post',
    data
  });
}

//删除活动附件关系
export function deleteActFileData(fileId) {
  return request({
    url: `dataProduct/homeActFile/${fileId}`,
    method: 'DELETE'
  });
}

export async function getDefaultConfig() {
  let json =
    '[{"x":0,"y":0,"w":12,"h":9,"i":1735095054081,"element":{"dictCode":"1866383740441935873","dictSort":2,"dictLabel":"banner图","dictValue":"banner","dictType":"portal_tmp_type","cssClass":"","listClass":"default","isDefault":"N","status":"0","remark":"","createTime":"2024-12-10 15:25:34","active":false,"icon":"icon-u8491"},"module":{"data":{"carouselType":"","timeInterval":"3","attachFiles":[{"id":"1856976244541698048","carouselId":"1856976244512337920","ossId":"1839956239965945856","fileName":"u6.png","fileUrl":"https://phegda-test.trinasolar.com/minio/udp/202409/57a1b9091629455b85e826beea3e5b70.png","redirectPath":"https://www.baidu.com","title":"","remark":"","ord":"1"},{"id":"1856976244541698049","carouselId":"1856976244512337920","ossId":"1839956271565832192","fileName":"u1.png","fileUrl":"https://phegda-test.trinasolar.com/minio/udp/202409/300f6f96e38f4638b07c32ab043f92fa.png","redirectPath":"","title":"","remark":"","ord":"2"}]}},"moved":false},{"x":1,"y":9,"w":12,"h":20,"i":1735095055783,"element":{"dictCode":"1866383909266866177","dictSort":3,"dictLabel":"报表制作","dictValue":"statement","dictType":"portal_tmp_type","cssClass":"","listClass":"default","isDefault":"N","status":"0","remark":"","createTime":"2024-12-10 15:26:14","active":false,"icon":"icon-baobiaozhizuo"},"module":{"data":[]},"moved":false},{"x":2,"y":29,"w":12,"h":20,"i":1735095057508,"element":{"dictCode":46186902,"dictSort":4,"dictLabel":"数据运营","dictValue":"dataBus","dictType":"portal_tmp_type","cssClass":"","listClass":"","isDefault":"N","status":"0","remark":"","createTime":"2024-09-10 14:00:13","active":false,"icon":"icon-shujuyunying"},"module":{"data":{"tagsInfo":[{"id":1735095060306,"carouselId":null,"signName":"未命名Tab","init":"","actRptList":[{"busActiveId":"1854478331186614272","busActiveName":"测试专题1","busActiveSubName":"测试专题1测试专题1","busActiveDesc":"测试专题1测试专题1测试专题1测试专题1","dataRptId":"1840200716510806018","dataRptName":"人才档案","actImgUrl":"https://phegda-test.trinasolar.com/minio/udp/202411/7a123929e7334d6aa8d55fb2561e5475.jpg","termUserName":"itoutsource.cz1030"},{"busActiveId":"1854482009213734912","busActiveName":"测试专题2","busActiveSubName":"测试专题2测试专题2","busActiveDesc":"测试专题2测试专题2测试专题2","dataRptId":"1839846747108769794","dataRptName":"组件入库明细","actImgUrl":"https://phegda-test.trinasolar.com/minio/udp/202411/b434791581e94bba831c43d52f46f6d4.jpg","termUserName":"产销存看板_MMBUQ"},{"busActiveId":"1855900711004508160","busActiveName":"坚决纠正幼儿园“小学化”","busActiveSubName":"坚决纠正幼儿园“小学化”","busActiveDesc":"坚决纠正幼儿园“小学化”坚决纠正幼儿园“小学化”坚决纠正幼儿园“小学化”坚决纠正幼儿园“小学化”坚决纠正幼儿园“小学化”坚决纠正幼儿园“小学化”坚决纠正幼儿园“小学化”坚决纠正幼儿园“小学化”坚决纠正幼儿园“小学化”坚决纠正幼儿园“小学化”坚决纠正幼儿园“小学化”","dataRptId":"1840200716510806018","dataRptName":"人才档案","actImgUrl":"https://phegda-test.trinasolar.com/minio/udp/202411/c1e0b7c5e5804a629c8942f93cf04cf4.jpeg","termUserName":"itoutsource.cz1030"},{"busActiveId":"1857040192654778368","busActiveName":"范德萨范德萨日日日日","busActiveSubName":"","busActiveDesc":"","dataRptId":"1839846747020689410","dataRptName":"08_组件毛利分析","actImgUrl":"https://phegda-test.trinasolar.com/minio/udp/202411/c94aa12f04384649aaa4bc07c7fbd3e2.png","termUserName":"国内物流单车运费对比分析"},{"busActiveId":"1857228643865960448","busActiveName":"时间快到家了深刻的","busActiveSubName":"是点击付款历史点击","busActiveDesc":"","dataRptId":"1838394978236887042","dataRptName":"06_集团BP刷新-平台CAPEX","actImgUrl":"https://phegda-test.trinasolar.com/minio/udp/202411/55f7d35ac1784c87bf8470b203fbe370.jpeg","termUserName":"全球物流与仓储总览"}]}],"activeName":1735095060306,"activeItem":0,"dictValue":"dataBus"}},"moved":false},{"x":3,"y":49,"w":12,"h":9,"i":1735095066635,"element":{"dictCode":"1866384048240934913","dictSort":8,"dictLabel":"指标卡片","dictValue":"card","dictType":"portal_tmp_type","cssClass":"","listClass":"default","isDefault":"N","status":"0","remark":"","createTime":"2024-12-10 15:26:47","active":false,"icon":"icon-zhibiaokapian"},"module":{"data":[{"id":"07f6b025-8e27-418e-b76d-e175c07f8b6d","indexName":"干部人数","indexDesc":null,"indexCaliber":null,"indexType":null,"indexStatus":null,"indexOwner":null,"indexOwnerName":null,"indexOwnerDeptId":null,"indexOwnerDeptName":null,"indexOwnerTx":null,"anyDog":null,"orgLabel":null,"orgLabelName":null,"orgLabelId":null,"orgLabelNameNoPath":null,"busiLabel":null,"busiLabelName":null,"busiLabelId":null,"busiLabelNameNoPath":null,"orgAndBusiLabelNameNoPath":null,"onlineTime":null,"updateTime":null,"planOffShelfTime":null,"authFlag":null,"onlineBtn":null,"createBy":null,"createByName":null,"indexCardName":"干部人数（人）","indexCardType":"1","dataItemList":[{"itemId":"1849702224555079025","thirdDataId":"3124e66a29109d346e7c6b7ff867d074","indexSubDesc":"E11以上的实体组织负责人","tableName":null,"tableCondition":null,"itemName":"干部人数","itemField":null}],"dataConditionList":[{"conditionId":"184970222455507445","conditionName":"周期类型","conditionFieldName":null,"conditionType":"0","conditionDictValue":null,"dictType":"cycle_type"}],"ifCollect":null,"x":0,"y":1,"w":3,"h":9,"i":1735095067760,"width":360,"height":150,"showType":"1","name":"干部人数（人）","theme":"blue","indexId":"1849285292039279047","cycleChooseType":"年度","cycle_type":"","business_platform":"","compareQueryValue":"","compareQueryLabel":"","indexSubDesc":"E11以上的实体组织负责人"}]}}]';
  return Promise.resolve(JSON.parse(json));
}
