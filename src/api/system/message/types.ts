export interface MessageVO {
  msgId: string;
  msgType: string; // 1常规消息,  2审批消息， 3警告消息
  msgStatus: string; // 0已读，1未读
  msgTitle: string;
}

export interface MessageQuery {
  msgStatus: string;
  pageSize: string | number;
  pageNum: string | number;
}
