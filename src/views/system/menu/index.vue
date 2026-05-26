<template>
  <!-- <TitleCard use-title="菜单管理" title-desc="平台菜单管理，可对菜单进行配置、启停"></TitleCard> -->
  <div class="index-page-data">
    <div class="top">
      <h1>{{ route.meta.title }}</h1>
      <p>系统菜单管理，可对菜单进行新增、配置、删除、启停、排序等操作</p>
    </div>
    <div class="user-table merge-panel">
      <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
        <div class="search-form">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item label="菜单名称" prop="menuName">
              <el-input v-model="queryParams.menuName" placeholder="请输入" style="width: 160px" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="菜单状态" prop="status">
              <el-select v-model="queryParams.status" placeholder="请选择" style="width: 160px" clearable>
                <!-- <el-option label="全部" value="" /> -->
                <el-option v-for="dict in sys_normal_disable" :key="dict.value" :label="dict.label" :value="dict.value" />
              </el-select>
            </el-form-item>
            <el-form-item class="form-btns">
              <el-button @click="resetQuery"> <svg-icon icon-class="restart-line" /> 重置 </el-button>
              <el-button @click="handleQuery" type="primary"> <svg-icon icon-class="search-line" /> 查询 </el-button>
            </el-form-item>
          </el-form>
        </div>
      </transition>

      <el-card shadow="never">
        <template #header>
          <el-row :gutter="10">
            <el-col :span="1.5">
              <el-button type="primary" @click="handleAdd()" v-hasPermi="['system:menu:add']">
                <svg-icon icon-class="add-fill" style="font-size: 16px;margin-right: 4px;" />新增
              </el-button>
            </el-col>
            <el-col :span="1.5">
              <el-button plain @click="handleToggleExpandAll">
                <svg-icon icon-class="expand-up-down-line" style="font-size: 16px;margin-right: 4px;" />展开/折叠
              </el-button>
            </el-col>
            <right-toolbar :search="false" @queryTable="getList"></right-toolbar>
          </el-row>
        </template>

        <el-table
          v-loading="loading"
          :data="menuList"
          row-key="menuId"
          :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
          ref="menuTableRef"
          :default-expand-all="isExpandAll"
          :height="440"
        >
          <el-table-column prop="menuName" label="菜单名称" min-width="150" show-overflow-tooltip />
          <el-table-column prop="icon" label="图标" align="center" width="100" v-if="false">
            <template #default="scope">
               <svg-icon :icon-class="scope.row.icon" />
            </template>
         </el-table-column>
          <el-table-column label="菜单类型" min-width="80">
            <template #default="scope">
              <span v-if="scope.row.menuType === 'M'">目录</span>
              <span v-else-if="scope.row.menuType === 'C'">菜单</span>
              <span v-else-if="scope.row.menuType === 'F'">按钮</span>
            </template>
          </el-table-column>
          <el-table-column prop="orderNum" label="排序号" min-width="80" />
          <el-table-column prop="component" label="菜单地址" min-width="160" show-overflow-tooltip />
          <el-table-column prop="status" label="菜单状态" min-width="100">
            <template #default="scope">
              <span style="padding-right:4px">{{ getMenuStatusLabel(scope.row.status) }}</span>
              <el-switch v-model="scope.row.status" size="small" active-value="0" inactive-value="1" @change="updateStatus(scope.row)" />
            </template>
          </el-table-column>
          <el-table-column fixed="right" label="操作" width="160">
            <template #default="scope">
              <el-button link type="primary" @click="handleUpdate(scope.row)" v-hasPermi="['system:menu:edit']">修改</el-button>
              <el-button link type="primary" @click="handleAdd(scope.row)" :disabled="scope.row.menuType == 'F'" v-hasPermi="['system:menu:add']"
                >新增</el-button
              >
              <el-button link type="danger" @click="handleDelete(scope.row)" v-hasPermi="['system:menu:remove']">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>

      <el-dialog :title="dialog.title" v-model="dialog.visible" destroy-on-close append-to-body width="600px" @close="cancel">
        <el-form ref="menuFormRef" :model="form" :rules="rules" label-width="100px" label-position="top">
          <el-row>
            <el-col :span="12">
              <el-form-item label="上级菜单">
                <el-tree-select
                  class="width-full"
                  v-model="form.parentId"
                  :data="menuOptions"
                  :props="{ value: 'menuId', label: 'menuName', disabled: 'disabled', children: 'children' }"
                  value-key="menuId"
                  placeholder="选择上级菜单"
                  check-strictly
                  filterable
                  @node-click="handleNodeClick"
                  :disabled="addFlag == 'f-m' || addFlag == 'f-c'"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="菜单类型" prop="menuType">
                <el-radio-group v-model="form.menuType" :disabled="editFlag !== ''">
                  <el-radio value="M" :disabled="addFlag == 'f-c' || addFlag == 'a-d'">目录</el-radio>
                  <el-radio value="C" :disabled="addFlag == 'f-c' || addFlag == 'a-d'">菜单</el-radio>
                  <el-radio value="F" :disabled="addFlag == 'f-m' || addFlag == 'a-m' || form.parentId == 0">按钮</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col :span="12" v-for="(item,index) in languageList" :key="index">
                <el-form-item :label="'菜单'+item.langTitle+'名称'" required>
                  <el-input v-model="form.menuName[item.langTypeTitle]" :placeholder="'请输入菜单'+item.langTitle+'名称'" style="width: 300px;"/>
                </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="显示排序" prop="orderNum">
                <el-input-number v-model="form.orderNum" controls-position="right" :min="0" />
              </el-form-item>
            </el-col>
            <el-col :span="12" v-if="form.menuType !== 'F'">
              <el-form-item>
                <template #label>
                  是否外链
                  <span>
                    <el-tooltip content="选择是外链则路由地址需要以`http(s)://`开头" placement="top">
                      <svg-icon icon-class="question" class-name="icon-question" />
                    </el-tooltip>
                  </span>
                </template>
                <el-radio-group v-model="form.isFrame">
                  <el-radio value="0">是</el-radio>
                  <el-radio value="1">否</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col :span="12" v-if="form.menuType !== 'F'">
              <el-form-item prop="path">
                <template #label>
                  路由地址
                  <span>
                    <el-tooltip content="访问的路由地址，如：`user`，如外网地址需内链访问则以`http(s)://`开头" placement="top">
                      <svg-icon icon-class="question" class-name="icon-question" />
                    </el-tooltip>
                  </span>
                </template>
                <el-input v-model="form.path" placeholder="请输入路由地址" />
              </el-form-item>
            </el-col>
            <el-col :span="12" v-if="form.menuType === 'C'">
              <el-form-item prop="component">
                <template #label>
                  <span>
                    菜单地址
                    <el-tooltip content="访问的组件路径，如：`system/user/index`，默认在`views`目录下" placement="top">
                      <svg-icon icon-class="question" class-name="icon-question" />
                    </el-tooltip>
                  </span>
                </template>
                <el-input v-model="form.component" placeholder="请输入菜单地址" />
              </el-form-item>
            </el-col>
            <el-col :span="12" v-if="form.menuType !== 'M'">
              <el-form-item>
                <el-input v-model="form.perms" placeholder="请输入权限标识" maxlength="100" />
                <template #label>
                  <span>
                    权限字符
                    <el-tooltip content="控制器中定义的权限字符，如：@PreAuthorize(`@ss.hasPermi('system:user:list')`)" placement="top">
                      <svg-icon icon-class="question" class-name="icon-question" />
                    </el-tooltip>
                  </span>
                </template>
              </el-form-item>
            </el-col>
            <el-col :span="12" v-if="form.menuType === 'C'">
              <el-form-item>
                <el-input v-model="form.query" placeholder="请输入路由参数" maxlength="255" />
                <template #label>
                  <span>
                    路由参数
                    <el-tooltip content='访问路由的默认传递参数，如：`{"id": 1, "name": "ry"}`' placement="top">
                      <svg-icon icon-class="question" class-name="icon-question" />
                    </el-tooltip>
                  </span>
                </template>
              </el-form-item>
            </el-col>
            <el-col :span="12" v-if="form.menuType !== 'F'">
              <el-form-item>
                <template #label>
                  <span>
                    是否显示
                    <el-tooltip content="选择隐藏则路由将不会出现在侧边栏，但仍然可以访问" placement="top">
                      <svg-icon icon-class="question" class-name="icon-question" />
                    </el-tooltip>
                  </span>
                </template>
                <el-radio-group v-model="form.visible">
                  <el-radio v-for="dict in sys_show_hide" :key="dict.value" :value="dict.value">{{ dict.label }} </el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col :span="12" v-if="form.menuType === 'C'">
              <el-form-item>
                <template #label>
                  <span>
                    是否缓存
                    <el-tooltip content="选择是则会被`keep-alive`缓存，需要匹配组件的`name`和地址保持一致" placement="top">
                      <svg-icon icon-class="question" class-name="icon-question" />
                    </el-tooltip>
                  </span>
                </template>
                <el-radio-group v-model="form.isCache">
                  <el-radio value="0">是</el-radio>
                  <el-radio value="1">否</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col :span="12" v-if="form.menuType !== 'F'">
              <el-form-item>
                <template #label>
                  <span>
                    菜单状态
                    <el-tooltip content="选择停用则路由将不会出现在侧边栏，也不能被访问" placement="top">
                      <svg-icon icon-class="question" class-name="icon-question" />
                    </el-tooltip>
                  </span>
                </template>
                <el-radio-group v-model="form.status">
                  <el-radio v-for="dict in sys_normal_disable" :key="dict.value" :value="dict.value">
                    {{ dict.label }}
                  </el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
        <template #footer>
          <div class="dialog-footer">
            <el-button @click="cancel">取 消</el-button>
            <el-button type="primary" @click="submitForm">确 定</el-button>
          </div>
        </template>
      </el-dialog>
    </div>
  </div>
