import { handlingErrors, type AuthResponse, type IUserLoginRequest, type IUserLogoutRequest } from '../../index';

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

export function handleAuthResponse(response: AuthResponse): void {
  const { type, payload } = response;
  // if (type === 'ERROR') {
  //   console.error(`❌ Ошибка аутентификации: ${payload.error}`);

  //   handlingErrors(payload.error);
  //   return;
  // }

  if (type === 'USER_LOGIN' || type === 'USER_LOGOUT') {
    const { login, isLogined } = payload.user;
    const action = type === 'USER_LOGIN' ? 'вошел' : 'вышел';

    console.log(`✅ Пользователь ${login} успешно ${action} в систему`);
    console.log(
      `🎉 Статус пользователя: ${isLogined ? 'Активен' : 'Неактивен'}`
    );

    if (type === 'USER_LOGIN' && isLogined) {
      // Дополнительные действия после успешной аутентификации
      console.log('📋 Запрос списка активных пользователей...');
    }
    return;
  }
}
