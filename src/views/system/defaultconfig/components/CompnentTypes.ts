import { Component } from 'vue';

/**
 * 组件类型定义文件
 * @description 该文件定义了系统中所有组件相关的TypeScript类型接口
 * @description 用于确保组件数据的类型安全、一致性和可维护性
 * @description 为前端组件开发提供完整的类型支持，减少运行时错误
 * @author 系统自动生成
 * @date 2024年
 * 
 * 类型系统说明：
 * 1. 组件基本信息：定义单个组件的基础属性和状态信息
 * 2. 操作类型：定义组件操作相关的属性和状态
 * 3. 数据源类型：定义组件渲染所需的数据结构
 * 4. 模板类型：定义模板的基础属性和配置信息
 * 5. 文件类型：定义图片文件等资源的类型结构
 * 6. 业务类型：定义业务数据和关联关系的类型
 * 7. 提交类型：定义配置提交时的完整数据结构
 * 
 * 使用场景：
 * - Vue组件Props和Emits的类型定义
 * - API接口返回数据的类型约束
 * - 表单验证和数据处理的类型安全
 * - 组件间数据传递的类型保证
 */

// ====================================================================
// Vue组件相关类型导入 (Vue Component Related Type Imports)
// ====================================================================
import { Component } from 'vue'; // Vue组件实例类型，用于组件相关类型定义

// ====================================================================
// 组件基础信息类型 (Component Basic Information Types)
// ====================================================================

/**
 * 组件基本信息接口
 * @description 定义单个组件的基础属性和状态信息
 * @description 用于组件的显示、交互和状态管理
 */
export interface COMPNENT_TYPE {
  alt: string;        // 组件的替代文本，用于无障碍访问和图片无法显示时的替代内容
  icon: string;       // 组件默认状态显示的图标名称或路径地址
  activeIcon: string; // 组件激活状态显示的图标名称或路径地址
  name: string;       // 组件的名称标识，用于组件识别和分类
  active: boolean;    // 组件当前是否为激活状态，true表示激活，false表示未激活
  
  // 扩展字段说明：
  // - alt: 应提供有意义的描述性文本，支持屏幕阅读器
  // - icon: 可以是图标组件名称、图标字体类名或图片路径
  // - activeIcon: 激活状态的图标，通常与默认图标在视觉上有所区分
  // - name: 组件的唯一标识符，应避免重复
  // - active: 布尔值，用于控制组件的激活状态和样式显示
}

// ====================================================================
// 操作类型定义 (Operation Type Definitions)
// ====================================================================

/**
 * 操作类型接口
 * @description 定义组件操作相关的属性和状态
 * @description 用于操作按钮、下拉菜单等交互元素的状态管理
 */
export interface OPERATE_TYPE {
  alt: string;        // 操作的替代文本描述，用于无障碍访问和操作说明
  icon: string;       // 操作按钮默认状态图标，支持图标组件、字体图标或图片路径
  activeIcon: string; // 操作按钮激活状态图标，表示操作已被选中的状态
  name: string;       // 操作名称，用于标识操作类型和显示操作文本
  active: boolean;    // 操作是否处于激活状态，控制操作的可用性和视觉反馈
  
  // 扩展字段说明：
  // - alt: 应简洁明了地描述操作的功能和目的
  // - icon: 操作按钮的默认视觉标识，可以是各种图标格式
  // - activeIcon: 表示操作被选中或激活时的视觉状态
  // - name: 操作的用户友好名称，显示在界面上供用户理解
  // - active: 布尔值，控制操作的激活状态和响应逻辑
}

// ====================================================================
// 组件数据源类型 (Component Data Source Types)
// ====================================================================

/**
 * 组件数据源接口
 * @description 定义组件渲染所需的数据结构
 * @description 主要用于活动、新闻、报表等内容的展示组件
 */
export interface COMPONENT_SOURCEDATA {
  actAbstract: string;    // 活动摘要信息，简要描述活动内容，支持HTML格式
  actId: string;         // 活动唯一标识ID，用于数据库查询和关联操作
  actSubTitle: string;   // 活动副标题，补充主要标题的额外信息
  actTitle: string;      // 活动主标题，显示的主要内容标题
  imgFileUrl: string;    // 图片文件访问URL地址，支持本地路径或CDN地址
  ord: string | number;  // 排序权重值，用于内容列表的排序显示
  reportId: string;      // 报表或报告ID，关联相关的数据报表
  termUserName: string;  // 终端用户名称，表示内容的创建者或责任人
  
