import i18n from '@/lang/index';
import { createWebHistory, createRouter, RouteOption } from 'vue-router';
import useLanguage from "@/configs/language";
// console.log('Router', Router)
const { t } = i18n.global;
const lang = localStorage.getItem('userLang') || 'zh-cn';
const { getLangLabel } = useLanguage();
/* Layout */
import Layout from '@/layout/index.vue';
import { addPageStatistics } from '@/api/marketManage/marketManage'
import ParentView from '@/components/ParentView/index.vue';
/**
 * Note: 路由配置项
 *
 * hidden: true                     // 当设置 true 的时候该路由不会再侧边栏出现 如401，login等页面，或者如一些编辑页面/edit/1
 * alwaysShow: true                 // 当你一个路由下面的 children 声明的路由大于1个时，自动会变成嵌套的模式--如组件页面
 *                                  // 只有一个时，会将那个子路由当做根路由显示在侧边栏--如引导页面
 *                                  // 若你想不管路由下面的 children 声明的个数都显示你的根路由
 *                                  // 你可以设置 alwaysShow: true，这样它就会忽略之前定义的规则，一直显示根路由
 * redirect: noRedirect             // 当设置 noRedirect 的时候该路由在面包屑导航中不可被点击
 * name:'router-name'               // 设定路由的名字，一定要填写不然使用<keep-alive>时会出现各种问题
 * query: '{"id": 1, "name": "ry"}' // 访问路由的默认传递参数
 * roles: ['admin', 'common']       // 访问路由的角色权限
 * permissions: ['a:a:a', 'b:b:b']  // 访问路由的菜单权限
 * meta : {
    noCache: true                   // 如果设置为true，则不会被 <keep-alive> 缓存(默认 false)
    title: 'title'                  // 设置该路由在侧边栏和面包屑中展示的名字
    icon: 'svg-name'                // 设置该路由的图标，对应路径src/assets/icons/svg
    breadcrumb: false               // 如果设置为false，则不会在breadcrumb面包屑中显示
    activeMenu: '/system/user'      // 当路由设置了该属性，则会高亮相对应的侧边栏。
  }
 */

