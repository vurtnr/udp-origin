/* eslint-disable */

import { onMounted, Ref } from 'vue'

/**
 * MSE（Media Source Extensions）媒体源扩展支持处理
 * 用于支持HLS和FLV等流媒体格式的播放
 * @param src - 媒体资源地址
 * @param videoRef - 视频元素引用
 */
export default (
  src: string,
  videoRef: Ref<HTMLVideoElement | undefined>,
) => {
  // 在组件挂载后初始化媒体源扩展支持
  onMounted(() => {
    // 检查视频引用是否存在
    if (!videoRef.value) return

    // 检测媒体类型：normal（普通）、hls（HLS流）、flv（FLV流）
    let type = 'normal'
    // 检查是否为HLS格式（.m3u8）
    if (/m3u8(#|\?|$)/i.exec(src)) type = 'hls'
    // 检查是否为FLV格式（.flv）
    else if (/.flv(#|\?|$)/i.exec(src)) type = 'flv'

    // 如果是HLS格式但浏览器原生支持HLS，则降级为普通播放
    if (videoRef.value && type === 'hls' && (videoRef.value.canPlayType('application/x-mpegURL') || videoRef.value.canPlayType('application/vnd.apple.mpegURL'))) {
      type = 'normal'
    }

    // 处理HLS格式流媒体
    if (type === 'hls') {
      // 从全局对象获取Hls.js库
      const Hls = (window as any).Hls
      
      // 检查浏览器是否支持Hls.js
      if (Hls && Hls.isSupported()) {
        // 创建HLS实例
        const hls = new Hls()
        // 加载媒体源
        hls.loadSource(src)
        // 绑定到视频元素
        hls.attachMedia(videoRef.value)
      }
    }
    // 处理FLV格式流媒体
    else if (type === 'flv') {
      // 从全局对象获取flv.js库
      const flvjs = (window as any).flvjs
      // 检查浏览器是否支持flv.js
      if (flvjs && flvjs.isSupported()) {
        // 创建FLV播放器实例
        const flvPlayer = flvjs.createPlayer({
          type: 'flv',
          url: src,
        })
        // 绑定到视频元素
        flvPlayer.attachMediaElement(videoRef.value)
        // 开始加载媒体
        flvPlayer.load()
      }
    }
  })
}