</template>

<script setup name="Menu" lang="ts">
import { addMenu, delMenu, getMenu, listMenu, updateMenu,updateMenuStatus } from '@/api/system/menu';
import { MenuForm, MenuQuery, MenuVO } from '@/api/system/menu/types';
import { ComponentInternalInstance } from 'vue';
import { MenuTypeEnum } from '@/enums/MenuTypeEnum';
import { ElTable, ElForm } from 'element-plus';
import SvgIcon from "@/components/SvgIcon";
import IconSelect from "@/components/IconSelect";
import { getAllLangCon } from '@/api/login';
import bus from "@/utils/eventBus"
interface SysNormalDisableType {
  value: string
}
interface MenuOptionsType {
    menuId: number;
    menuName: string;
    menuType: string;
    children: MenuOptionsType[] | undefined;
}

const { proxy } = getCurrentInstance() as ComponentInternalInstance
const { sys_show_hide, sys_normal_disable } = toRefs<any>(proxy?.useDict("sys_show_hide", "sys_normal_disable"));
const route = useRoute();
const menuList = ref<MenuVO[]>([])
const loading = ref(true)
const menuOptions = ref<MenuOptionsType[]>([])
const isExpandAll = ref(false)
const showChooseIcon = ref(false);
const iconSelectRef = ref(null);
const languageList = ref<any[]>([]);
const languageLabel = ref('菜单中文名称');
const getLanguageList = async ()=>{
  const res = await getAllLangCon();
  languageList.value = res.data;
  languageList.value.forEach(lang=>{
    form.value.menuName[lang.langTypeTitle] = "";
  });
}
const languageChangeHandler = ()=>{
  languageLabel.value = "菜单"+languageList.value.filter(item=>item.langTypeTitle==form.value.language)[0].langTitle+"名称";
}
const dialog = reactive<DialogOption>({
    visible: false,
    title: ''
});

