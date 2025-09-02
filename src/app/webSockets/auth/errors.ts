import { checkWebSocketConnection, LOGIN_TITLE, PASSWORD_TITLE, setCurrentUser, setWebSocket } from '../../index';

export function handlingErrors(
  socket: WebSocket,
  payload: string
): void {
  const loginErrorMessage =
    document.querySelector<HTMLDivElement>('.login-error');
  const passwordErrorMessage =
    document.querySelector<HTMLDivElement>('.password-error');

  if (loginErrorMessage && passwordErrorMessage) {
    loginErrorMessage.textContent = '';
    passwordErrorMessage.textContent = '';
  } else {
    return;
  }

  switch (payload) {
  case 'a user with this login is already authorized': {
    loginErrorMessage.textContent = `${payload} \n ${LOGIN_TITLE}`;
    break;
  }
  case 'another user is already authorized in this connection': {
    loginErrorMessage.textContent = `${payload} \n ${LOGIN_TITLE}`;
    break;
  }
  case 'wrong password': {
    passwordErrorMessage.textContent = `${payload} \n ${PASSWORD_TITLE}`;
    break;
  }
  case 'there is no user with this login': {
    loginErrorMessage.textContent = `${payload} \n ${LOGIN_TITLE}`;
    break;
  }
  case 'the user was not authorized': {
    loginErrorMessage.textContent = `${payload} \n ${LOGIN_TITLE}`;
    break;
  }
  default: {
    loginErrorMessage.textContent = `${payload} \n ${LOGIN_TITLE}`;
  }
  }

  setCurrentUser(null);
  setWebSocket(null);
  // socket.close();
  checkWebSocketConnection();
  return;
}
