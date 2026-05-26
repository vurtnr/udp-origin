<template>
  <div class="search right-con-group" v-show="showSearch">
    <el-form :model="queryParams" ref="queryFormRef" :inline="true">
      <el-form-item label="关键字" prop="keyword">
        <el-input v-model="queryParams.keyword" placeholder="请输入ID、中文、英文" clearable style="width: 180px;" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="分类" prop="classify">
        <el-select v-model="queryParams.classify" placeholder="请选择分类" clearable style="width: 160px">
          <el-option v-for="dict in language_resource_classify" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="类型" prop="type">
        <el-select v-model="queryParams.type" placeholder="请选择类型" clearable style="width: 160px">
          <el-option v-for="dict in language_resource_type" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="关联页面" prop="refPage">
        <el-select v-model="queryParams.refPage" placeholder="请选择操关联页面" clearable style="width: 160px">
          <el-option v-for="dict in language_resource_ref_page" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
    </el-form>
    <div class="search-btns">
      <el-button @click="resetQuery"> <svg-icon icon-class="restart-line" /> 重置 </el-button>
      <el-button @click="handleQuery" type="primary"> <svg-icon icon-class="search-line" /> 查询 </el-button>
    </div>
  </div>
  <el-card shadow="never">
    <el-table ref="operLogTableRef" v-loading="loading" :data="operlogList" :default-sort="defaultSort" @sort-change="handleSortChange">
      <el-table-column label="资源项ID" prop="resourceId" min-width="120" show-overflow-tooltip />
      <el-table-column label="资源项" prop="resourceName" min-width="100"  :show-overflow-tooltip="true" />
      <el-table-column
        v-for="(col,key) in langCols"
        :prop="col.prop" :label="col.langValue" min-width="100" :show-overflow-tooltip="true">
        <template #default="scope">
          {{scope.row.languageList[key].langValue}}
        </template>
      </el-table-column>
      <el-table-column label="分类" prop="resourceClassifyLabel" min-width="100" />
      <el-table-column label="类型" prop="resourceTypeLabel" />
      <el-table-column label="关联页面" prop="resourceRefPageLabel" min-width="100" />
      <el-table-column label="更新时间" prop="updateTime" min-width="100" />
      <el-table-column label="操作" fixed="right" width="80" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button link type="primary" @click="handleView(scope.row)">编辑</el-button>
        </template>
      </el-table-column>
    </el-table>
    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </el-card>
  <el-dialog title="编辑" class="edit-dialog" v-model="dialog.visible" width="780px" append-to-body>
    <el-form :model="form" class="detail-form">
      <el-form-item label="资源项ID：">{{ form.resourceId }}</el-form-item>
      <el-form-item label="资源项：">{{ form.resourceName }}</el-form-item>
      <el-form-item label="分类：">{{ form.resourceClassifyLabel }}</el-form-item>
      <el-form-item label="类型：">{{ form.resourceTypeLabel }}</el-form-item>
      <el-form-item label="中文：" class="more-width" required=true>
        <el-input v-model="form.languageList['0'].langValue" placeholder="请输入中文" clearable style="width: 50%;" @keyup.enter="handleQuery"/>
      </el-form-item>
      <el-form-item label="英文：" class="full-width">
        <el-input v-model="form.languageList['1'].langValue" placeholder="请输入英文" clearable style="width: 50%;" @keyup.enter="handleQuery"/>
      </el-form-item>
<!--        <el-form-item>-->
<!--          <el-table ref="operLogTableRef" v-loading="loading" :data="operlogList" :default-sort="defaultSort" @sort-change="handleSortChange">-->
<!--            <el-table-column label="枚举值ID" prop="resourceId" min-width="120" show-overflow-tooltip />-->
<!--            <el-table-column label="枚举值" prop="resourceName" min-width="100" />-->
<!--            <el-table-column label="中文" prop="resourceRefPage" min-width="100">-->
<!--              <el-input v-model="queryParams.keyword" placeholder="新增" clearable style="width: 120px;" @keyup.enter="handleQuery" />-->
<!--            </el-table-column>-->
<!--            <el-table-column label="英文" prop="updateTime" min-width="100">-->
<!--              <el-input v-model="queryParams.keyword" placeholder="add" clearable style="width: 120px;" @keyup.enter="handleQuery" />-->
<!--            </el-table-column>-->
<!--          </el-table>-->
<!--        </el-form-item>-->
<!--        <el-form-item>-->
<!--          <el-table ref="operLogTableRef" v-loading="loading" :data="operlogList" :default-sort="defaultSort" @sort-change="handleSortChange">-->
<!--            <el-table-column label="属性ID" prop="resourceId" min-width="120" show-overflow-tooltip />-->
<!--            <el-table-column label="属性说明" prop="resourceName" min-width="100" />-->
<!--            <el-table-column label="中文" prop="resourceRefPage" min-width="100">-->
<!--              <el-input v-model="queryParams.keyword" placeholder="新增" clearable style="width: 120px;" @keyup.enter="handleQuery" />-->
<!--            </el-table-column>-->
<!--            <el-table-column label="英文" prop="updateTime" min-width="100">-->
<!--              <el-input v-model="queryParams.keyword" placeholder="add" clearable style="width: 120px;" @keyup.enter="handleQuery" />-->
<!--            </el-table-column>-->
<!--          </el-table>-->
<!--        </el-form-item>-->
      <el-form-item label="关联页面：" class="resource-ref_page" >
        {{ form.resourceRefPageLabel }}
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="dialog.visible = false">取 消</el-button>
        <el-button @click="confirmEdit(form)" type="primary" >确定</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script setup lang="ts">
