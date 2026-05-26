<template>
  <div class="com-news" v-loading="loading">
    <!--操作按钮：在访问页面隐藏更多菜单-->
    <div class="component-config">
      <!-- <el-dropdown placement="bottom-end" popper-class="dropdown-menu" trigger="click" @visible-change="handleVisible" :teleported="true" v-if="!isRedirectReport">
        <img src="../../../../assets/images/tianhe/u1511.svg" width="16" height="16" />
        <template #dropdown> 
          <el-dropdown-menu>
            <el-dropdown-item @click.stop="">
              自动筛选 
              <el-switch :model-value="autoFilter" @change="handleAutoFilter"></el-switch></el-dropdown-item>
            <el-dropdown-item @click.stop="openFilterDialog"><el-button link type="primary">调整筛选器</el-button></el-dropdown-item>
            <el-dropdown-item @click.stop="init"><el-button link type="primary">重置组件</el-button></el-dropdown-item>
            <el-dropdown-item @click.stop="handleDelete"><el-button link type="danger">{{getLangLabel('WB-INDEX-NEWS-0001')}}</el-button></el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown> -->
    </div>
    <!--展示内容-->
    <el-form :inline="true" v-if="filterList.length > 0">
      <el-form-item v-for="item in filterList" :key="item.dimCode" :label="item.label">
        <el-select v-model="item.filterValue" placeholder="请选择" clearable multiple
      collapse-tags
      collapse-tags-tooltip>
          <el-option v-for="option in item.items" :key="option.dimCode" :label="option.dimItemLabel" :value="option.dimItemCode" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleFilter">筛选</el-button>
        <el-button @click="handleReset">重置</el-button>
      </el-form-item>
    </el-form>
    <span style="margin: 0 0 12px 0;" v-else>暂无可筛选维度</span>
    <!-- 调整筛选器 Dialog -->
    <el-dialog
      title="调整筛选器"
      v-model="showFilterDialog"
      width="400px"
      :close-on-click-modal="false"
      append-to-body
    >
      <div class="filter-dialog-content">
        <Draggable 
          v-model="filterListCopy" 
          :animation="200"
          ghost-class="ghost"
          item-key="dimCode"
          class="filter-list"
        >
          <template #item="{ element, index }">
            <div class="filter-row">
              <span class="drag-handle">:::</span>
              <span class="filter-label">{{ element.dimName }}</span>
              <span class="delete-btn" @click="removeFilterFromCopy(index)">删除</span>
            </div>
          </template>
        </Draggable>
        
        <div v-if="filterListCopy.length === 0" class="empty-row">
          <span>暂无筛选器</span>
        </div>
      </div>
      
      <template #footer>
        <el-button @click="showFilterDialog = false">取消</el-button>
        <el-button type="primary" @click="saveFilterChanges">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, defineProps, watch, computed } from "vue";
import Draggable from 'vuedraggable';
import useLanguage from "@/configs/language";
import { batchQueryFilterRel, startFilter } from '@/api/marketManage/marketManage';
import useHomeStore from '@/store/modules/home';

const homeStore = useHomeStore();
const { getLangLabel } = useLanguage();
const route = useRoute();
const isRedirectReport = route.name === 'redirectReport'|| route.name === 'workbenchesIndex';
const lang = localStorage.getItem('userLang') || 'zh-cn';
const props = defineProps({
  width: {
    type: Number,
    default: ''
  },
  info: {
    type: Object,
    default: () => {
      return {}
    }
  }
});

const emit = defineEmits(['delete']);
const router = useRouter();
const autoFilter = ref(true);
const filterList = ref<any>([]);
const filterListCopy = ref<any>([]);
const loading = ref(true);
const compWidth = ref('33.33%');
const showFilterDialog = ref(false);

const currentIndexIds = computed(() => {
  return homeStore.layout?.filter((item:any) => item.name === 'CardCombination').map((item:any) => item.langConfigId) || [];
});

watch(currentIndexIds, (newValue, oldValue) => {
  console.log(1111,newValue,oldValue)
  if(newValue?.join(',') !== oldValue?.join(',')) fetchFilterData()
  
}, { deep: true });

