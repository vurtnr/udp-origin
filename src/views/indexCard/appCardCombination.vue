<template>
  <div v-if="stateLayoutCpu.length===1 && loaded">
    <component :condition="conditionCpu" :indexCardInfo="info"
               :showCondition="true" :is="getChartRawComp(stateLayoutCpu[0].name)"
               :cardInfo="stateLayoutCpu[0]" :isPhone="true">
      <conditionComp :them="1" :condition="conditionCpu" :baseInfo="baseInfo" :indexCardInfo="info"
                     :layoutBaseInfo="_data.layoutBaseInfo" :showIndexName="false" :isPhone="true"></conditionComp>
    </component>
  </div>
  <div class="card-container" v-else>
    <conditionComp :them="1" :condition="conditionCpu" :baseInfo="baseInfo"
                   :indexCardInfo="info" :layoutBaseInfo="_data.layoutBaseInfo" :showIndexName="true" :isPhone="true"></conditionComp>
    <div :class="{'card-item':true, 'condition-con':item.name==='Condition'}"
         v-for="(item,l_index) in stateLayoutCpu" :key="item.i">
      <component v-if="loaded" :is="getChartRawComp(item.name)" :indexCardInfo="info" :condition="conditionCpu"
                 :cardInfo="item" :baseInfo="baseInfo" :isPhone="true">
      </component>
    </div>
  </div>
</template>
<script setup>
import {reactive} from 'vue';
import {getChartRawComp} from "@/views/indexCard/components/charts/chartsMap";
import indexCardSettingStore from "@/store/modules/indexCardSetting";
import conditionComp from "@/views/indexCard/components/charts/Condition.vue";

const store = indexCardSettingStore();
const route = useRoute();

const props = defineProps({
  id: {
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
  },
  _data: {
    type: Object,
    default: () => {
      return {}
    },
  },
  isAppWorkbenches: {
    type: Boolean,
    default: false
  },
});

const state = reactive({
  layout: [],
  condition: [],
});

store.setLayout(state.layout);

const stateLayoutCpu = computed(() => props._data.layout.filter(item => item.name !== 'Condition'));
const conditionCpu = computed(() => {
    return props.condition;
})

let metaData = {};
const baseInfo = ref({});

const loaded = ref(false);
onMounted(() => {
    let _metaData = props._data;
    metaData = _metaData || {};
    state.layoutBaseInfo = _metaData.layoutBaseInfo || {};
    baseInfo.value.indexName = _metaData.layout[1]?.info.title;
    loaded.value = true;
});
</script>
<style scoped lang="scss">
@import '@/assets/styles/variables.module.scss';

.show-border {
  border: 1px solid var(--el-color-primary) !important;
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

  &.bg-item {
    border-style: dotted;
  }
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

.condition-con {
  z-index: 100;
}

.no-border {
  border: none !important;
}

.updown {
  height: 100%;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.more-list {
  position: absolute;
  right: 20px;
  top: 20px;

  img {
    outline: none;
  }
}

.card-container > div {
  margin-bottom: 10px;
}

.card-container .top-head-con {
  width: 100%;
  display: flex;
  justify-content: space-between;
  padding: 10px;
  height: 25px;

}
</style>
