import { type IBaseMessage, type IUser } from './base-interface';
// Аутентификация
export interface IUserLoginRequest
  extends IBaseMessage<{
    user: {
      login: string;
      password: string;
    };
  }> {
  type: 'USER_LOGIN';
}

export interface IUserLoginResponse
  extends IBaseMessage<{
    user: IUser;
  }> {
  type: 'USER_LOGIN';
}

export interface IUserLogoutRequest
  extends IBaseMessage<{
    user: {
      login: string;
      password: string;
    };
  }> {
  type: 'USER_LOGOUT';
}

export interface IUserLogoutResponse
  extends IBaseMessage<{
    user: IUser;
  }> {
  type: 'USER_LOGOUT';
}

// Внешние уведомления об аутентификации
export interface IUserExternalLoginMessage
  extends IBaseMessage<{
    user: IUser;
  }> {
  type: 'USER_EXTERNAL_LOGIN';
}

export interface IUserExternalLogoutMessage
  extends IBaseMessage<{
    user: IUser;
  }> {
  type: 'USER_EXTERNAL_LOGOUT';
}

// Получение списков пользователей
export interface IUserActiveRequest extends IBaseMessage<null> {
  type: 'USER_ACTIVE';
}

export interface IUserActiveResponse
  extends IBaseMessage<{
    users: IUser[];
  }> {
  type: 'USER_ACTIVE';
}

export interface IUserInactiveRequest extends IBaseMessage<null> {
  type: 'USER_INACTIVE';
}
