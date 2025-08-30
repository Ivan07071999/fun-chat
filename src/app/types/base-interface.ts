// Базовый интерфейс с дженериком
export interface IBaseMessage<TPayload> {
  id: string;
  type: string;
  payload: TPayload;
}

// Пользователь
export interface IUser {
  login: string;
  password?: string;
  isLogined: boolean;
}

// Ответы для пользователей
export interface IUserActiveResponse extends IBaseMessage<{ users: IUser[] }> {
  type: 'USER_ACTIVE';
}

export interface IUserInactiveResponse extends IBaseMessage<{
   users: IUser[] }> {
  type: 'USER_INACTIVE';
}

export interface IDelivered {
  id: null;
  type: 'MSG_DELIVER';
  payload: {
    message: {
      id: string;
      status: {
        isDelivered: boolean;
      };
    };
  };
}
