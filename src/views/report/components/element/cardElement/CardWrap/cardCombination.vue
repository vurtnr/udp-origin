<template>
  <template v-if="baseInfo.formStatus == '12' && baseInfo.authFlag == '2'">
    <component
      v-if="state.layout.length===2 && loaded"
      :condition="conditionCpu"
      :indexCardInfo="info"
      :showCondition="true"
      :is="getChartRawComp(state.layout[1].name)"
      @deleteComp="deleteComp"
      @click.stop="showCompInfo(state.layout[1])"
      :cardInfo="state.layout[1]"
      :baseInfo="baseInfo"
    >
      <conditionComp
        :them="1"
        :condition="conditionCpu"
        :baseInfo="baseInfo"
        :indexCardInfo="info"
        :layoutBaseInfo="state.layoutBaseInfo"
        @deleteIndexCard="()=>deleteIndexCard(state.layout[1].i)"
      ></conditionComp>
      <template v-slot:delete v-if="isIndexCardSetting">
        <span class="delete-btn" @click="deleteComp(state.layout[1].i)">
          <img src="@/assets/images/tianhe/u1939.svg" width="24" height="24" />
        </span>
      </template>
    </component>
    <div class="card-container" v-else>
      <GridLayout
        :class="{'grid-combination':enable}"
        ref="gridCombination"
        v-model:layout="state.layout"
        :margin="state.margin"
        :col-num="state.colNum"
        :row-height="state.rowHeight"
        :is-draggable="state.draggable"
        :is-resizable="state.resizable"
        :vertical-compact="true"
        :use-css-transforms="true"
        @layout-updated="layoutUpdatedEvent"
        @layout-mounted="compBgLayout"
      >
        <!-- <div style="position: absolute;right: 20px;z-index: 9999999999999;width: 400px">
          <conditionComp :them="2" :condition = "conditionCpu" :indexCardInfo="info" :layoutBaseInfo="state.layoutBaseInfo"></conditionComp>
        </div>-->
        <GridItem
          class="bg-item"
          v-for="item in state.bgLayout"
          :key="item.i"
          :static="item.static"
          :x="item.x"
          :y="item.y"
          :w="item.w"
          :h="item.h"
          :i="item.i"
          v-if="isIndexCardSetting"
          v-show="item.y<props.height"
        >
        </GridItem>
        <GridItem
          :class="{'card-item':true, 'show-border':isCurrent(item),'condition-con':item.name==='Condition'}"
          v-for="item in state.layout"
          :key="item.i"
          :static="item.static"
          :x="item.x"
          :y="item.y"
          :w="item.w"
          :h="item.h"
          :i="item.i"
          :min-w="item.minW"
          :min-h="item.minH"
          drag-ignore-from=".echart-card"
        >
          <!--        <span style="position: absolute;right: 5px;z-index: 99999999;color: #cc0000" @click="deleteComp(item.i)">删除</span>-->
          <component
            v-if="loaded"
            :is="getChartRawComp(item.name)"
            :indexCardInfo="info"
            :condition="conditionCpu"
            @click.stop="showCompInfo(item)"
            :cardInfo="item"
            @deleteComp="deleteComp"
            :baseInfo="baseInfo"
            :isIndexCardSetting="isIndexCardSetting"
            @deleteIndexCard="deleteIndexCard"
          >
            <template v-slot:delete v-if="isIndexCardSetting">
              <span class="delete-btn" @click="deleteComp(item.i)">
                <img src="@/assets/images/tianhe/u1939.svg" width="24" height="24" />
              </span>
            </template>
          </component>
        </GridItem>
      </GridLayout>
    </div>
  </template>
  <template v-else>
    <div class="card-container updown" v-if="baseInfo.formStatus === '22'">{{ baseInfo.indexName }}：{{ getLangLabel('DATA-APP-044') }}</div>
    <div class="card-container updown" v-if="baseInfo.authFlag === '99' || baseInfo.authFlag === '100'">
      <span>{{ getLangLabel('DATA-WGY-WORKBENCH-094') }}【 {{baseInfo.indexName}} 】{{ getLangLabel('DATA-WGY-WORKBENCH-095') }}，
        {{ getLangLabel('DATA-WGY-WORKBENCH-097') }}<span style="color: var(--el-color-primary);cursor: pointer;" @click="goToLink">{{ getLangLabel('DATA-WGY-WORKBENCH-096')  }}</span>
      </span>
    </div>
    <div class="card-container updown" v-if="baseInfo.authFlag === '2' && baseInfo.yonghongAuthFlag === '0'">
      <span>{{ baseInfo.indexName }}：{{ getLangLabel('DATA-WGY-WORKBENCH-001') }}</span>
    </div>
    <div class="card-container updown" v-if="baseInfo.authFlag === '2' && baseInfo.yonghongAuthFlag === '1'">
      <span>{{ baseInfo.indexName }}：{{ getLangLabel('DATA-WGY-WORKBENCH-004') }}</span>
    </div>
  </template>
