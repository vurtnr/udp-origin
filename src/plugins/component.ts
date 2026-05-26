import { App } from 'vue'

import FileInput from '@/components/report/FileInput.vue'
import CheckboxButton from '@/components/report/CheckboxButton.vue'
import CheckboxButtonGroup from '@/components/report/CheckboxButtonGroup.vue'
import ColorPicker from '@/components/report/ColorPicker/index.vue'
import FullscreenSpin from '@/components/report/FullscreenSpin.vue'

export default {
  install(app: App) {
    app.component('FileInput', FileInput)
    app.component('CheckboxButton', CheckboxButton)
    app.component('CheckboxButtonGroup', CheckboxButtonGroup)
    app.component('ColorPicker', ColorPicker)
    app.component('FullscreenSpin', FullscreenSpin)
  }
}