  // 扩展字段说明：
  // - actAbstract: 可以包含富文本内容，建议限制长度避免布局问题
  // - actId: 应确保唯一性，通常使用UUID或数据库自增ID
  // - actSubTitle: 用于补充主标题，提供更多上下文信息
  // - actTitle: 应简洁明了，长度建议不超过50个字符
  // - imgFileUrl: 支持多种图片格式，建议使用WebP或JPEG格式优化加载速度
  // - ord: 数值越大排序越靠前，支持小数实现精确排序
  // - reportId: 用于关联具体的报表数据，支持报表的动态加载
  // - termUserName: 表示内容的责任主体，支持权限控制和数据追踪
}

// ====================================================================
// 模板类型定义 (Template Type Definitions)
// ====================================================================

/**
 * 模板前端类型接口
 * @description 定义模板和组件的关联关系及数据结构
 * @description 用于管理不同类型的模板配置和业务数据关联
 */
export interface TEMPLATES_FRONT_TYPE {
  // 以签名名称作为键，存储对应的模板配置
  // 签名名称作为唯一标识符，用于模板的分类和管理
  [signName: string]: {
    // 模板配置数组，支持同一签名下的多个模板变体
    templates: {
      dictCode?: string | number;  // 字典编码，用于标识模板类型和进行分类管理
      dictLabel?: string;          // 字典标签，显示模板名称和描述信息
      displayComp?: any;           // 显示组件，支持Vue组件、字符串类型或组件配置对象
      tpBusinessDataRefs?: COMPONENT_SOURCEDATA[]; // 关联的业务数据引用列表
      
      // 扩展字段说明：
      // - dictCode: 应与后端字典表保持一致，支持数字和字符串类型
      // - dictLabel: 模板的用户友好显示名称，支持多语言
      // - displayComp: 可以是组件名称、组件对象或JSON配置
      // - tpBusinessDataRefs: 关联的具体业务数据，支持动态数据绑定
    }[];
  };
}

/**
 * 模板类型接口
 * @description 定义模板的基础属性和配置信息
 * @description 与后端字典表结构保持一致，支持模板的完整生命周期管理
 */
export interface TMPLATE_TYPE {
  createTime: string;       // 模板创建时间，格式为YYYY-MM-DD HH:mm:ss，支持时区转换
  cssClass: string;         // CSS类名，用于自定义样式，支持多个类名组合
  dictCode: number | string; // 字典编码，唯一标识模板，与后端数据保持一致
  dictLabel: string;        // 字典标签，模板显示名称，支持多语言和富文本
  dictSort: number | string; // 字典排序值，控制显示顺序，数值越小排序越靠前
  dictType: string;         // 字典类型，标识模板所属分类，支持多级分类
  dictValue: string;        // 字典值，模板的实际存储值，通常与dictCode相关
  isDefault: string;        // 是否为默认模板 ('Y' 表示是，'N' 表示否)
  listClass: string;        // 列表显示样式类，控制模板在列表中的显示效果
  remark: string;           // 备注信息，模板的详细说明和使用指南
  status: string;           // 模板状态 ('1' 表示启用，'0' 表示禁用)
  
  // 扩展字段说明：
  // - createTime: 支持时间戳和格式化字符串，建议统一使用ISO 8601格式
  // - cssClass: 支持CSS模块、BEM命名规范和自定义样式类
  // - dictCode: 应确保在相同dictType下的唯一性
  // - dictLabel: 显示优先级高于dictValue，用户界面主要显示此字段
  // - dictSort: 支持小数实现精确排序，相同值时按创建时间排序
  // - dictType: 支持多级分类，格式如：parent_type/child_type
  // - dictValue: 实际存储的值，可能与显示标签不同
  // - isDefault: Y表示系统默认模板，N表示用户自定义模板
  // - listClass: 控制模板列表项的视觉效果
  // - remark: 支持Markdown格式，提供详细的使用说明
  // - status: 禁用状态的模板不参与业务逻辑，但保留历史数据
}

// ====================================================================
// 文件类型定义 (File Type Definitions)
// ====================================================================

/**
 * 图片文件接口
 * @description 定义图片文件的基本信息和属性
 * @description 用于轮播图、图片展示等组件的文件管理
 */