</template>
<script setup>
import {reactive} from 'vue';
import {GridLayout, GridItem} from 'vue-grid-layout-v3';
import {getChartRawComp} from "@/views/indexCard/components/charts/chartsMap";
import indexCardSettingStore from "@/store/modules/indexCardSetting";
import {getIndexDetailNew, getIndexDetailOnLine} from "@/api/dataIndex";
import conditionComp from "@/views/indexCard/components/charts/Condition.vue";
import _ from 'lodash';
import useLanguage from "@/configs/language";
const { getLangLabel } = useLanguage();
const store = indexCardSettingStore();
const emits = defineEmits(['resizeComp','loadIndexCard']);
const route = useRoute();
const router = useRouter();
import { ElMessageBox } from 'element-plus'
const isIndexCardSetting = ref(route.name === 'indexCardSetting');

const props = defineProps({
  height: {
    type: Number,
    default: 4,
  },
  parentRowHeight: {
    type: Number,
    default: 100,
  },
  enable:{
    type: Boolean,
    default: true
  },
  id:{
    type: String,
    default: null,
  },
  condition: {
    type: Array,
    default: () => [],
  },
  info: {
    type: Object,
    default: () => {
    }
  }
});

const state = reactive({
  layout: [],
  condition: [],
  draggable: true && props.enable,
  resizable: true && props.enable,
  margin: [20, 20],
  colNum: 12,
  rowHeight: 100,
  bgLayout: [],
  bgLayoutH: 0,
});
store.setLayout(state.layout);

let _condition = ref([]);
const conditionCpu = computed(()=>{
  if (isIndexCardSetting.value) {
    return props.condition;
  } else {
    return _condition.value;
  }
})

const baseInfo = ref({});
const flag = ref('');

const _h_radio = 1;
const gridCombination = ref(null);
const computeH = () => {
  setTimeout(() => {
    let parentNode = gridCombination?.value?.$el.parentNode.parentNode;
    if (!parentNode) {
      return;
    }
    let offsetHeight = parentNode.offsetHeight;
    let number = ((offsetHeight - 20) / (_h_radio * props.height));
    state.rowHeight = number -20;
  }, 100);
};

const goToLink = () => {
  const href = router.resolve({
    path: '/index/detail',
    query: { id: baseInfo.value.id,langConfigId: baseInfo.value.langConfigId,langType: baseInfo.value.langType, from: 'market' },
  }).href;
  window.open(href, "_blank");
}

watch(() => baseInfo.value, () => {
  if(baseInfo.value.formStatus !== '12') {
    // 报表名称：该报表已下架
    flag.value = '0';
  } else if(baseInfo.value.authFlag !== '2') {
    // 报表名称：您暂无该报表权限，请申请【链接报表详情】后再进行使用
    flag.value = '1';
  } else {
    flag.value = '';
  }
})

watch(() => props.parentRowHeight, () => {
  nextTick(() => {
    computeH();
  })
})
let resizeObserver = null;

const observeHeightChange = (el) => {
  if (resizeObserver) {
    resizeObserver.disconnect();
  }
  resizeObserver = new ResizeObserver(entries => {
    computeH();
    compBgLayout();
  });
  resizeObserver.observe(el);
};
const compBgLayout = (newLayout = state.layout) => {
  //获取当前页面的最大高度
  let clientHeight2 = gridCombination.value?.$el.parentNode.parentNode.clientHeight;
  if (!clientHeight2) {
    return;
  }
  let clientHeight = Math.max(clientHeight2);
  let optionalParams = Math.round(clientHeight / (state.rowHeight + 20));
  // state.bgLayout.splice(state.bgLayout.findIndex(item=>item.y === optionalParams),state.bgLayout.length)
  // state.bgLayout = state.bgLayout.filter(item => item.y <= optionalParams);
  //计算newLayout中y+h的最大值
  let maxY = Math.max(...newLayout.map(item => item.y + item.h));
  optionalParams = Math.max(optionalParams, maxY);
  state.bgLayoutH = optionalParams;
  // console.log('复合指标卡==当前拖拽区域最大高度', state.rowHeight + 20, clientHeight, optionalParams);
  for (let i = 0; i < state.colNum; i++) {
    for (let j = 0; j < optionalParams; j++) {
      if (state.bgLayout.findIndex(item => item.x === i && item.y === j) > -1) {
        continue;
      }
      state.bgLayout.push({x: i, y: j, w: 1, h: 1, static: true,})
    }
  }
}
const getPreviewLayout = async () => {
  let indexCardData = localStorage.getItem('indexCardData');
  return {
    code: 200,
    data: {
      indexDetail: indexCardData,
    }
  }
}
const handleKeydown = (event) => {
  if (event.key === 'Delete') {
    const selectedComp = state.layout.find(item => isCurrent(item));
    if (selectedComp) {
      deleteComp(selectedComp.i);
    }
  }
};
const loaded = ref(false);
onMounted(() => {
  if (props.id) {
    const sev = props.id === '$preview' ? getPreviewLayout() :
      isIndexCardSetting.value ? getIndexDetailNew({id: props.id}) : getIndexDetailOnLine({id: props.id});
    sev.then(res => {
      if (res.code === 200) {

        let metaData = JSON.parse(res.data.indexDetail);
        state.layout = metaData?.layoutData || [];
        state.layoutBaseInfo = metaData?.layoutBaseInfo || {};
        baseInfo.value.indexName = res.data.indexName;
        baseInfo.value.indexStatus = res.data.indexStatus;
        _condition.value = metaData?.condition || [];
        initCondition();
        emits('loadIndexCard', metaData);
        loaded.value = true;
        nextTick(() => {
          compBgLayout(state.layout);
          layoutUpdatedEvent(state.layout);
        })
      }
    });
  } else {
    initCondition();
    loaded.value = true;
    nextTick(() => {
      compBgLayout(state.layout);
    });
  }
  const jdiv = gridCombination.value.$el.parentNode.parentNode;
  if (jdiv) {
    observeHeightChange(jdiv);
  }
  window.addEventListener('resize', computeH);
  if (isIndexCardSetting) {
    window.addEventListener('keydown', handleKeydown);
  }

  if(baseInfo.value.formStatus !== '12') {
    // 报表名称：该报表已下架
    flag.value = '0';
  } else if(baseInfo.value.authFlag !== '2') {
    // 报表名称：您暂无该报表权限，请申请【链接报表详情】后再进行使用
    flag.value = '1';
  } else {
    flag.value = '';
  }
});
onUnmounted(() => {
  if (resizeObserver) {
    resizeObserver.disconnect();
  }
  window.removeEventListener('resize', computeH);
  window.removeEventListener('keydown', handleKeydown);
});

