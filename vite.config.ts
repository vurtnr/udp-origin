import { UserConfig, ConfigEnv, loadEnv, defineConfig } from 'vite';

import createPlugins from './vite/plugins';
import path from 'path';
import { resolve } from 'path';
import { visualizer } from 'rollup-plugin-visualizer';

export default defineConfig(({ mode, command }: ConfigEnv): UserConfig => {
  // 根据当前工作目录中的 `mode` 加载 .env 文件
  // 设置第三个参数为 '' 来加载所有环境变量，而不管是否有 `VITE_` 前缀。
  const env = loadEnv(mode, process.cwd());
  return {
    // 部署生产环境和开发环境下的URL。
    // 默认情况下，vite 会假设你的应用是被部署在一个域名的根路径上
    // 例如 https://www.ruoyi.vip/。如果应用被部署在一个子路径上，你就需要用这个选项指定这个子路径。例如，如果你的应用被部署在 https://www.ruoyi.vip/admin/，则设置 baseUrl 为 /admin/。
    base: env.VITE_APP_CONTEXT_PATH,
    esbuild: {
      drop: ['console', 'debugger'],
    },
    build: {
      modulePreload: false,
      cssCodeSplit: false,
      minify: 'terser', // 必须开，否则自动导入会乱打包
      rollupOptions: {
        treeshake: {
          moduleSideEffects: true,
          propertyReadSideEffects: true
        },
        input: {
          main: resolve(__dirname, 'index.html'),
          login: resolve(__dirname, 'ssoLogin.html'),
          logout: resolve(__dirname, 'ssoLogout.html')
        },
        output: {
          reuseExistingChunk: true, // 处理chunk重复打包问题
          manualChunks: (id) => {
            // 大型UI组件库
            if (/node_modules\/element-plus/.test(id)) return 'chunk-element-plus';
            if (/node_modules\/ant-design-vue/.test(id)) return 'chunk-antdv';

            // 可视化/图表类
            if (/node_modules\/echarts/.test(id)) return 'chunk-echarts';
            if (/node_modules\/@antv\/x6/.test(id)) return 'chunk-x6'; // 流程图库体积大

            // 编辑器类（体积超大，单独拆分）
            if (/node_modules\/tinymce/.test(id)) return 'chunk-tinymce';
            if (/node_modules\/codemirror/.test(id)) return 'chunk-codemirror'; // 代码编辑器
            if (/node_modules\/prosemirror/.test(id)) return 'chunk-prosemirror'; // 富文本相关

            // 工具类/核心依赖
            if (/node_modules\/lodash/.test(id)) return 'chunk-lodash';
            if (/node_modules\/axios/.test(id)) return 'chunk-axios';
            if (/node_modules\/pinia/.test(id)) return 'chunk-pinia';
            if (/node_modules\/vue-router/.test(id)) return 'chunk-vue-router';

            // 文档/文件处理类
            if (/node_modules\/jspdf/.test(id)) return 'chunk-jspdf';
            if (/node_modules\/html2pdf.js/.test(id)) return 'chunk-html2pdf';
            if (/node_modules\/pptxgenjs/.test(id)) return 'chunk-pptxgenjs'; // ppt生成

            // 其他大型依赖
            if (/node_modules\/swiper/.test(id)) return 'chunk-swiper'; // 轮播图
            if (/node_modules\/sortablejs/.test(id)) return 'chunk-sortablejs'; // 拖拽排序
            if (/node_modules\/crypto-js/.test(id)) return 'chunk-crypto-js'; // 加密

            // 基础框架（vue核心单独拆）
            if (/node_modules\/vue/.test(id)) return 'chunk-vue';

            // 剩余node_modules拆分为通用vendors（进一步拆分可按业务/功能分组）
            if (id.includes('node_modules/')) {
              // 可选：把小而杂的依赖再拆分为2-3个批次（避免单个vendors过大）
              const vendors = [
                // 批次1：国际化/工具类小依赖
                'vue-i18n', 'js-cookie', 'mitt', 'nanoid', 'nprogress', 'tinycolor2',
                // 批次2：文件处理/转换类
                'file-saver', 'html-to-image', 'html2canvas', 'svg-pathdata',
                // 批次3：其他小依赖
                'await-to-js', 'clipboard', 'dexie', 'driver.js', 'fuse.js', 'path-browserify'
              ];
              const matchVendor = vendors.find(v => id.includes(`node_modules/${v}`));
              if (matchVendor) return 'chunk-vendors-small';
              return 'chunk-vendors-common';
            }
          },
          entryFileNames: 'assets/[name]-[hash].js',
          chunkFileNames: 'assets/[name]-[hash].js',
        },
        
      },
      chunkSizeWarningLimit: 800,
      sourcemap: false, // 生产环境需要调试需设置为true
      outDir: './dist/udp-platform-web'
    },
    resolve: {
      alias: {
        '~': path.resolve(__dirname, './'),
        '@': path.resolve(__dirname, './src'),
        'vue-i18n': 'vue-i18n/dist/vue-i18n.cjs.js',
      },
      extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json', '.vue']
    },
    // https://cn.vitejs.dev/config/#resolve-extensions
    plugins: [
      ...createPlugins(env, command === 'build'),
      // command === 'build' && visualizer({ emitFile: false, filename: 'stats.html', open: true, gzipSize: true, brotliSize: true, template: 'treemap' }) 
    ].filter(Boolean),
    server: {
      host: '0.0.0.0',
      port: Number(env.VITE_APP_PORT),
      open: true,
      proxy: {
        [env.VITE_APP_BASE_API]: {
          target: env.VITE_PROXY_TARGET,
          changeOrigin: true,
          rewrite: (path) => path.replace(new RegExp('^' + env.VITE_APP_BASE_API), '')
        },
        /*
          '/dev-api': {
            target: https://dap-test.longi.com,
          }
        */
      }
    },
    css: {
      preprocessorOptions: {
        scss: {
          silenceDeprecations: ['import', 'legacy-js-api'],
          additionalData: `
          @import '@/assets/styles/report/variable.scss';
          @import '@/assets/styles/report/mixin.scss';
        `,
          javascriptEnabled: true
        }
      },
      postcss: {
        plugins: [
          {
            postcssPlugin: 'internal:charset-removal',
            AtRule: {
              charset: (atRule) => {
                if (atRule.name === 'charset') {
                  atRule.remove();
                }
              }
            }
          }
        ]
      },
      loaderOptions: {
        sass: {
          sassOptions: {
            outputStyle: 'expanded'
          }
        }
      }
    },

    // 预编译
    optimizeDeps: {
      include: [
        'vue',
        'vue-router',
        'pinia',
        'axios',
        '@vueuse/core',
        'path-to-regexp',
        'echarts',
        '@wangeditor/editor',
        '@wangeditor/editor-for-vue',
        'vue-i18n',
        '@vueup/vue-quill',
        '@iconify/iconify',
        'element-plus/es/components/form/style/css',
        'element-plus/es/components/form-item/style/css',
        'element-plus/es/components/button/style/css',
        'element-plus/es/components/input/style/css',
        'element-plus/es/components/input-number/style/css',
        'element-plus/es/components/switch/style/css',
        'element-plus/es/components/upload/style/css',
        'element-plus/es/components/menu/style/css',
        'element-plus/es/components/col/style/css',
        'element-plus/es/components/icon/style/css',
        'element-plus/es/components/row/style/css',
        'element-plus/es/components/tag/style/css',
        'element-plus/es/components/dialog/style/css',
        'element-plus/es/components/loading/style/css',
        'element-plus/es/components/radio/style/css',
        'element-plus/es/components/radio-group/style/css',
        'element-plus/es/components/popover/style/css',
        'element-plus/es/components/scrollbar/style/css',
        'element-plus/es/components/tooltip/style/css',
        'element-plus/es/components/dropdown/style/css',
        'element-plus/es/components/dropdown-menu/style/css',
        'element-plus/es/components/dropdown-item/style/css',
        'element-plus/es/components/sub-menu/style/css',
        'element-plus/es/components/menu-item/style/css',
        'element-plus/es/components/divider/style/css',
        'element-plus/es/components/card/style/css',
        'element-plus/es/components/link/style/css',
        'element-plus/es/components/breadcrumb/style/css',
        'element-plus/es/components/breadcrumb-item/style/css',
        'element-plus/es/components/table/style/css',
        'element-plus/es/components/tree-select/style/css',
        'element-plus/es/components/table-column/style/css',
        'element-plus/es/components/select/style/css',
        'element-plus/es/components/option/style/css',
        'element-plus/es/components/pagination/style/css',
        'element-plus/es/components/tree/style/css',
        'element-plus/es/components/alert/style/css',
        'element-plus/es/components/checkbox/style/css',
        'element-plus/es/components/date-picker/style/css',
        'element-plus/es/components/transfer/style/css',
        'element-plus/es/components/tabs/style/css',
        'element-plus/es/components/image/style/css',
        'element-plus/es/components/tab-pane/style/css'
      ]
    }
  };
});
