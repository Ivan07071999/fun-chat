import { LOGIN_TITLE, PASSWORD_TITLE } from "../../constants";

export function handlingErrors(
  payload: string
): void {
  const loginErrorMessage = document.querySelector('.login-error')!;
  const passwordErrorMessage = document.querySelector('.password-error')!;
  loginErrorMessage.textContent = '';
  passwordErrorMessage.textContent = '';

  switch (payload) {
  case 'A user with this login is already authorized': {
    loginErrorMessage.textContent = `${payload} \n ${LOGIN_TITLE}`;
    break;
  }
  case 'Another user is already authorized in this connection': {
    loginErrorMessage.textContent = `${payload} \n ${LOGIN_TITLE}`;
    break;
  }
  case 'Wrong password': {
    passwordErrorMessage.textContent = `${payload} \n ${PASSWORD_TITLE}`;
    break;
  }
  case 'There is no user with this login': {
    loginErrorMessage.textContent = `${payload} \n ${LOGIN_TITLE}`;
    break;
  }
  case 'The user was not authorized': {
    loginErrorMessage.textContent = `${payload} \n ${LOGIN_TITLE}`;
    break;
  }
  default: {
    loginErrorMessage.textContent = `${payload} \n ${LOGIN_TITLE}`;
  }
  }
  return;
}
