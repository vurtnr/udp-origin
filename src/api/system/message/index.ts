import request from '@/utils/request';
import { AxiosPromise } from 'axios';
import { MessageVO, MessageQuery } from './types';

// 查询消息列表 any为方法
export function getMsgList(query: MessageQuery): AxiosPromise<MessageVO[]> {
  return new Promise((resolve: any, reject: any): any => {
    /** 
     * resolve - Promise resolve函数，参数为消息列表数组
     * reject - Promise reject函数，参数为错误信息
     * @returns any - Promise执行结果
     */
    const result = [
      {
        msgId: 'M001',
        msgType: '1', // 1常规消息,  2审批消息， 3警告消息
        msgStatus: '1', // 0 已读，1未读
        msgTitle: '这是消息一以及其他消息1'
      },
      {
        msgId: 'M002',
        msgType: '2',
        msgStatus: '1',
        msgTitle: '这是消息一以及其他消息2'
      },
      {
        msgId: 'M003',
        msgType: '3',
        msgStatus: '0',
        msgTitle: '这是消息一以及其他消息3'
      },
      {
        msgId: 'M004',
        msgType: '1',
        msgStatus: '1',
        msgTitle: '这是消息一以及其他消息4'
      }
    ];
    resolve(result);
  });
  return request({
    url: '/system/message/list',
    method: 'get'
  });
}
