import { App } from 'vue'

import Contextmenu from './contextmenu'
import ClickOutside from './clickOutside'
import ReClick from './reClick'

export default {
  install(app: App) {
    app.directive('contextmenu', Contextmenu)
    app.directive('click-outside', ClickOutside)
    app.directive('reClick', ReClick);
  }
}