// 公共路由
export const constantRoutes: RouteOption[] = [
  {
    path: '/forward',
    component: () => import('@/views/forward.vue'),
    hidden: true
  },
  {
    path: '/redirect',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '/redirect/:path(.*)',
        component: () => import('@/views/redirect/index.vue')
      }
    ]
  },
  {
    path: '/login',
    component: () => import('@/views/loginLonGi.vue'),
    hidden: true
  },
  {
    path: '/register',
    component: () => import('@/views/register.vue'),
    hidden: true
  },
  {
    path: '/spesubject',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'spesubject',
        component: () => import('@/views/specialSubject/index.vue'),
        hidden: false,
        meta: { title: '专题', icon: '' }
      }
    ]
  },
  {
    path: '/:pathMatch(.*)*',
    component: () => import('@/views/error/404.vue'),
    hidden: true
  },
  {
    path: '/401',
    component: () => import('@/views/error/401.vue'),
    hidden: true
  },

  // {
  //   path: '/loginLonGi',
  //   hidden: true,
  //   component: () => import('@/views/loginLonGi.vue'),
  // },

  {
    path: '/user',
    component: Layout,
    hidden: true,
    redirect: 'noredirect',
    children: [
      {
        path: 'profile',
        component: () => import('@/views/system/user/profile/index.vue'),
        name: 'Profile',
        meta: { title: '个人中心', icon: 'user' }
      }
    ]
  },
  {
    // 首页
    path: '/shareWorkBenches',
    component: Layout,
    hidden: true,
    children: [
       {
        path: 'index/:id',
        // component: () => import('@/views/index.vue'),
        component: () => import('@/views/system/shareWorkBenches/workbenchesPage.vue'),
        name: 'shareIndex',
        meta: { title: '分享工作台', icon: '', affix: true, showIcon: true }
      },
    ]
  },
  {
    // 首页
    path: '',
    component: Layout,
    redirect: '/index',
    children: [
      
      {
        path: '/index',
        // component: () => import('@/views/index.vue'),
        component: () => import('@/views/system/workbenches/workbenchesPage.vue'),
        name: 'Index',
        meta: { title: '工作台', icon: '', affix: true, showIcon: true } // icon-workbenches
      },
      {
        path: '/changePassword',
        // component: () => import('@/views/index.vue'),
        component: () => import('@/views/system/workbenches/changePassword.vue'),
        hidden: true,
        name: 'ChangePassword',
        meta: { title: '修改密码', icon: '', affix: true, showIcon: true } // icon-workbenches
      }
    ]
  },
  // start: 配合一级菜单的静态路由配置
  /**
  * @title 配合一级菜单的静态路由的描述：
  * @desc 数据目录、服务市场、自助取数、数据标准、知识专区
  * # 一级菜单功能：配合菜单管理一级目录时，需定义静态路由；
  * # 目前若依框架一级菜单缺陷，若菜单管理新增一级目录需在此文件定义静态路由，
  * # 代码参考：/assets-dir
  * # 注意事项: component: Layout, hidden: true, name: RouteName，children
  * #知识专区入口暂时定义在菜单

  * @desc 业务对象详情、逻辑实体详情、数据标准详情、业务术语详情、业务指标详情、？数据服务详情
  * #详情暂时不在菜单管理处，如果控制详情的一级目录（资产目录），跳转详情同样被控制
  * # 新增详情需手动添加
  */
  {
    path: '/assets-dir',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'assetsDirIndex',
        component: () => import('@/views/assetsDir/index.vue'),
        hidden: true
      }
    ]
  },
  {
    path: '/assets-dir/details',
    component: Layout,
    hidden: true,
    children: [
      {
        path: 'business-object/:id', //业务对象
        name: 'BusinessObject',
        hidden: true,
        component: () => import('@/views/assetsDir/details/businessObject.vue')
      },
      {
        path: 'logical-entity/:id', //逻辑实体
        name: 'LogicalEntity',
        hidden: true,
        component: () => import('@/views/assetsDir/details/logicalEntity.vue')
      },
      {
        path: 'data-standard/:id', //数据标准
        name: 'DataStandard',
        hidden: true,
        component: () => import('@/views/assetsDir/details/dataStandard.vue')
      },
      {
        path: 'business-metrics/:id', //业务指标
        name: 'BusinessMetrics',
        hidden: true,
        component: () => import('@/views/assetsDir/details/businessMetrics.vue')
      },
      {
        path: 'business-terms/:id', //业务术语
        name: 'BusinessTerms',
        hidden: true,
        component: () => import('@/views/assetsDir/details/businessTerms.vue')
      },
      {
        path: 'data-service/:id', //数据服务
        name: 'DataService',
        hidden: true,
        component: () => import('@/views/assetsDir/details/dataService.vue')
      }
    ]
  },
  // {
  //   path: '/self-fetching-data',
  //   component: Layout,
  //   hidden: true,
  //   children: [
  //     {
  //       path: '',
  //       name: 'SelfFetchingData',
  //       hidden: true,
  //       component: () => import('@/views/child/selfFetchingData.vue')
  //     }
  //   ]
  // },
  {
    path: '/knowledge',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'Knowledge1',
        hidden: true,
        component: () => import('@/views/knowledge/index.vue')
      }
    ]
  },
  {
    path: '/tool',
    component: Layout,
    hidden: true,
    children: [
      {
        path: 'gen/index',
        name: 'ToolGen',
        hidden: true,
        component: () => import('@/views/tool/gen/index.vue')
      },
      {
        path: 'gen-edit/index/:id',
        name: 'GenEdit',
        hidden: true,
        component: () => import('@/views/tool/gen/editTable.vue')
      }
    ]
  },
  {
    path: '/collect',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '/collect',
        component: () => import('@/views/system/collect/index.vue'),
        name: 'Collect',
        meta: { title: '我的收藏', icon: '' }
      }
    ]
  },
  // end: 配合一级菜单的静态路由配置

  // ###二阶段集成子应用需要配置，如菜单新增，需在此处配置
  {
    path: '/service/market',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'MarketIndex',
        hidden: true,
        component: () => import('@/views/child/market.vue')
      }
    ]
  },
  {
    path: '/service/market/m-detail-api',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'marketApi',
        hidden: true,
        component: () => import('@/views/child/dataService/marketApi.vue')
      }
    ]
  },
  {
    path: '/service/market/m-detail-dataset',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'marketData',
        hidden: true,
        component: () => import('@/views/child/dataService/marketData.vue')
      }
    ]
  },
  {
    path: '/data-service/thSceneList',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'thsceneList',
        hidden: true,
        component: () => import('@/views/child/dataService/thsceneList.vue')
      }
    ]
  },
  {
    path: '/thScene/list/detail',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'thsceneDetail',
        hidden: true,
        component: () => import('@/views/child/dataService/thsceneDetail.vue')
      }
    ]
  },
  {
    path: '/thScene/list/detail-applied',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'thsceneDetailApplied',
        hidden: true,
        component: () => import('@/views/child/dataService/thsceneDetailApplied.vue')
      }
    ]
  },
  {
    path: '/service/thSceneMarket',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'thsceneMarket',
        hidden: true,
        component: () => import('@/views/child/dataService/thsceneMarket.vue')
      }
    ]
  },
  {
    path: '/thScene/publish',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'thscenePublish',
        hidden: true,
        component: () => import('@/views/child/dataService/thscenePublish.vue')
      }
    ]
  },
  {
    path: '/data-analysis/overview',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'OverviewIndex',
        hidden: true,
        component: () => import('@/views/child/dataService/overview.vue')
      }
    ]
  },
  {
    path: '/data-analysis/invoke',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'InvokeIndex',
        hidden: true,
        component: () => import('@/views/child/dataService/invoke.vue')
      }
    ]
  },
  {
    path: '/data-analysis/dataResource', // 新增数据资源运营
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'dataResourceIndex',
        hidden: true,
        component: () => import('@/views/child/dataService/dataResource.vue')
      }
    ]
  },
  {
    path: '/self-data/subscription',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'DataServiceSubscription1',
        hidden: true,
        component: () => import('@/views/child/dataService/subscription.vue')
      }
    ]
  },
  {
    path: '/data-service/publication',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'DataServicePublication1',
        hidden: true,
        component: () => import('@/views/child/dataService/index.vue')
      }
    ]
  },
  // {
  //   path: '/data-service/subscription',
  //   component: Layout,
  //   hidden: true,
  //   children: [
  //     {
  //       path: '',
  //       name: 'DataServiceSubscription1',
  //       hidden: true,
  //       component: () => import('@/views/child/dataService/index.vue')
  //     }
  //   ]
  // },
  // 服务配置
  {
    path: '/data-service/label',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'DataServiceConfigureLabel',
        hidden: true,
        component: () => import('@/views/child/dataService/index.vue')
      }
    ]
  },
  {
    path: '/data-service/classes',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'DataServiceConfigureClasses',
        hidden: true,
        component: () => import('@/views/child/dataService/index.vue')
      }
    ]
  },
  {
    path: '/data-service/throttle',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'DataServiceConfigureThrottle',
        hidden: true,
        component: () => import('@/views/child/dataService/index.vue')
      }
    ]
  },
  {
    path: '/data-service/blow',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'DataServiceConfigureBlow',
        hidden: true,
        component: () => import('@/views/child/dataService/index.vue')
      }
    ]
  },
  {
    path: '/data-service/quality-task',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'DataServiceQualityTask',
        hidden: true,
        component: () => import('@/views/child/dataService/index.vue')
      }
    ]
  },
  // 服务运营
  // {
  //   path: '/data-service/analysis/overview',
  //   component: Layout,
  //   hidden: true,
  //   children: [
  //     {
  //       path: '',
  //       name: 'DataServiceAnalysisOverview',
  //       hidden: true,
  //       component: () => import('@/views/child/dataService/index.vue')
  //     }
  //   ]
  // },
  // {
  //   path: '/data-service/analysis/invoke',
  //   component: Layout,
  //   hidden: true,
  //   children: [
  //     {
  //       path: '',
  //       name: 'DataServiceAnalysisInvoke',
  //       hidden: true,
  //       component: () => import('@/views/child/dataService/index.vue')
  //     }
  //   ]
  // },
  // 服务迁移
  {
    path: '/self-data/applied',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'appliedIndex',
        hidden: true,
        component: () => import('@/views/child/dataService/applied.vue')
      }
    ]
  },
  {
    path: '/data-service/published',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'DataServiceHandoverPublished',
        hidden: true,
        component: () => import('@/views/child/dataService/index.vue')
      }
    ]
  },
  //内容中心
  {
    path: '/content-center',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'contentCenter',
        component: () => import('@/views/contentCenter/index.vue'),
        hidden: false,
        meta: { title: '内容中心', icon: '' }
      }
    ]
  },
  {
    path: '/content-center/details',
    component: Layout,
    hidden: true,
    children: [
      {
        path: 'frominfo/:id/:from',
        name: 'DetailFromInfo',
        hidden: true,
        component: () => import('@/views/contentCenter/details/detailFromInfo.vue')
      },
      {
        path: 'frominfo-data/:id/:from',
        name: 'DetailFromInfoAndData',
        hidden: true,
        component: () => import('@/views/contentCenter/details/detailFromInfoAndData.vue')
      }
    ]
  },
  //消息中心
  {
    path: '/message-center',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'messageCenter',
        component: () => import('@/views/messageCenter/index.vue'),
        hidden: false,
        meta: { title: '消息中心', icon: '' }
      }
    ]
  },
  //内容管理
  {
    path: '/content-manage',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'contentManage',
        component: () => import('@/views/contentManage/index.vue'),
        hidden: true,
        meta: { title: '内容管理', icon: '' }
      },
      {
        path: 'add',
        name: 'addContent',
        hidden: true,
        component: () => import('@/views/contentManage/addContent.vue')
      },
      {
        path: 'edit/:id',
        name: 'editContent',
        hidden: true,
        component: () => import('@/views/contentManage/addContent.vue')
      }
    ]
  },
  //系统首页管理
  {
    path: '/system/system-home-manage',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'systemHomeManage',
        component: () => import('@/views/systemHomeManage/systemIndex.vue'),
        hidden: true,
        meta: { title: '工作台配置', icon: '' }
      }
    ]
  },
  {
    path: '/system/range-auth/:homeId',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'rangeAuth',
        component: () => import('@/views/systemHomeManage/authUser.vue'),
        hidden: true,
        meta: { title: '设置可见范围', activeMenu: '/system/system-home-manage', icon: '' }
      }
    ]
  },
  //报表上架管理
  {
    path: '/marketManage/service-online-manage',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'serviceOnlineManage',
        component: () => import('@/views/marketManage/serviceOnlineManage/index.vue'),
        hidden: true,
        meta: { title: '报表上架管理', icon: '' }
      }
    ]
  },
  //指标卡发布管理
  // {
  //   path: '/marketManage/index-online-manage',
  //   component: Layout,
  //   hidden: true,
  //   children: [
  //     {
  //       path: '',
  //       name: 'indexOnlineManage',
  //       component: () => import('@/views/marketManage/indexOnlineManage/index.vue'),
  //       hidden: true,
  //       meta: { title: '指标卡发布管理', icon: '' }
  //     }
  //   ]
  // },
  //报告上架管理
  {
    path: '/marketManage/report-online-manage',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'reportOnlineManage',
        component: () => import('@/views/marketManage/reportOnlineManage/index.vue'),
        hidden: true,
        meta: { title: '报告上架管理', icon: '' }
      }
    ]
  },
  //个人首页管理
  {
    path: '/system/person-home-manage',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'personHomeManage',
        component: () => import('@/views/systemHomeManage/personIndex.vue'),
        hidden: true,
        meta: { title: '工作台配置', icon: '' }
      }
    ]
  },
  {
    path: '/system/index/add/:type',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'indexAdd',
        component: () => import('@/views/system/defaultconfig/index2.vue'),
        hidden: true,
        meta: { title: '工作台配置', icon: '' }
      }
    ]
  },
  {
    path: '/station-search',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'stationSearch',
        component: () => import('@/views/system/stationSearch/index.vue'),
        hidden: true,
        meta: { title: '全站搜索', icon: '' }
      }
    ]
  },
  {
    path: '/system/index/edit/:type/:id',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'indexEdit',
        component: () => import('@/views/system/defaultconfig/index2.vue'),
        hidden: true,
        meta: { title: '工作台配置', icon: '' }
      }
    ]
  },
  {
    path: '/system/index2view',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'index2view',
        component: () => import('@/views/system/defaultconfig/index2view.vue'),
        hidden: true,
        meta: { title: '工作台配置', icon: '' }
      }
    ]
  },
  {
        path: '/workbenchesIndex',
        name: 'workbenchesIndex',
        component: () => import('@/views/system/workbenches/index2.vue'),
        hidden: true,
        meta: { title: '工作台配置', icon: '' }
      },
  {
    path: '/workbenches',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'workbenches',
        component: () => import('@/views/system/workbenches/workbenchesPage.vue'),
        hidden: true,
        meta: { title: '工作台配置', icon: '' }
      },
      {
        path: 'add/:type',
        name: 'add-workbenches',
        component: () => import('@/views/system/workbenches/index.vue'),
        hidden: true,
        meta: { title: '工作台配置', icon: '' }
      },
      {
        path: 'edit/:type/:id',
        name: 'edit-workbenches',
        component: () => import('@/views/system/workbenches/index.vue'),
        hidden: true,
        meta: { title: '工作台配置', icon: '' }
      },
      
    ]
  },
  //共享列表
  {
    path: '/shareReport',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'shareReport',
        component: () => import('@/views/system/workbenches/shareReport.vue'),
        hidden: true,
        meta: { title: '共享记录', icon: '' }
      }
    ]
  },
  // {
  //   path: '/authDetail',
  //   // component: Layout,
  //   hidden: true,
  //   children: [
  //     {
  //       path: '',
  //       name: 'authDetail',
  //       component: () => import('@/views/authDetail/index.vue'),
  //       hidden: true,
  //       meta: { title: '用户权限详情', icon: '' }
  //     }
  //   ]
  // },
  {
    path: '/authDetail',
    component: () => import('@/views/authDetail/index.vue'),
    hidden: true,
    meta: { title: '用户权限详情', icon: '' }
  },
  //我的收藏
  {
    path: '/collect/myCollect',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'myCollect',
        component: () => import('@/views/myCollect/index.vue'),
        hidden: true,
        meta: { title: '我的收藏', icon: '' }
      }
    ]
  },
  //临时新增报表
  {
    path: '/tmp/sub',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'sub',
        component: () => import('@/views/tmp/index.vue'),
        hidden: true,
        meta: { title: '临时分配', icon: '' }
      }
    ]
  },
  //市场管理
  {
    path: '/market-manage',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'marketManage',
        component: () => import('@/views/marketManage/index.vue'),
        hidden: true,
        meta: { title: '市场管理', icon: '' }
      },
      {
        path: 'add',
        name: 'addMarket',
        hidden: true,
        component: () => import('@/views/marketManage/addMarket.vue')
      },
      {
        path: 'addTjMarket',
        name: 'addTjMarket',
        hidden: true,
        component: () => import('@/views/marketManage/addTjMarket.vue')
      },
      {
        path: 'edit/:id',
        name: 'editMarket',
        hidden: true,
        component: () => import('@/views/marketManage/addMarket.vue')
      },
      {
        //指标配置 新建指标卡
        path: 'dataIndexConfig',
        name: 'dataIndexConfig',
        component: () => import('@/views/dataIndexConfig/index.vue'),
        hidden: true
      }
    ]
  },
  //数据市场
  {
    path: '/data-market',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'DataMarket',
        component: () => import('@/views/dataMarket/index.vue'),
        hidden: true,
        meta: { title: '数据市场', icon: 'icon-dataMarket', showIcon: true }
      }
      /*,
      {
        path: 'detail/:id',
        name: 'marketDetail',
        hidden: true,
        component: () => import('@/views/dataMarket/detail.vue')
      }*/
    ]
  },
  //数据市场
  {
    path: '/data-application',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'dataApplication',
        component: () => import('@/views/dataMarket/dataApplication.vue'),
        hidden: true,
        meta: { title: '数据应用', icon: '' }
      }
      /*,
      {
        path: 'detail/:id',
        name: 'marketDetail',
        hidden: true,
        component: () => import('@/views/dataMarket/detail.vue')
      }*/
    ]
  },
  // 筛选属性管理
  {
    path: '/filter-attr-manage',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'filterAttrManage',
        component: () => import('@/views/filterAttrManage/index.vue'),
        hidden: true,
        meta: { title: '筛选属性管理', icon: '' }
      }
    ]
  },
  {
    path: '/subscription/detail',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'subscripDetail',
        hidden: true,
        component: () => import('@/views/mySubscription/detail.vue')
      }
    ]
  },
  {
    path: '/subscription/report-detail',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'subscripReportDetail',
        hidden: true,
        component: () => import('@/components/dataReport/reportDetail/index.vue')
      }
    ]
  },
  {
    path: '/combinationDetails',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'combinationDetails',
        hidden: true,
        component: () => import('@/views/mySubscription/CombinationDetails.vue')
      }
    ]
  },
  {
    path: '/index/detail',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'indexDetail',
        hidden: true,
        component: () => import('@/views/dataMarket/detail.vue')
      }
    ]
  },
  // {
  //   path: '/redirect-report/:id',
  //   component: Layout,
  //   hidden: true,
  //   children: [
  //     {
  //       path: '',
  //       name: 'redirectReport',
  //       component: () => import('@/views/redirect/detail/index.vue'),
  //       hidden: false
  //     }
  //   ]
  // },
  {
    //首页预览
    path: '/preview',
    component: () => import('@/views/preview.vue'),
    hidden: true
  },
  // {
  //   //报告编辑
  //   path: '/report/:type',
  //   component: Layout,
  //   hidden: true,
  //   children: [
  //     {
  //       path: '',
  //       name: 'reportEdit',
  //       hidden: true,
  //       component: () => import('@/views/report/addReport.vue')
  //     }
  //   ]
  // },
  {
    //报告编辑
    path: '/report/:type',
    component: () => import('@/views/report/addReport.vue'),
    name: 'reportEdit',
    hidden: true,
  },
  // {
  //   // 我的订阅
  //   path: '/my-subscription',
  //   component: Layout,
  //   hidden: true,
  //   children: [
  //     {
  //       path: '',
  //       hidden: true,
  //       component: () => import('@/views/dataReport/index.vue'),
  //       name: 'mySubscription',
  //       meta: { title: '我的订阅', icon: 'icon-collect', showIcon: true }
  //     }
  //   ]
  // },
  {
    path: '/subscription/my-report',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'myReport',
        component: () => import('@/views/dataReport/index.vue'),
        hidden: true,
        meta: { title: '我的订阅', icon: 'icon-collect', showIcon: true }
      },
      {
        path: '/subscription/cyclelist',
        name: 'myReportCycle',
        component: () => import('@/views/dataReport/cycleList.vue'),
        hidden: true
      }
    ]
  },
  // {
  //   path: '/subscription/report',
  //   component: Layout,
  //   hidden: true,
  //   children: [
  //     {
  //       path: '',
  //       name: 'report',
  //       component: () => import('@/views/mySubscription/index.vue'),
  //       hidden: true,
  //       meta: { title: '我的报表', icon: 'icon-collect', showIcon: true }
  //     }
  //   ]
  // },
  {
    path: '/subscription/cycle-list',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'myReportCycle',
        component: () => import('@/views/dataReport/cycleList.vue'),
        hidden: true
      }
    ]
  },
  {
    path: '/indexCardSetting/:type',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'indexCardSetting',
        component: () => import('@/views/indexCard/index.vue'),
        hidden: true
      }
    ]
  },
  {
    path: '/cardCombination',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'cardCombination',
        component: () => import('@/views/indexCard/cardCombination.vue'),
        hidden: true
      }
    ]
  },
  {
    path: '/subscription/redirect-report',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'redirectReport',
        component: () => import('@/views/redirect/detail/yonghongBiDetail.vue'),
        hidden: false
      }
    ]
  },
  {
    //报告预览
    path: '/viewReport/:type',
    component: () => import('@/views/report/viewReport.vue'),
    hidden: true
  },
  {
    //报告全屏预览
    path: '/viewFullReport/:type',
    component: () => import('@/views/report/viewFullReport.vue'),
    hidden: true
  },
  {
    path: '/todo/index',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'todoIndex',
        component: () => import('@/views/todo/index.vue'),
        hidden: false,
        meta: { title: '待办中心', icon: '' }
      }
    ]
  },
  {
    path: '/todo/do',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        name: 'todoDo',
        component: () => import('@/views/todo/do.vue'),
        hidden: false,
        meta: { title: '待办中心', icon: '' }
      }
    ]
  },
  {
    path: '/report/combination-report/:type',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        component: () => import('@/views/system/serviceCombinationManage/addCombination.vue'),
        name: 'addCombination',
        meta: { title: '报表组合管理', activeMenu: '/addCombination', icon: '' }
      }
    ]
  },
  {
    path: '/system/serviceCombinationManage',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        component: () => import('@/views/system/serviceCombinationManage/index.vue'),
        name: 'serviceCombinationManage',
        meta: { title: '报表组合管理', activeMenu: '/serviceCombinationManage', icon: '' }
      }
    ]
  },
  {
    path: '/system/combinationApply',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        component: () => import('@/views/system/serviceCombinationManage/applayIndex.vue'),
        name: 'applayIndex',
        meta: { title: '组合上下架审批', activeMenu: '/serviceCombinationManage', icon: '' }
      }
    ]
  },
  {
    path: '/system/combinationSub',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        component: () => import('@/views/mySubscription/combinationSub.vue'),
        name: 'combinationSub',
        meta: { title: '组合订阅申请', activeMenu: '/serviceCombinationManage', icon: '' }
      }
    ]
  },
  {
    path: '/system/combinationSubBpmDetail',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        component: () => import('@/views/mySubscription/combinationSubBpmDetail.vue'),
        name: 'combinationSubBpmDetail',
        meta: { title: '组合订阅申请', activeMenu: '/serviceCombinationManage', icon: '' }
      }
    ]
  }
];

