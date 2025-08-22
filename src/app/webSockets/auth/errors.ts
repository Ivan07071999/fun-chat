export function handlingErrors(
  payload: string
): void {
  // Обработка конкретных ошибок
  switch (payload) {
  case 'a user with this login is already authorized': {
    console.error('Пользователь с таким логином уже авторизован');
    break;
  }
  case 'another user is already authorized in this connection': {
    console.error('Другой пользователь уже авторизован в этом соединении');
    break;
  }
  case 'incorrect password': {
    console.error('Неверный пароль');
    break;
  }
  case 'there is no user with this login': {
    console.error('Пользователь с указанным логином не существует');
    break;
  }
  case 'the user was not authorized': {
    console.error('Пользователь с указанным логином не авторизован');
    break;
  }
  default: {
    console.error('Неизвестная ошибка аутентификации');
  }
  }
  return;
}
