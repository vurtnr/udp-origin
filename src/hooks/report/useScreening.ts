import {useMainStore, useScreenStore, useSlidesStore} from '@/store/report'
import { enterFullscreen, exitFullscreen, isFullscreen } from '@/utils/report/fullscreen'

import { nanoid } from 'nanoid'
import {storeToRefs} from "pinia";

export default () => {
  const screenStore = useScreenStore()
  const slidesStore = useSlidesStore()
  const mainStore = useMainStore()

  // 进入放映状态（从当前页开始）
  const enterScreening = () => {

    enterFullscreen()
    screenStore.setScreening(true)
    const tempId=nanoid(10);
    mainStore.setScreenFlag(tempId)
  }

  // 进入放映状态（从第一页开始）
  const enterScreeningFromStart = () => {
    slidesStore.updateSlideIndex(0)
    enterScreening()
  }

  // 退出放映状态
  const exitScreening = () => {
    screenStore.setScreening(false)
    if (isFullscreen()) exitFullscreen()
  }

  return {
    enterScreening,
    enterScreeningFromStart,
    exitScreening,
  }
}
