import { setToken, getToken } from '@/utils/auth';
import axios from 'axios';
//!!!! 测试地址: http://localhost/trinasolaronestopweb/index?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJsb2dpblR5cGUiOiJsb2dpbiIsImxvZ2luSWQiOiJzeXNfdXNlcjoxIiwicm5TdHIiOiJVSllSNVcwV2lQbzRNam5Eb2Q3SFhCOTE3NXBkM2FVdiIsInRlbmFudElkIjoiMDAwMDAwIiwidXNlcklkIjoxLCJ0ZW5hbnROYW1lIjoiWFhY5pyJ6ZmQ5YWs5Y-4In0.QSnudzlpD9-BrlaVWSN-_rd_vAJAC-18Joyhc-mT0ZI
//
// 如果链接来源OA
if (import.meta.env.VITE_APP_FROM_OA === 'true') {
  const getTokenValue = getUrlParams(window.location.href, 'token');
  // 如获取到token值
  if (getTokenValue) {
    console.log('单点模式->登入:', import.meta.env.VITE_APP_CONTEXT_PATH + 'ssoLogin.html');
    setToken(getTokenValue);
    // 确定token被缓存并且跳转的页面是首页
    if (getToken() && window.location.href.indexOf('/trinasolaronestopweb/index?token=') !== -1) {
      const unParamsUrl = delUrlParam('token');
      window.location.replace(unParamsUrl);
    }
  }
} else {
  console.log('普通模式->登入:', import.meta.env.VITE_APP_CONTEXT_PATH + 'login?redirect=/index');
  const bc = new BroadcastChannel('token_channel');
  window.windowId = new Date().getTime();
  // 判断是否是子窗口 由于使用了useSessionStorage导致新增窗口无法获取token 这里从其他窗口获取token
  // if (!window.opener) {
  //   bc.postMessage({ type: 'get_token', data: { windowId: window.windowId } });
  // }
  // 接收消息
  //   bc.onmessage =   async(event) => {
  //     let eventData = event.data;
  //     if (eventData.type === 'get_token' && eventData.data.windowId !== window.windowId) {
  //       bc.postMessage({ type: 'send_token', data: { windowId: window.windowId, token: getToken() } });
  //     }
  //     if (eventData.type === 'send_token' && eventData.data.windowId !== window.windowId) {
  // /*      if (eventData.data.token && await checkToken(eventData.data.token)) {
  //         console.log('从别的标签拿到token:'+eventData.data.token)
  //         setToken(eventData.data.token);
  //       }*/

  //       if (eventData.data.token) {
  //         console.log('从别的标签拿到token:'+eventData.data.token)
  //         setToken(eventData.data.token);
  //       }

  //     }
  //   };
}
// 获取url中指定的参数
function getUrlParams(url, key) {
  let urlStr = url.split('?')[1];
  const urlSearchParams = new URLSearchParams(urlStr);
  const result = Object.fromEntries(urlSearchParams.entries());
  return result[key];
}

// 删除url中指定参数
function delUrlParam(paramKey) {
  var url = window.location.href; //页面url
  var urlParam = window.location.search.substring(1); //页面参数
  var beforeUrl = url.substring(0, url.indexOf('?')); //页面主地址（参数之前地址）
  var nextUrl = '';
  var arr = [];
  if (urlParam != '') {
    var urlParamArr = urlParam.split('&'); //将参数按照&符分成数组
    for (var i = 0; i < urlParamArr.length; i++) {
      var paramArr = urlParamArr[i].split('='); //将参数键，值拆开
      //如果键雨要删除的不一致，则加入到参数中
      if (paramArr[0] != paramKey) {
        arr.push(urlParamArr[i]);
      }
    }
  }
  if (arr.length > 0) {
    nextUrl = '?' + arr.join('&');
  }
  url = beforeUrl + nextUrl;
  return url;
}
