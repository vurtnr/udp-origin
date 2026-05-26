/* eslint-disable */

import { onMounted, Ref } from 'vue'

// 媒体源扩展(MSE)处理函数 - 支持多种视频格式的播放
export default (
  src: string,                          // 视频源文件地址
  videoRef: Ref<HTMLVideoElement | undefined>,  // 视频元素的引用
) => {
  onMounted(() => {
    if (!videoRef.value) return

    // 检测视频格式类型 - normal、hls(m3u8)、flv
    let type = 'normal'
    if (/m3u8(#|\?|$)/i.exec(src)) type = 'hls'              // 检测是否为HLS流媒体格式
    else if (/.flv(#|\?|$)/i.exec(src)) type = 'flv'        // 检测是否为FLV格式

    // HLS格式兼容性检查 - 如果浏览器原生支持HLS则使用normal类型
    if (videoRef.value && type === 'hls' && (videoRef.value.canPlayType('application/x-mpegURL') || videoRef.value.canPlayType('application/vnd.apple.mpegURL'))) {
      type = 'normal'
    }

    // 处理HLS格式视频 - 使用Hls.js库
    if (type === 'hls') {
      const Hls = (window as any).Hls
      
      // 检查Hls.js库是否加载且支持当前浏览器
      if (Hls && Hls.isSupported()) {
        const hls = new Hls()
        hls.loadSource(src)                   // 加载视频源
        hls.attachMedia(videoRef.value)       // 绑定到HTML5视频元素
      }
    }
    // 处理FLV格式视频 - 使用flv.js库
    else if (type === 'flv') {
      const flvjs = (window as any).flvjs
      // 检查flv.js库是否加载且支持当前浏览器
      if (flvjs && flvjs.isSupported()) {
        const flvPlayer = flvjs.createPlayer({
          type: 'flv',                       // 指定视频格式为FLV
          url: src,                          // 视频源地址
        })
        flvPlayer.attachMediaElement(videoRef.value)  // 绑定到HTML5视频元素
        flvPlayer.load()                     // 开始加载视频
      }
    }
  })
}