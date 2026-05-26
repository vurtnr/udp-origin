<template>
  <div class="com-collect">
    <!--操作按钮-->
    <div class="component-config">
      <el-dropdown placement="bottom-end" popper-class="dropdown-menu" :teleported="false">
        <img src="../../../../assets/images/tianhe/u1511.svg" width="16" height="16" />
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item @click.stop="handleDelete"><el-button link type="danger">删除组件</el-button></el-dropdown-item>
            <el-dropdown-item @click.stop="showFeedback"><el-button link type="primary">反馈</el-button></el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
    <!--展示内容-->
    <el-tabs v-model="activeName" class="common-tabs" v-loading="loading">
      <el-tab-pane v-for="(item, index) in tabList" :key="index" :label="item.title" :name="item.name">
        <template #label>
          <span class="custom-tabs-label">
            <span v-if="!editable">{{compTitle}}</span>
            <el-input v-model="compTitle" placeholder="请输入" @blur="changeInput" @keyup.enter="changeInput" v-if="editable"  />
            <i class="iconfont icon-mingchengbianji" @click="editable = !editable;"></i>
          </span>
        </template>
        <ul class="collect-list">
          <li v-for="(item, index) in collectList" :key="index">
            <div class="item-title">
              <span>
                <img src="@/assets/images/tianhe/u15625.svg" alt="" />
                <el-tooltip effect="dark" v-if="item.name?.length > 15" :content="item.name" placement="top">
                  <span>{{ item.name.substring(0,15) }}...</span>
                </el-tooltip>
                <span v-else>{{item.name}}</span>
              </span>
              <!-- <i class="iconfont icon-yidongduanyidong"></i> -->
            </div>
            <ul v-if="!!item.children">
              <li v-for="(item1, index1) in item.children" :key="index1">
                <div class="item-title item1">
                  <span>
                    <img src="@/assets/images/tianhe/u15628.svg" alt="" />
                    <el-tooltip effect="dark" v-if="item1.title?.length > 15" :content="item1.title" placement="top">
                      <span @click="handleTreeNodeClick(item1)">{{ item1.title.substring(0,15) }}...</span>
                    </el-tooltip>
                    <span @click="handleTreeNodeClick(item1)" v-else>{{item1.title}}</span>
                  </span>
                  <!-- <span @click="handleTreeNodeClick(item1)">全屏</span> -->
                </div>
              </li>
            </ul>
          </li>
        </ul>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import { getHomeCollectList } from "@/api/system/home";
import { onMounted, defineProps } from "vue";
import eventBus from '@/utils/eventBus';
import router from "@/router";
import useLanguage from "@/configs/language";
import { encrypt } from '@/utils/jsencrypt';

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
const emit = defineEmits(['delete','change']);
const { getLangLabel } = useLanguage();
const activeName = ref('collect');
const tabList = [
  {
    name: 'collect',
    title: computed(() => getLangLabel('DATA-COMMON-0093')),
  }
];
const compTitle = ref('');
const editable = ref(false);
const collectList = ref<any>([]);
const loading = ref(false);

const init = () => {
  loading.value = true;
  getHomeCollectList().then(res => {
    collectList.value = res.data;
  }).catch(err => {
    console.log(err);
  }).finally(() => {
    loading.value = false;
  });
}

const changeInput = (e:any) => {
  console.log(e.target.value,'input===============');
  editable.value = false;
  props.info.title = e.target.value;
  emit('change',props.info);
};

const handleTreeNodeClick = (data:any) => {
  const { reportId, cycleId, cycleValue, langConfigId, langType } = data;
  const params = encrypt(JSON.stringify({
    reportId: reportId,
    cycleId: cycleId,
    cycleValue: cycleValue,
    langConfigId: langConfigId,
    queryType: '1',
    langType: langType,
    form:'workspace'
  }));
  const href = router.resolve({
    path: `/viewReport/see`,
    query: { p: params }
  }).href;
  window.open(href, "_blank");
};

const handleDelete = () => {
  emit('delete',props.info.i);
}

const showFeedback = () => {
  eventBus.emit('showFeedbackDialog', {moduleId : '1'});
};

onMounted(() => {
  compTitle.value = props.info.title;
  init();
})
</script>

<style lang="scss" scoped>
* {
  margin: 0;
  padding: 0;
}
.com-collect {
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

  .el-tree {
    height: 100%;
    overflow: auto;
    margin-top: 0;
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
    margin-top: 12px;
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
.custom-tabs-label {
  .el-input {
    height: 25px;
    margin-right: 10px;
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
}

.component-config {
  position: absolute;
  right: 20px;
  top: 22px;
  z-index: 99999;
  //width: calc(100% - 180px);
  text-align: right;
  .el-dropdown {
    margin-top: 3px;
  }
}

.collect-list {
  height: 100%;
  overflow-x: auto;
  >li {
    .item-title {
      display: flex;
      align-items: center;
      justify-content: space-between;
      white-space: nowrap;
      font-size: 14px;
      color: #333;
      line-height: 32px;
      >span:first-of-type {
        >img {
          width: 16px;
          height: 16px;
          margin: -3px 6px 0 0;
        }
      }
      >.iconfont {
        cursor: pointer;
        font-size: 14px;
        color: #666;
      }
      &.item1 {
        padding-left: 24px;
        >span {
          cursor: pointer;
        }
      }
    }
  }
}
::-webkit-scrollbar-thumb {
  background-color: rgb(144 147 153 / 20%);
}
</style>
