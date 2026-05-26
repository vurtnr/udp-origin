<template>
  <ul class="chart-pool">
    <div v-for="(card,key) in Indicators" :key="key" class="indicator-wrap">
      <p>{{card.title}}</p>
      <ul>
        <li v-for="(item,k) in card.list" :key="k" @click="selectChart(item.type)">
          {{item.title}}
          <div :class="`com-type-${item.type}`"></div>
        </li>
      </ul>
    </div>
<!--    {{chartList}}-->
<!--    <li class="chart-item" v-for="(chart, index) in chartList" :key="index">-->
<!--      <div class="chart-content" @click="selectChart(chart)">-->
<!--        <IconChartLine size="24" v-if="chart === 'line'" />-->
<!--        <IconChartHistogram size="24" v-else-if="chart === 'bar'" />-->
<!--        <IconChartPie size="24" v-else-if="chart === 'pie'" />-->
<!--        <IconChartHistogramOne size="24" v-else-if="chart === 'horizontalBar'" />-->
<!--        <IconChartLineArea size="24" v-else-if="chart === 'area'" />-->
<!--        <IconChartRing size="24" v-else-if="chart === 'ring'" />-->
<!--        <IconChartScatter size="24" v-else-if="chart === 'scatter'" />-->
<!--      </div>-->
<!--    </li>-->
  </ul>
</template>

<script lang="ts">
import { PresetChartType } from '@/types/report/slides'
import { defineComponent } from 'vue'
import { Indicators } from '@/mocks/Indicator'

export default defineComponent({
  name: 'chart-pool',
  emits: ['select'],
  setup(props, { emit }) {
    const chartList: PresetChartType[] = ['bar', 'horizontalBar', 'line', 'area', 'scatter', 'pie', 'ring']

    const selectChart = (chart: PresetChartType) => {
      console.log('chart--',chart)
      emit('select', chart)
    }

    return {
      chartList,
      selectChart,
      Indicators
    }
  },
})
</script>

<style lang="scss" scoped>
.chart-pool {
  width: 400px;
  margin-bottom: -5px;
  overflow: auto;
  @include flex-grid-layout();
}
.chart-item {
  @include flex-grid-layout-children(5, 19%);

  height: 0;
  padding-bottom: 19%;
  flex-shrink: 0;
  position: relative;
  cursor: pointer;
}
.chart-content {
  @include absolute-0();

  display: flex;
  justify-content: center;
  align-items: center;
  color: #999;

  &:hover {
    color: $themeColor;
  }
}
.com-type-bar,.com-type-line,.com-type-pie,.com-type-area,.com-type-ring,.com-type-column{
  width: 100%;
  height: 80px;
  border: 1px solid #ddd;
  border-radius: 5px;
}
.com-type-bar{
  background: url("@/assets/report/indicator/bar.png") left top no-repeat;
  background-size: 100% 100%;
}
.com-type-line{
  background: url("@/assets/report/indicator/line.png") left top no-repeat;
  background-size: 100% 100%;
}

.com-type-pie{
  background: url("@/assets/report/indicator/pie.png") left top no-repeat;
  background-size: 100% 100%;
}

.com-type-area{
  background: url("@/assets/report/indicator/area.png") left top no-repeat;
  background-size: 100% 100%;
}
.com-type-ring{
  background: url("@/assets/report/indicator/ring.png") left top no-repeat;
  background-size: 100% 100%;
}
.com-type-column{
  background: url("@/assets/report/indicator/barLine.png") left top no-repeat;
  background-size: 100% 100%;
}

.indicator-wrap{
  width: 100%;
  ul{
    display:flex;
    flex-wrap: wrap;
    li{
      width: 46%;
      margin-right: 2%;
      margin-bottom: 20px;

    }
  }
}
</style>