// 动态路由，基于用户权限动态去加载
export const dynamicRoutes: RouteOption[] = [
  {
    path: '/system/user-auth',
    component: Layout,
    hidden: true,
    permissions: ['system:user:edit'],
    children: [
      {
        path: 'role/:userId(\\d+)',
        component: () => import('@/views/system/user/authRole.vue'),
        name: 'AuthRole',
        meta: { title: '分配角色', activeMenu: '/system/user', icon: '' }
      }
    ]
  },
  {
    path: '/system/role-auth',
    component: Layout,
    hidden: true,
    permissions: ['system:role:edit'],
    children: [
      {
        path: 'user/:roleId(\\d+)',
        component: () => import('@/views/system/role/authUser.vue'),
        name: 'AuthUser',
        meta: { title: '分配用户', activeMenu: '/system/role', icon: '' }
      }
    ]
  },
  {
    path: '/system/role/handle',
    component: Layout,
    hidden: true,
    permissions: ['system:role:edit'],
    children: [
      {
        path: 'add',
        component: () => import('@/views/system/role/addAndEdit.vue'),
        name: 'AddRole',
        meta: { title: '新增角色', activeMenu: '/system/role', icon: '' }
      },
      {
        path: 'edit/:id',
        component: () => import('@/views/system/role/addAndEdit.vue'),
        name: 'EditRole',
        meta: { title: '修复角色', activeMenu: '/system/role', icon: '' }
      }
    ]
  },
  {
    path: '/system/dict-data/index/:id',
    component: Layout,
    hidden: true,
    permissions: ['system:dict:list'],
    children: [
      {
        path: '',
        component: () => import('@/views/system/dict/data.vue'),
        name: 'Data',
        meta: { title: '字典数据', activeMenu: '/system/dict', icon: '' }
      }
    ]
  },
  {
    path: '/system/service-manage',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        component: () => import('@/views/system/serviceManage/index.vue'),
        name: 'Data',
        meta: { title: '天玑报表发布管理', activeMenu: '/system/serviceManage', icon: '' }
      }
    ]
  },
  {
    path: '/system/oss-config',
    component: Layout,
    hidden: true,
    permissions: ['system:oss:list'],
    children: [
      {
        path: 'index',
        component: () => import('@/views/system/oss/config.vue'),
        name: 'OssConfig',
        meta: { title: '配置管理', activeMenu: '/system/oss', icon: '' }
      }
    ]
  }
];

/**
 * 创建路由
 */
const router = createRouter({
  history: createWebHistory(import.meta.env.VITE_APP_CONTEXT_PATH),
  routes: constantRoutes,
  // 刷新时，滚动条位置还原
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition;
    } else {
      return { top: 0 };
    }
  }
});

router.beforeEach((to, from, next) => {
  if(!to.fullPath.startsWith('/login') && !from.fullPath.startsWith('/login') && from.fullPath !== '/' && to.fullPath !== '/'){
    // addPageStatistics({
    //   url:to.fullPath
    // })
  }
  next()
})

export default router;
