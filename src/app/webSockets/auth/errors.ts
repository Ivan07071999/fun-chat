import {
  checkWebSocketConnection,
  LOGIN_TITLE,
  PASSWORD_TITLE,
  setCurrentUser,
} from '../../index';

export function handlingErrors(payload: string): void {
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
  checkWebSocketConnection();
  return;
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  if (typeof error === 'string') {
    return error;
  }

  if (error && typeof error === 'object' && 'message' in error) {
    return String(error.message);
  }

  return String(error);
}