const queryFormRef = ref(ElForm);
const menuFormRef = ref(ElForm);
const initFormData = {
    path: '',
    menuId: undefined,
    parentId: 0,
    menuName: {},
    icon: '',
    menuType: MenuTypeEnum.M,
    orderNum: 1,
    isFrame: "1",
    isCache: "0",
    visible: "0",
    status: "0",
    language:"zh-cn"
}

// 拼接菜单路径，只支持三级
// const splitPath = (row:MenuVO, path = '')=>{
//   // 目录
//   if (row.menuType === 'M') {
//     path = '/' + row.path
//   }
//   // 菜单
//   if (row.menuType === 'C') {
//     menuList.value.forEach(item=>{
//       if (item.menuId === row.parentId) {
//         path = '/' +  item.path + '/' + row.path
//       }
//     })
//   }
//   // 按钮
//   if (row.menuType === 'F') {
//     path = '-'
//   }
//   return path
// }

const data = reactive<PageData<MenuForm, MenuQuery>>({
    form: {
      ...initFormData,
      localSystem: ''
    },
    queryParams: {
        menuName: undefined,
        status: undefined
    },
    rules: {
        language: [{ required: true, message: "菜单名称语言类型不能为空", trigger: "blur" }],
        menuName: [{ required: true, message: "菜单名称不能为空", trigger: "blur" }],
        orderNum: [{ required: true, message: "菜单顺序不能为空", trigger: "blur" }],
        path: [{ required: true, message: "路由地址不能为空", trigger: "blur" }]
    },
})

