import { createApp } from 'vue';
// 国际化
import i18n from '@/lang/index';
// global css
// import 'uno.css';
import '@/assets/styles/index.scss';
import 'element-plus/theme-chalk/dark/css-vars.css';

// App、router、store
import App from './App.vue';
import store from './store';
import router from './router';

// 自定义指令
import directive from './directive';

// 注册插件
import plugins from './plugins/index'; // plugins
import { download } from '@/utils/request';

// 预设动画
import animate from './animate';

// svg图标
import 'virtual:svg-icons-register';
import '@/assets/iconfont/iconfont.css';
import '@/assets/iconfont/homePage/iconfont.css';
import '@/assets/iconfont2/iconfont.css';
import '@/assets/iconfont2/iconfont';
import ElementIcons from '@/plugins/svgicon';


// permission control
import './permission';

import { useDict, useDictZh } from '@/utils/dict';
import { getConfigKey, updateConfigByKey } from '@/api/system/config';
import { parseTime, addDateRange, handleTree, selectDictLabel, selectDictLabels } from '@/utils/ruoyi';

import 'swiper/css';

const app = createApp(App);

import Icon from '@/plugins/icon';

import '@icon-park/vue-next/styles/index.css';
import 'prosemirror-view/style/prosemirror.css';
import 'animate.css';

import '@/assets/styles/report/prosemirror.scss';
import '@/assets/styles/report/global.scss';
import '@/assets/styles/report/antd.scss';
import '@/assets/styles/report/font.scss';

import Antd from 'ant-design-vue';
import 'ant-design-vue/dist/antd.css';

import Component from '@/plugins/component';
import Directive from '@/plugins/directive';

import gridLayout from 'vue-grid-layout-v3';

import {
  InputNumber,
  Divider,
  Button,
  Tooltip,
  Popover,
  Slider,
  Select,
  //Switch,
  Radio,
  Input,
  Modal,
  Dropdown,
  //Menu,
  Checkbox,
  Drawer,
  Spin,
  Alert
} from 'ant-design-vue';

// 全局方法挂载
app.config.globalProperties.useDict = useDict;
app.config.globalProperties.useDictZh = useDictZh;
app.config.globalProperties.getConfigKey = getConfigKey;
app.config.globalProperties.updateConfigByKey = updateConfigByKey;
app.config.globalProperties.download = download;
app.config.globalProperties.parseTime = parseTime;
app.config.globalProperties.handleTree = handleTree;
app.config.globalProperties.addDateRange = addDateRange;
app.config.globalProperties.selectDictLabel = selectDictLabel;
app.config.globalProperties.selectDictLabels = selectDictLabels;
app.config.globalProperties.animate = animate;

app.component('InputNumber', InputNumber);
app.component('Divider', Divider);
//app.component('Button', Button);
app.component('ButtonGroup', Button.Group);
app.component('Tooltip', Tooltip);
app.component('Popover', Popover);
app.component('Slider', Slider);
//app.component('Select', Select);
app.component('SelectOption', Select.Option);
app.component('SelectOptGroup', Select.OptGroup);
//app.component('Switch', Switch);
app.component('Radio', Radio);
app.component('RadioGroup', Radio.Group);
app.component('RadioButton', Radio.Button);
//app.component('Input', Input);
app.component('InputGroup', Input.Group);
app.component('TextArea', Input.TextArea);
app.component('Modal', Modal);
app.component('Dropdown', Dropdown);
//app.component('Menu', Menu);
//app.component('MenuItem', Menu.Item);
app.component('Checkbox', Checkbox);
app.component('Drawer', Drawer);
app.component('Spin', Spin);
app.component('Alert', Alert);

import WujieVue from 'wujie-vue3';

app.use(WujieVue);
app.use(ElementIcons);
app.use(i18n);
app.use(router);
app.use(store);
app.use(plugins);
app.use(Icon);
app.use(Component);
app.use(Directive);
app.use(Antd);
app.use(gridLayout);
// 自定义指令
directive(app);

app.mount('#app');