export interface IMGFILE_TYPE {
  redirectUrl: string; // 点击图片后的跳转链接地址，支持相对路径和绝对路径
  ord: string;         // 图片在列表中的排序权重，数值越大排序越靠前
  ossId: string;       // OSS对象存储服务中的文件ID，用于文件管理和访问控制
  fileName: string;    // 图片文件名，支持中文和特殊字符，建议使用英文命名
  fileUrl: string;     // 图片文件访问URL地址，支持CDN加速和图片压缩
  title: string;       // 图片标题，用于SEO优化和用户界面显示
  remark: string;      // 图片备注或描述信息，支持富文本格式
  
  // 扩展字段说明：
  // - redirectUrl: 支持内部路由和外部链接，建议添加nofollow属性
  // - ord: 支持小数实现精确排序，建议使用10的倍数便于后续调整
  // - ossId: 与云存储服务集成，支持图片的动态处理和CDN分发
  // - fileName: 建议使用UUID或时间戳命名，避免文件名冲突
  // - fileUrl: 支持多种图片格式，建议使用WebP格式优化加载性能
  // - title: 建议简洁明了，长度控制在30个字符以内
  // - remark: 可以包含图片的详细描述、使用说明等额外信息
}

// ====================================================================
// 业务数据类型 (Business Data Types)
// ====================================================================

/**
 * 签名标签接口
 * @description 定义标签签名和关联数据的关系
 * @description 用于管理模板与业务数据的关联关系
 */
export interface SIGNLABLES_TYPE {
  signName: string;               // 标签签名名称，模板的唯一标识符
  tpBusinessDataRefs: TPBUSINESSDATA_TYPE[]; // 关联的业务数据引用列表
  
  // 扩展字段说明：
  // - signName: 应具有业务意义，支持中文和特殊字符，建议使用驼峰命名
  // - tpBusinessDataRefs: 支持一个签名关联多个业务数据，实现复杂的数据关系
}

/**
 * 业务数据接口
 * @description 定义业务数据的基本属性和关联信息
 * @description 用于模板与具体业务内容的绑定
 */
export interface TPBUSINESSDATA_TYPE {
  tmpId: number | string;     // 模板ID，关联的模板唯一标识符
  busArticleId: number | string; // 业务文章ID，关联的具体业务内容标识
  ord: string;                // 排序权重值，控制业务数据在模板中的显示顺序
  
  // 扩展字段说明：
  // - tmpId: 应与TMPLATE_TYPE中的dictCode保持一致，建立模板关联
  // - busArticleId: 关联具体的业务文章或内容，支持内容管理系统
  // - ord: 支持同一模板下多个业务数据的排序，数值越大越靠前
}

// ====================================================================
// 提交信息类型 (Submit Information Types)
// ====================================================================

/**
 * 提交信息接口
 * @description 定义配置提交时的完整数据结构
 * @description 用于表单提交、配置保存等操作的完整数据模型
 */
export interface SUBMIT_INFO {
  id?: number | string;              // 配置记录ID（可选），用于更新操作时标识具体记录
  cpStatus?: string;                 // 配置发布状态（可选），'draft'草稿，'published'已发布
  optType?: string | number;         // 操作类型标识（可选），用于区分不同的操作类型
  publishTime?: string;              // 发布时间（可选），格式为YYYY-MM-DD HH:mm:ss
  carouselType: string;              // 轮播图类型（必填），标识轮播图的展示模式
  timeInterval: string;              // 时间间隔设置（必填），控制自动切换的时间间隔
  imgFileRefs: IMGFILE_TYPE[];       // 关联的图片文件列表（必填），轮播图显示的图片资源
  signLabels: SIGNLABLES_TYPE[];     // 关联的签名标签列表（必填），模板配置的业务数据
  
  // 扩展字段说明：
  // - id: 新增操作时可以为空，更新操作时必须提供
  // - cpStatus: 支持草稿和发布两种状态，影响配置的生效范围
  // - optType: 可以是字符串标识符或数字枚举值，用于权限控制和操作审计
  // - publishTime: 支持定时发布功能，可以是未来的时间点
  // - carouselType: 应与模板系统保持一致，支持多种轮播模式
  // - timeInterval: 单位为毫秒，建议设置合理范围避免用户操作干扰
  // - imgFileRefs: 至少需要一张图片，支持多张图片的轮播展示
  // - signLabels: 支持复杂的业务数据关联，可以包含多个标签和关联数据
  
  // 使用示例：
  // const configData: SUBMIT_INFO = {
  //   carouselType: 'image',
  //   timeInterval: '5000',
  //   imgFileRefs: [...],
  //   signLabels: [...]
  // };
}