import { list, saveListInfo } from '@/api/lang';
import { ComponentInternalInstance } from 'vue';
import { langForm, langQuery, langVO } from '@/api/lang/types';
import { DateModelType, ElForm, ElTable } from 'element-plus';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const operlogList = ref<langVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const total = ref(0);
const dateRange = ref<[DateModelType, DateModelType]>(['', '']);
const defaultSort = ref<any>({ prop: "operTime", order: null });
const activeName = ref('1');

const operLogTableRef = ref(ElTable);
const queryFormRef = ref(ElForm);

const dialog = reactive<DialogOption>({
    visible: false,
    title: ''
});

const data = reactive<PageData<langForm, langQuery>>({
  form: {
    resourceId: '',
    resourceName:'',
    resourceClassifyLabel:'',
    resourceTypeLabel:'',
    resourceRefPageLabel:'',
    updateTime:'',
    languageList:[]
  },
  queryParams: {
    pageNum: 1,
    pageSize: 20,
    keyword: '',
    classify:'',
    type: '',
    refPage:''
  },
  rules: {}
});

//语言类型
const  langCols=ref([
  {prop: 'languageList', langValue: '中文'},
  {prop: 'languageList', langValue: '英文'},
])

const { queryParams, form } = toRefs(data);

const handleClick = async(tab:string) => {
  activeName.value = tab;
}

//多语言资源分类
const { language_resource_classify } = toRefs<any>(proxy?.useDictZh("language_resource_classify"));
//多语言资源类型
const { language_resource_type } = toRefs<any>(proxy?.useDictZh("language_resource_type"));
//多语言资源关联页面
const { language_resource_ref_page } = toRefs<any>(proxy?.useDictZh("language_resource_ref_page"));


/** 查询登录日志 */
const getList = async () => {
  loading.value = true;
  const res = await list(queryParams.value);
  console.log(JSON.stringify(res))
  operlogList.value = res.rows.map(item => {
      let resourceClassifyLabelObj = JSON.parse(item.resourceClassifyLabel);
      item.resourceClassifyLabel = resourceClassifyLabelObj['zh-cn'];
      
      let resourceTypeLabelObj = JSON.parse(item.resourceTypeLabel);
      item.resourceTypeLabel = resourceTypeLabelObj['zh-cn'];

      let resourceRefPageLabelObj = JSON.parse(item.resourceRefPageLabel);
      item.resourceRefPageLabel = resourceRefPageLabelObj['zh-cn'];
      return item;
  });
  total.value = res.total;
  loading.value = false;
}
/** 操作日志类型字典翻译 */
// const typeFormat = (row: OperLogForm) => {
//     return proxy?.selectDictLabel(sys_oper_type.value, row.businessType);
// }
/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getList();
}
/** 重置按钮操作 */
const resetQuery = () => {
  dateRange.value = ['', ''];
  queryFormRef.value.resetFields();
  queryParams.value.pageNum = 1;
  operLogTableRef.value.sort(defaultSort.value.prop, defaultSort.value.order);
}

/** 排序触发事件 */
const handleSortChange = (column: any) => {
  let value = null
  if(column.order === 'ascending') {
    value = 0
  } else if(column.order === 'descending') {
    value = 1
  }
  //queryParams.value.timeOrder = value;
  getList();
}
/** 详细按钮操作 */
const handleView = async(row: langForm) => {
  console.log("row---",row)
  dialog.visible = true;
  form.value = row;
}

//确定修改
const confirmEdit=(form:any)=>{
 const data=form.languageList;
 //判断中英文字段是否有填写了，没填写，提示不能为空
  if (!data[0]?.langValue?.trim()) {
    proxy?.$modal.msgError("中文不能为空！");
    return;
  }

  // if (!data[1]?.langValue?.trim()) {
  //   proxy?.$modal.msgError("英文不能为空！");
  //   return;
  // }
  saveListInfo(data).then(res => {
    if(res.code == 200) {
      getList();
      proxy?.$modal.msgSuccess("修改成功！");
      dialog.visible = false;
    }
  }).catch(()=> {
    dialog.visible = false;
  })
}

onMounted(() => {
  getList();
})
</script>
<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';
.right-con-group{
  display: flex;
  align-items: center;
  justify-content: end;
  width: 100%;
  .search-btns{
    display: flex;
    margin-bottom:8px;
  }
  .top-right-btn{
    margin-left: 10px;
  }
}
.detail-form{
  :deep(.el-form-item){
    .el-form-item__label{
      width: 90px;
      justify-content: left;
   }
   &.resource-ref_page .el-form-item__content{
     display: block;
     flex-direction: column;
     p{
       margin-bottom: 0;
     }
   }

  }
  :deep(.el-form-item__content),:deep(.el-input__inner){
    color: #333!important;
  }
}
</style>
