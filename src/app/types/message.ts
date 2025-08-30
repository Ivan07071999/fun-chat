import type { IBaseMessage } from './base-interface';
// Сообщения
export interface IMessage {
  id: string;
  from: string;
  to: string;
  text: string;
  datetime: number;
  status: {
    isDelivered: boolean;
    isReaded: boolean;
    isEdited: boolean;
  };
}

// Отправка сообщения
export interface IMessageSendRequest
  extends IBaseMessage<{
    message: {
      to: string;
      text: string;
    };
  }> {
  type: 'MSG_SEND';
}

export interface IMessageSendResponse
  extends IBaseMessage<{
    message: IMessage;
  }> {
  type: 'MSG_SEND';
}

// Получение сообщения от пользователя
export interface IMessageFromUserRequest
  extends IBaseMessage<{
    messages(argument0: string, messages: IMessage[]): unknown;
    user: {
      login: string;
    };
  }> {
  type: 'MSG_FROM_USER';
}

export interface IMessageFromUserResponse
  extends IBaseMessage<{
    messages: IMessage[];
  }> {
  type: 'MSG_FROM_USER';
}

// Уведомление о получении сообщения
export interface IMessageReceivedMessage
  extends IBaseMessage<{
    message: IMessage;
  }> {
  type: 'MSG_RECEIVED';
}

// Изменение статуса прочтения
export interface IMessageReadRequest
  extends IBaseMessage<{
    message: {
      id: string;
    };
  }> {
  type: 'MSG_READ';
}

export interface IMessageReadResponse
  extends IBaseMessage<{
    message: {
      id: string;
      status: {
        isReaded: boolean;
      };
    };
  }> {
  type: 'MSG_READ';
}

export interface IMessageReadNotification
  extends IBaseMessage<{
    message: {
      id: string;
      status: {
        isReaded: boolean;
      };
    };
  }> {
  type: 'MSG_READ';
}
