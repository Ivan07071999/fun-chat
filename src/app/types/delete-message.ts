import type { IBaseMessage } from "./base-interface";
export interface IMessageDeleteRequest
  extends IBaseMessage<{
    message: {
      id: string;
    };
  }> {
  type: 'MSG_DELETE';
}

export interface IMessageDeleteResponse
  extends IBaseMessage<{
    message: {
      id: string;
      status: {
        isDeleted: boolean;
      };
    };
  }> {
  type: 'MSG_DELETE';
}

export interface IMessageDeleteNotification
  extends IBaseMessage<{
    message: {
      id: string;
      status: {
        isDeleted: boolean;
      };
    };
  }> {
  type: 'MSG_DELETE';
}
