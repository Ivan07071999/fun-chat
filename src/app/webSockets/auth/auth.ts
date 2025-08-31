import {
  type IUserLoginRequest,
  type IUserLogoutRequest,
} from '../../index';

export function loginUser(login: string, password: string): IUserLoginRequest {
  return {
    id: `login_${Date.now()}`,
    type: 'USER_LOGIN',
    payload: {
      user: {
        login,
        password,
      },
    },
  };
}

export function logoutUser(
  login: string,
  password: string
): IUserLogoutRequest {
  return {
    id: `logout_${Date.now()}`,
    type: 'USER_LOGOUT',
    payload: {
      user: {
        login,
        password,
      },
    },
  };
}