const layoutUpdatedEvent = (newLayout) => {
  let h = 3;//单个图形的高度
  if (newLayout.length > 2) {
    //计算newLayout中y+h的最大值
    let maxY = Math.max(...newLayout.map(item => item.y + item.h));
    h = maxY % _h_radio === 0 ? maxY / _h_radio : Math.ceil(maxY / _h_radio);
    emits('resizeComp', {h});
  }
  if (newLayout.length === 2) {
    emits('resizeComp', {h:3});
    nextTick(() => {
      computeH();
      compBgLayout(newLayout);
    })
  }
};

const addCompToCombination = (comp) => {
  let maxY = Math.max(...state.layout.map(item => item.y),0);
  let max_h = Math.max(...state.layout.filter(item => item.y === maxY).map(item => item.h),0);
  let newComp = _.cloneDeep({...comp, i: new Date().getTime(), x: 0, y: maxY + max_h + 1, firstAdd: true});
  state.layout.push(newComp);
  store.setLayout(state.layout);
  showCompInfo(newComp);
};

const deleteComp = (i) => {

  ElMessageBox.confirm('您确定要删除组件吗?','提示')
    .then(() => {
      state.layout = state.layout.filter(item => item.i !== i);
      layoutUpdatedEvent(state.layout);
      store.deleteComp(i);
      store.setLayout(state.layout);
      store.setCurrentTab('base');
    })
    .catch(() => {
      // catch error
    })

};
const deleteIndexCard = () => {
  emits('delete', props.info.i);
};
const showCompInfo = (item) => {
  if (!isIndexCardSetting.value) {
    return;
  }
  if (item.name==='Condition') {
    return;
  }
  store.setCurrentComp(item);
  store.setCurrentTab('data');
};
const isCurrent = (item) => {
  return store.getCurrentComp?.i === item.i;
};
const getLayoutData = ()=>{
  return state.layout;
}

const conditionInfo = {
  id: '0', name: 'Condition', title: '查询条件',
  x: 0, y: 0, w: 12, h: 1, i: '0', static: true, minW: 12, minH: 1, isOne: true,
  info: {condition: []},
};

watch(() => props.condition, (newVal, oldVal) => {
  let find = state.layout.find(item => item.name === 'Condition');
  if (find) {
    find.info.condition = newVal;
  }
}, {deep: true, immediate: true});

const initCondition = () => {
  let find = state.layout.find(item => item.name === 'Condition');
  if (!find) {
    state.layout.unshift(conditionInfo);
  }
};

defineExpose({
  addCompToCombination,
  computeH,
  getLayoutData,
  compBgLayout,
});
</script>
<style scoped lang="scss">
@import '@/assets/styles/variables.module.scss';
.show-border {
  border: 1px solid rgba(30, 98, 255, 0.88) !important;
}
.delete-btn {
  position: absolute;
  right: -12px;
  top: -12px;
  cursor: pointer;
}
.vue-grid-item:not(.vue-grid-placeholder) {
  box-sizing: content-box;
  //background: #ccc;
  //border: 1px solid black;
  background: #fff;
  border: 1px solid #e6e6e6;
  border-radius: 4px;
  &.bg-item{
    border-style: dotted;
  }

  //box-shadow: 1px 2px 4px rgba(0, 0, 0, 0.078);
}

.vue-grid-item.static {
  background: #ffffff;
}

.vue-grid-item .text {
  font-size: 24px;
  text-align: center;
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  right: 0;
  margin: auto;
  height: 100%;
  width: 100%;
}
.condition-con{
  z-index: 100;
}

.updown {
  height: 100%;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 30px;
  text-align: center;
}
</style>
