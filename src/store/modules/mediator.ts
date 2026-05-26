// mediator.ts
export interface MediatorProps {
  uuid?: number;
  publish?: (topic: string, ...args: unknown[]) => void;
  subscribe?: (topic: string, callback: (...args: unknown[]) => void) => void;
}
const mediator = (function () {
  let topics = [] as any, /**订阅主题列表，键为主题名，值为订阅者对象数组*/
    uuid = 0;
  function subscribe(topic: string, callback: (...args: unknown[]) => void) {
    uuid++;
    topics[topic] = topics[topic]
      ? [...topics[topic], { callback, uuid }]
      : [{ callback, uuid }];
  }
  function publish(topic: string, ...args: unknown[]) {
    if (topics[topic]) {
      topics[topic].map((item:any) => item.callback(...args)); /**遍历执行订阅者的回调函数，item包含callback和uuid属性*/
    }
  }
  return {
    install: function (obj: MediatorProps) {
      obj.uuid = uuid;
      obj.publish = publish;
      obj.subscribe = subscribe;
      return obj;
    },
  };
})();
export default mediator;
