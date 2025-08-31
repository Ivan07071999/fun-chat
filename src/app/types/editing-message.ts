import type { IBaseMessage } from "./base-interface";
export interface IMessageEditRequest
  extends IBaseMessage<{
    message: {
      id: string;
      text: string;
    };
  }> {
  type: 'MSG_EDIT';
}

export interface IMessageEditResponse
  extends IBaseMessage<{
    message: {
      id: string;
      text: string;
      status: {
        isEdited: boolean;
      };
    };
  }> {
  type: 'MSG_EDIT';
}

export interface IMessageEditNotification
  extends IBaseMessage<{
    message: {
      id: string;
      text: string;
      status: {
        isEdited: boolean;
      };
    };
  }> {
  type: 'MSG_EDIT';
}