const fetchFilterData = () => {
  loading.value = true;
  filterList.value = [];
  if (currentIndexIds.value.length > 0) {
    batchQueryFilterRel({
      indexIds: currentIndexIds.value.join(',')
    }).then((res:any) => {
      if (res.code === 200) {
        filterList.value = res.data.map((item:any) => ({
          ...item,
          filterValue: [item.items[0]?.dimItemCode],
          label: lang === 'zh-cn' ? item.dimName : item.dimItemEnName || item.dimName,
          items: item.items.map((option:any) => ({
            ...option,
            dimItemLabel: lang === 'zh-cn' ? option.dimItemName : option.dimItemNameEn || option.dimItemName
          }))
        }))
      }
      loading.value = false;
    })
  } else {
    filterList.value = [];
    loading.value = false;
  }
}

const handleReset = () => {
  filterList.value.forEach((item:any) => {
    item.filterValue = [];
  })
  handleFilter()
}

const init = () => {
  fetchFilterData();
  autoFilter.value = true;
}

const changeCompWidth = () => {
  const width = Number(props.width);
  if (width >= 10 && width <= 12) {
    compWidth.value = 'calc(33.33% - 20px)';
  }
  if (width > 6 && width <= 10) {
    compWidth.value = 'calc(50% - 10px)';
  }
  if (width <= 6) {
    compWidth.value = '100%';
  }
}

const handleDelete = () => {
  emit('delete',props.info.i);
}

const openFilterDialog = () => {
  filterListCopy.value = JSON.parse(JSON.stringify(filterList.value));
  showFilterDialog.value = true;
}

const handleAutoFilter = () => {
  autoFilter.value = !autoFilter.value;
}

const removeFilterFromCopy = (index: number) => {
  filterListCopy.value.splice(index, 1);
}

const saveFilterChanges = () => {
  filterList.value = JSON.parse(JSON.stringify(filterListCopy.value));
  showFilterDialog.value = false;
}

const handleFilter = () => {
  startFilter({
    relVos: filterList.value.map((item:any) => ({
      dimCode: item.dimCode,
      dimItemCode: item.filterValue.join(',')
    })),
    indexIds: currentIndexIds.value.join(',')
  }).then((res:any) => {
    if (res.code === 200) {
      homeStore.setPcFormUrlList(res.data || []);
    }
  })
}

watch(() => props.width, (newVal) => {
  changeCompWidth();
})

onMounted(() => {
  changeCompWidth();
  init();
})

</script>

<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';
.com-news {
  // border: 1px solid var(--el-color-primary);
  border-radius: 8px;
  margin: auto;
  width: 98%;
  padding: 12px 12px 0 12px;
  position: sticky;
  top: 10px;
  z-index: 2;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  background: rgba(255, 255, 255, 0.7);
}

.el-switch {
  margin-left: 8px;
}

.el-select {
  --el-select-width: 220px;
}

.component-config {
  position: absolute;
  right: 20px;
  top: 22px;
  z-index: 99999;
  width: 100px;
  text-align: right;
  .el-dropdown {
    margin-top: 3px;
  }
}

.filter-dialog-content {
  max-height: 400px;
  overflow-y: auto;
}

.filter-list {
  min-height: 100px;
}

.filter-row {
  display: flex;
  align-items: center;
  padding: 10px 12px;
  margin-bottom: 8px;
  background: #fafafa;
  border-radius: 6px;
}

.drag-handle {
  margin-right: 12px;
  font-size: 14px;
  color: #999;
  cursor: grab;
  
  &:hover {
    color: #666;
  }
  
  &:active {
    cursor: grabbing;
  }
}

.filter-label {
  flex: 1;
  font-size: 14px;
  color: #333;
}

.delete-btn {
  font-size: 14px;
  color: #ff4d4f;
  cursor: pointer;
  
  &:hover {
    text-decoration: underline;
  }
}

.empty-row {
  padding: 40px 12px;
  text-align: center;
  color: #999;
  font-size: 14px;
}

.ghost {
  opacity: 0.5;
  background: #e8e8e8;
}
</style>
