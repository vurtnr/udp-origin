import Ebar from "./Ebar.vue";
import EColumn from "./EColumn.vue";
import EStackColumn from "./EStackColumn.vue";
import EColumnLine from "./EColumnLine.vue";
import ELine from "./ELine.vue";
import ELineArea from "./ELineArea.vue";
import EPie from "./EPie.vue";
import ECircular from "./ECircular.vue";
import Condition from "./Condition.vue";
import TopRank from "../tables/TopRank.vue";
import Card from "../tables/Card.vue";
import CardWithLine from "../tables/CardWithLine.vue";
import CardWithPie from "../tables/CardWithPie.vue";
import CardWithBar from "../tables/CardWithBar.vue";
import Progress from "../tables/Progress.vue";
import ETable from "../tables/ETable.vue";
import Text from "../tables/Text.vue";
import {markRaw} from "vue";

const map: Record<string, any> = { // any - Vue 组件类型
  'Condition': markRaw(Condition),
  'Ebar': markRaw(Ebar),
  'EColumn': markRaw(EColumn),
  'EStackColumn': markRaw(EStackColumn),
  'EColumnLine': markRaw(EColumnLine),
  'ELine': markRaw(ELine),
  'ELineArea': markRaw(ELineArea),
  'EPie': markRaw(EPie),
  'ECircular': markRaw(ECircular),
  'TopRank': markRaw(TopRank),
  'Card': markRaw(Card),
  'CardWithLine': markRaw(CardWithLine),
  'CardWithPie': markRaw(CardWithPie),
  'CardWithBar': markRaw(CardWithBar),
  'Progress': markRaw(Progress),
  'ETable': markRaw(ETable),
  'Text': markRaw(Text),
};

export function getChartRawComp(name: string) {
  return map[name];
}