const addFlag = ref('');
const editFlag = ref('');
const menuTableRef = ref(ElTable);

const { queryParams, form, rules } = toRefs<PageData<MenuForm, MenuQuery>>(data)

/** 展示下拉图标 */
function showSelectIcon() {
  iconSelectRef.value.reset();
  showChooseIcon.value = true;
}
/** 选择图标 */
function selected(name) {
  form.value.icon = name;
  showChooseIcon.value = false;
}
/** 图标外层点击隐藏下拉列表 */
function hideSelectIcon(event) {
  var elem = event.relatedTarget || event.srcElement || event.target || event.currentTarget;
  var className = elem.className;
  if (className !== "el-input__inner") {
    showChooseIcon.value = false;
  }
}

/** 查询菜单列表 */
const getList = async () => {
    loading.value = true
    let userLang = 'zh-cn';
    queryParams.value.language = userLang;
    const res = await listMenu(queryParams.value);
    res.data.map(item=>{
      try{
        item.menuName = JSON.parse(item.menuName)[userLang];
      }catch (e) {

      }
    })
    const data = proxy?.handleTree<MenuVO>(res.data, "menuId")
    if (data) {
        menuList.value = data
    }
    loading.value = false
}

/** 获取菜单状态的文本内容 */
const getMenuStatusLabel = (status: string) => {
  const current = sys_normal_disable.value.find((item: SysNormalDisableType) => item.value === status)
  return current.label
}

/** 变更菜单状态 */
const updateStatus = async(row: MenuVO) => {
  row.localSystem = 'onestop'
  await updateMenuStatus(row);
  proxy?.$modal.msgSuccess("操作成功");
  getList();
}

/** 查询菜单下拉树结构 */
const getTreeselect = async () => {
    menuOptions.value = []
    const response = await listMenu();
    let userLang = 'zh-cn';
    response.data.forEach(item=>{
      try{
        item.menuName = JSON.parse(item.menuName)[userLang];
      }catch (e) {

      }
    })
    const menu: MenuOptionsType = { menuId: 0, menuName: "主类目", menuType: 'M', children: [] }
    menu.children = proxy?.handleTree<MenuOptionsType>(response.data, "menuId")
    menuOptions.value.push(menu)
}

/** 点击菜单树节点获取节点类型 */
const handleNodeClick = (item: any) => {
  item && item.menuType == 'M' ? addFlag.value = 'a-m' : item.menuType == 'C' ? addFlag.value = 'a-d':'';
  if(item.menuType == 'C') {
    form.value.menuType = MenuTypeEnum.F;
  }
}

const loopMuduleTreeDisabled = (arr:any, type:string) => {
  arr?.forEach((item:any) => {
    if (item.menuType && item.menuType !== type) {
      item.disabled = true;
    }
    loopMuduleTreeDisabled(item.children, type);
  });
}

const loopMuduleTreeDisabled2 = (arr:any, type:string) => {
  arr?.forEach((item:any) => {
    if (item.menuType && item.menuType == type) {
      item.disabled = true;
      return;
    }
    loopMuduleTreeDisabled2(item.children, type);
  });
}

/** 取消按钮 */
const cancel = () => {
    reset()
    addFlag.value = '';
    editFlag.value = '';
    dialog.visible = false
}
/** 表单重置 */
const reset = () => {
    form.value = { ...initFormData, localSystem: 'onestop' };
    menuFormRef.value.resetFields();
    for(let i=0; i<languageList.value.length; i++){
      form.value.menuName[languageList.value[i].langTypeTitle]="";
    }
}

