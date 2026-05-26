<template>
  <div class="com-news">
    <!--操作按钮：在访问页面隐藏更多菜单-->
    <div class="component-config">
      <span class="more-info" @click="goToMore">{{getLangLabel('WB-INDEX-RP-0003')}}<i class="iconfont icon-arrow-right-up-box-line"></i></span>
      <el-dropdown placement="bottom-end" popper-class="dropdown-menu" trigger="click" @visible-change="handleVisible" :teleported="true" v-if="!isRedirectReport">
        <img src="../../../../assets/images/tianhe/u1511.svg" width="16" height="16" />
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item @click.stop="handleDelete"><el-button link type="danger">{{getLangLabel('WB-INDEX-NEWS-0001')}}</el-button></el-dropdown-item>
            <el-dropdown-item @click.stop="exitFullscreen();getPrefferList();prefferVisible = true;"><el-button link type="primary">{{getLangLabel('WB-INDEX-NEWS-0002')}}</el-button></el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
    <!--展示内容-->
    <el-tabs v-model="activeName" class="common-tabs" v-loading="loading">
      <el-tab-pane v-for="(item, index) in tabList" :key="index" :label="item.title.value" :name="item.name">
        <div class="card-list">
          <div class="card-list-item" :style="{'width': compWidth}" v-for="(dataSource, index) in cardList">
          <div class="card-list_img-pos">
            <img :src="dataSource.fileUrlPc" alt=""
              @click="goToDetail(Number(dataSource.activityType), dataSource.id)" />
          </div>
          <div class="card-list_cont-pos">
            <p class="card-list_cot-title ellipsis" @click="goToDetail(Number(dataSource.activityType), dataSource.id)">
              {{ dataSource.activityTitle }}
            </p>
            <p class="card-list_cot-subtit ellipsis">{{ dataSource.onShelfTime.substring(0,10) }}</p>
          </div>
        </div></div>
      </el-tab-pane>
    </el-tabs>
    <!--偏好设置弹窗-->
    <el-dialog :title="getLangLabel('WB-INDEX-NEWS-0002')" v-model="prefferVisible" width="600px" top="5vh" :append-to-body="true"
      @close="prefferVisible = false;">
      <el-checkbox
        v-model="checkAll"
        :indeterminate="isIndeterminate"
        @change="handleCheckAllChange"
      >
        {{ getLangLabel('WB-INDEX-NEWS-0003') }}
      </el-checkbox>
      <el-checkbox-group
        v-model="checkedList"
        @change="handleCheckedChange"
      >
        <el-checkbox v-for="item in prefferList" :key="item.id" :label="item.columnName" :value="item.id">
          {{ item.columnName }}
        </el-checkbox>
      </el-checkbox-group>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="prefferVisible = false;">{{ getLangLabel('WB-INDEX-RP-0017') }}</el-button>
          <el-button @click="dialogSubmit" type="primary">{{ getLangLabel('WB-INDEX-NEWS-0004') }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { useGenerateDetailUrl } from '@/hooks/useContent'
import { getHomeActivityList, getPreferenceList, saveActivityPreference } from "@/api/system/home";
import { getColumnList } from '@/api/column/index';
import { onMounted, defineProps } from "vue";
import useLanguage from "@/configs/language";
const { getLangLabel } = useLanguage();
const route = useRoute();
const isRedirectReport = route.name === 'redirectReport'|| route.name === 'workbenchesIndex'; //报表详情页路由（只读模式）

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
const activeName = ref('news')
const tabList = [
  {
    name: 'news',
    title: computedAsync(() => getLangLabel('WB-INDEX-NEWS-0005')),
  }
];
const cardList = ref<any>([]);
const loading = ref(false);
const compWidth = ref('33.33%');
const prefferVisible = ref(false);
const checkAll = ref(true);
const isIndeterminate = ref(true);
const checkedList = ref<any>([]);
const prefferList = ref<any>([]);
const init = () => {
  loading.value = true;
  getHomeActivityList({ pageNum: 1, pageSize: 20 }).then(res => {
    cardList.value = res.rows;
  }).catch(err => {
    console.log(err);
  }).finally(() => {
    loading.value = false;
  });
}

const changeCompWidth = () => {
  const width = Number(props.width);
  console.log(width,'width======');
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

const getPrefferList = async() => {
  await getColumnList().then(res => {
    prefferList.value = res.data;
  }).catch(err => {
    console.log(err);
  });
  await getPreferenceList().then(res => {
    checkedList.value = res.data.length > 0 ? res.data.map((item: any) => {return item.columnId}) : prefferList.value.map((item: any) => {return item.id});
    const checkedCount = checkedList.value.length;
    console.log('checkedCount====',checkedCount,prefferList.value);
    checkAll.value = checkedCount >= prefferList.value.length;
    isIndeterminate.value = checkedCount > 0 && checkedCount < prefferList.length;
  });
}
const handleCheckAllChange = (val: any) => {
  checkedList.value = val ? prefferList.value.map((item: any) => {return item.id}) : []
  isIndeterminate.value = false
}
const handleCheckedChange = (value: any) => {
  const checkedCount = value.length
  checkAll.value = checkedCount === prefferList.length
  isIndeterminate.value = checkedCount > 0 && checkedCount < prefferList.length
}
const dialogSubmit = async() => {
  console.log('点击配置提交',checkedList.value);
  await saveActivityPreference({
    activityTypes: checkedList.value,
  }).then(res => {
    console.log(res);
    prefferVisible.value = false;
    init();
  }).catch(err => {
    console.log(err);
  });
};

const handleVisible = (visible:any) => {
  if (visible) {
    exitFullscreen();
  }
};

const exitFullscreen = () => {
  let full = document.fullscreenElement;
  if (full) {
    document.exitFullscreen();
  }
}

watch(() => props.width, (newVal) => {
  changeCompWidth();
})

onMounted(() => {
  changeCompWidth();
  init();
})

//查看更多
const goToMore = () => {
  const href = router.resolve({
    name: 'contentCenter',
    query: {},
  }).href;
  window.open(href, "_blank");
};

// 跳转到详情页
const goToDetail = (type: any, id: any) => {
  const url = useGenerateDetailUrl(type, id, '0');
  const href = router.resolve({
    path: url,
    query: {},
  }).href;
  window.open(href, "_blank");
}
</script>

<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';
.com-news {
  position: relative;
  z-index: 1000;
  height: 100%;
  overflow: hidden;
  padding: 20px;
  background: #fff;
  //background: linear-gradient(0deg, #ffffff 0%, #ffffff 89%, #f3f8ff 100%, #f3f8ff 100%);
  box-sizing: border-box;
  //border: 1px solid #e6e6e6;
  border-radius: 12px;
  //box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.08);

  :focus-visible {
    outline: none !important;
  }

  .opr-btns-cont {
    position: absolute;
    z-index: 1000;
    right: 0;
    top: 0;
  }

  .more-info {
    margin-right: 12px;
    cursor: pointer;
    color: var(--el-color-primary);
    >.iconfont {
      margin-left: 2px;
      vertical-align: middle;
    }
  }
}

.el-tabs {
  :deep(.el-tabs__header) {
    margin-bottom: 0;
    margin-left: 0;
    //border: 2px solid #fff;
    box-shadow: none;
  }

  :deep(.el-tabs__content) {
    margin-top: 20px;
    background: #fff;
    //border-radius: 6px;
  }

  :deep(.el-tab-pane) {
    height: 100%;
  }

  :deep(.el-tabs__nav-wrap:after) {
    height: 1px;
  }

  :deep(.el-tabs__item) {
    height: 32px;
    font-family: PingFangSC-Medium, "PingFang SC Medium", "PingFang SC";
    font-weight: 500;
    font-size: 16px;

    &:nth-child(2) {
      padding-left: 0 !important;
    }

    &:last-child {
      padding-right: 20px !important;
    }
  }

  :deep(.el-tabs__item.is-active, .el-tabs__item:hover) {
    background-color: transparent;
    //border-color: unset;
    color: #333;
    //background: url(../../../../assets/images/tianhe/u266_selected.png) no-repeat;
    //background-size: 100% 100%;
  }

  :deep(.el-tabs__active-bar) {
    height: 0;
  }
}

.common-tabs {
  height: 100%;
  >:deep(.el-tabs__header) {
    margin-top: 0;
    .el-tabs__item {
      height: 25px;
      padding: 0 !important;
      margin-right: 10px;
      font-size: 18px;
      font-family: Arial, Arial-Bold;
      font-weight: Bold;
      color: #333333;
      line-height: 21px;
      letter-spacing: 2.61px;
      cursor: default;
      border: unset !important;
      background: unset !important;
    }
    .el-tabs__nav-wrap:after {
      height: 0;
    }
  }
  .card-list {
    height: 100%;
    overflow-y: auto;
    overflow-x: hidden;
    display: flex;
    flex-wrap: wrap;
    gap: 20px;
    .card-list-item {
      // min-width: 360px;
      // display: flex;
      // align-items: center;
      height: 84px;
      display: inline-block;
      padding: 0;

      .card-list_img-pos {
        width: 149px;
        height: 84px;
        display: inline-block;
        background-color: #EDF2F5;
        border-radius: 4px;
        cursor: pointer;
        >img {
          width: 100%;
          height: 100%;

          object-fit: scale-down;
        }
      }

      .card-list_cont-pos {
        width: calc(100% - 165px);
        height: 50px;
        display: inline-block;
        vertical-align: middle;
        padding-right: 10px;
        margin-left: 12px;
        line-height: 24px;
        .card-list_cot-title {
          margin-bottom: 10px;
          font-size: 14px;
          font-family: Arial, Arial-Bold;
          font-weight: Bold;
          color: #6c757d;
          cursor: pointer;
        }

        .card-list_cot-subtit {
          line-height: 16px;
          font-size: 14px;
          font-family: Arial, Arial-Regular;
          font-weight: Regular;
          color: #676f7e;
        }
      }
    }
  }

  .ellipsis {
    white-space: nowrap; /* 防止文本换行 */
    overflow: hidden; /* 隐藏溢出的内容 */
    text-overflow: ellipsis; /* 显示省略号 */
  }
}

.component-config {
  position: absolute;
  right: 20px;
  top: 22px;
  z-index: 99999;
  width: calc(100% - 115px);
  text-align: right;
  .el-dropdown {
    margin-top: 3px;
  }
}

.el-checkbox-group {
  padding: 0 16px 0 22px;
}
</style>
