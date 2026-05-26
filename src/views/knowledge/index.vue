<template>
  <div class="knowledge-main">
    <h3>首页知识专区配置</h3>
    <div class="item-right">
      <el-button v-loading="btnLoading" plain type="primary" @click="onMore">配置查看更多链接</el-button>
    </div>
    <el-tabs v-loading="loading" v-model="activeTab" fullscreen @tab-change="onChangeTab">
      <el-tab-pane label="知识运营" name="3">
        <draggable :list="knowList" itemKey="zoneId" animation="300" filter=".unmover" handle=".mover" :sort="true">
          <template #item="{ element, index }">
            <knowledge-card
              :cardData="{ ...element, knowledgeType: '3' }"
              :maxLen="maxLen"
              :num="index + 1"
              :bgColor="BgCorlorEnum.TYPE_3"
              :knowledgeType="KnowledgeEnum.TYPE_3"
              @onFresh="fetchKnowList"
            />
          </template>
        </draggable>
      </el-tab-pane>
      <el-tab-pane label="流程制度" name="1">
        <draggable :list="knowList" itemKey="zoneId" animation="300" filter=".unmover" handle=".mover" :sort="true" @end="onEnd">
          <template #item="{ element, index }">
            <knowledge-card
              :cardData="{ ...element, knowledgeType: '1' }"
              :maxLen="maxLen"
              :num="index + 1"
              :bgColor="BgCorlorEnum.TYPE_1"
              :knowledgeType="KnowledgeEnum.TYPE_1"
              @onFresh="fetchKnowList"
            />
          </template>
        </draggable>
      </el-tab-pane>
      <el-tab-pane label="赋能课题" name="2">
        <draggable :list="knowList" itemKey="zoneId" animation="300" filter=".unmover" handle=".mover" :sort="true">
          <template #item="{ element, index }">
            <knowledge-card
              :cardData="{ ...element, knowledgeType: '2' }"
              :maxLen="maxLen"
              :num="index + 1"
              :bgColor="BgCorlorEnum.TYPE_2"
              :knowledgeType="KnowledgeEnum.TYPE_2"
              @onFresh="fetchKnowList"
            />
          </template>
        </draggable>
      </el-tab-pane>
    </el-tabs>
  </div>
  <!-- 查看更多 -->
  <el-dialog v-model="moreVisible" :title="moreTitle" width="30%">
    <el-form :model="formData" :rules="formRules" ref="formRef" label-position="top">
      <el-form-item label="查看更多链接" prop="url">
        <el-input v-model="formData.redirectUrl" placeholder="请输入查看更多链接" type="textarea" :rows="2" />
      </el-form-item>
    </el-form>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="moreVisible = false">取消</el-button>
        <el-button v-loading="saveLoading" type="primary" @click="onSave"> 确认 </el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import type { TabPaneName } from 'element-plus';
import knowledgeCard from "./components/knowledgeCard.vue";
import { getKnowList, getKnowledgeSetting, setKnowledgeSetting, sortKnowledge } from "@/api/knowledge/index";
import { knowVO, knowUrlVO, knowSortList } from "@/api/knowledge/types";
import { KnowledgeEnum, BgCorlorEnum } from '@/enums/KnowledgeEnum';
import { ElForm, FormRules } from 'element-plus';
import draggable from 'vuedraggable';

const loading = ref(false); // 页面加载loading
const btnLoading = ref(false); // 配置查看更多按钮loading
const saveLoading = ref(false); // 配置查看更多保存按钮loading
const activeTab = ref<TabPaneName>('3');
const moreTitle = ref('添加流程制度链接');
const knowList = ref<knowVO[]>([]);
const maxLen = ref(0);
const moreVisible = ref(false);
const formRef = ref(ElForm);
const formData = ref<knowUrlVO>({
  zoneId: '',
  zoneType: '',
  redirectUrl: '',
});
const formRules: FormRules = {
  redirectUrl: [{ required: true, trigger: "blur", message: '请输入查看更多链接' }]
};

const onChangeTab = (name: TabPaneName) => {
  let tabName = '';
  activeTab.value = name;
  if (name === '1') {
    tabName = '流程制度';
  } else if (name === '2') {
    tabName = '赋能课题';
  } else {
    tabName = '知识运营';
  };
  moreTitle.value = `添加${tabName}链接`
  fetchKnowList();
};

const onMore = async () => {
  btnLoading.value = true;
  const params = {
    pageSize: 1,
    pageNum: 1,
    zoneType: activeTab.value
  }
  await getKnowledgeSetting(params).then(res => {
    if (res.rows.length > 0) {
      formData.value = res?.rows[0];
    };
  }).catch(() => {
    btnLoading.value = false;
  })
  btnLoading.value = false;
  moreVisible.value = true;
};

const onSave = () => {
  formRef.value.validate(async (valid: any) => {
    if (valid) {
      saveLoading.value = true;
      await setKnowledgeSetting(formData.value).then(() => {
        ElMessage({ message: '配置成功', type: 'success' });
        moreVisible.value = false;
      }).catch(() => {
        saveLoading.value = false;
      });
      saveLoading.value = false;
    }
  })
}; // 表单验证回调函数，valid: 表单验证是否通过

const onEnd = async () => {
  const sortList: Array<knowSortList> = [];
  knowList.value.map((item) => {
    if (!item.zoneId?.includes('temp')) {
      const itemObj = {
        zoneId: item.zoneId,
        orderNum: sortList.length + 1
      }
      sortList.push(itemObj);
    }
  })
  await sortKnowledge(sortList);
  fetchKnowList();

}

// 卡片列表
const fetchKnowList = async () => {
  loading.value = true;
  const params = {
    knowledgeType: activeTab.value
  };
  await getKnowList(params).then(res => {
    let list = res.rows;
    const len = 5 - list.length;
    maxLen.value = res.rows.length;
    for (let i = 0; i < len; i++) {
      const initCard = {
        zoneId: `temp${i}`,
        zoneType: '1',
        name: '',
        redirectUrl: '',
        knowledgeType: '1',
        status: '0',
        orderNum: 1,
        createDept: '',
        createBy: '',
        createTime: '',
        newFlag: true
      };

      list.push(initCard);
    }
    knowList.value = list;
  }).catch(() => {
    loading.value = false;
  });

  loading.value = false;
};



onMounted(() => {
  fetchKnowList();
})
</script>

<style lang="scss">
.knowledge-main {
  .el-tabs__item {
    font-size: 14px;
  }

  .el-tabs__nav-wrap::after {
    opacity: 0;
  }

  .item-right {
    float: right;
    position: relative;
    z-index: 2;

    .el-button--primary.is-plain {
      --el-button-bg-color: rgba(255, 255, 255, 0) !important;
    }
  }
}
</style>