/** 搜索按钮操作 */
const handleQuery = () => {
    getList();
}
/** 重置按钮操作 */
const resetQuery = () => {
    queryFormRef.value.resetFields();
    handleQuery();
}
/** 新增按钮操作 */
const handleAdd = async(row?: MenuVO) => {
    await getTreeselect();
    if(!row) {
      loopMuduleTreeDisabled2(menuOptions.value,'F');
    }
    dialog.visible = true;
    dialog.title = "添加菜单";
    nextTick(() => {
        reset();
        row && row.menuType == 'M' ? addFlag.value = 'f-m' : row && row.menuType == 'C' ? addFlag.value = 'f-c' : addFlag.value = '' ;
        row && row.menuId ? form.value.parentId = row.menuId : form.value.parentId = 0;
        row && row.menuType == 'M' ? form.value.menuType = row.menuType : row && row.menuType == 'C' ?
        form.value.menuType = MenuTypeEnum.F : form.value.menuType = MenuTypeEnum.M;
    })

}
/** 展开/折叠操作 */
const handleToggleExpandAll = () => {
    isExpandAll.value = !isExpandAll.value;
    toggleExpandAll(menuList.value, isExpandAll.value)
}
/** 展开/折叠所有 */
const toggleExpandAll = (data: MenuVO[], status: boolean) => {
    data.forEach((item: MenuVO) => {
        menuTableRef.value.toggleRowExpansion(item, status)
        if (item.children && item.children.length > 0) toggleExpandAll(item.children, status)
    })
}

/** 修改按钮操作 */
const handleUpdate = async (row: MenuVO) => {
    await getTreeselect();
    const type = row.menuType == 'M' || row.menuType == 'C' ? 'M' : 'C';
    loopMuduleTreeDisabled(menuOptions.value,type);
    if(row.menuType == 'F') {
      loopMuduleTreeDisabled2(menuOptions.value,'F');
    }
    dialog.visible = true;
    dialog.title = "修改菜单";
    await nextTick(async () => {
        if (row.menuId) {
            const { data } = await getMenu(row.menuId);
            reset();
            form.value = data;
            form.value.language='zh-cn';
            form.value.menuName = JSON.parse(data.menuName);
            row && row.menuType == 'M' ? editFlag.value = 'f-m' : row && row.menuType == 'C' ? editFlag.value = 'f-c' : editFlag.value = 'f-f' ;
        }
    })
}
/** 提交按钮 */
const submitForm = () => {
    menuFormRef.value.validate(async (valid: boolean) => {
        if (valid) {
            for(let i=0; i<languageList.value.length; i++){
              if(form.value.menuName[languageList.value[i].langTypeTitle]?.trim()==""){
                proxy?.$modal.msgError("菜单"+languageList.value[i].langTitle+"名称不能为空");
                return;
              }
            }
            form.value.localSystem = 'onestop'
            if(!form.value.menuId&&!form.value.icon){//新增时给定默认图标form
              form.value.icon = 'form';
            }
            let saveModel = JSON.parse(JSON.stringify(form.value))
            saveModel.menuName = JSON.stringify(saveModel.menuName);
            form.value.menuId ? await updateMenu(saveModel) : await addMenu(saveModel);
            proxy?.$modal.msgSuccess("操作成功");
            dialog.visible = false;
            getList();
        }
    })
}
/** 删除按钮操作 */
const handleDelete = async (row: MenuVO) => {
  let descText = ''
  row.menuType === 'M' && (descText = '将同步删除该菜单目录及其下的所有菜单及按钮，删除后菜单在系统中不可见。')
  row.menuType === 'C' && (descText = '将同步删除该菜单及其下的按钮，删除后菜单在系统中不可见。')
  row.menuType === 'F' && (descText = '删除按钮后将不再控制该功能操作权限。')
  await proxy?.$modal.confirm(h('div', null, [
    h('p', null, `是否确认删除名称为“${row.menuName}“的数据项?`),
    h('p', { style: 'color: #999' }, descText),
  ]));
  await delMenu(row.menuId);
  getList();
  proxy?.$modal.msgSuccess("删除成功");
}

onMounted(() => {
    getList();
    getLanguageList();
    bus.off('languageChanged');
    bus.on('languageChanged', (lang) => {
      getList();
    })
});
</script>
<style lang="scss" scoped>
.width-full {
  width: 100%;
}
.icon-question {
  margin-left: 4px;
  font-size: 14px;
  color: #999;
}
</style>
