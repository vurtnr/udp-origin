import {markRaw} from "vue";
import News from "./templates/news.vue";
import Image from "./templates/image.vue";
import Text from "./templates/text.vue";
import Report from "./templates/report.vue";
import StateBoard from "./templates/stateBoard.vue";
import IFrame from "./templates/iFrame.vue";
// import CardCombination from "@/views/indexCard/cardCombination.vue";
import StateNew from "./templates/stateNew.vue";
import MyCollect from "./templates/myCollect.vue";
import Tool from "./templates/tool.vue";

const compMap = {
  'News': markRaw(News),
  'Image': markRaw(Image),
  'Text': markRaw(Text),
  'Report': markRaw(Report),
  'StateBoard': markRaw(StateBoard),
  'IFrame': markRaw(IFrame),
  'CardCombination': markRaw(defineAsyncComponent(() => import("@/views/indexCard/cardCombination.vue"))),
  'StateNew': markRaw(StateNew),
  'MyCollect': markRaw(MyCollect),
  'Tool': markRaw(Tool),
}

export default compMap;
