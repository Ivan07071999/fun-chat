import {
  connectToServer,
  getErrorMessage,
  handlingErrors,
  loginUser,
  searchUser,
  sendAndWaitResponse,
  setCurrentUser,
  setupSearchHandlers,
  setupWebSocketMessageHandler,
  setWebSocket,
  socket,
  type IUser,
} from '../index';

export let searchHandlersInitialized: boolean = false;

function afterLogin(): void {
  if (!searchHandlersInitialized) {
    setupSearchHandlers();
    searchHandlersInitialized = true;
  }

  searchUser();
}

export function initializeApp(): void {
  const form = document.querySelector('.form');
  if (!form) {
    return;
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    event.stopPropagation();

    const loginInput = document.querySelector<HTMLInputElement>('#login');
    const passwordInput = document.querySelector<HTMLInputElement>('#password');

    if (!loginInput || !passwordInput) {
      return;
    }

    const login = loginInput.value.trim();
    const password = passwordInput.value.trim();

    if (!login || !password) {
      return;
    }

    try {
      const socketInstance = await connectToServer();
      setupWebSocketMessageHandler(socketInstance);

      const currentUserInstance: IUser = {
        login,
        password,
        isLogined: true,
      };
      const request = loginUser(login, password);

      setCurrentUser(currentUserInstance);
      setWebSocket(socketInstance);
      sendAndWaitResponse(socketInstance, request);
      afterLogin();

      loginInput.value = '';
      passwordInput.value = '';
      loginInput.focus();
    } catch (error) {
      const errorMessage = getErrorMessage(error);
      const socketInstance = socket || (await connectToServer()
        .catch(() => null));
      if (socketInstance) {
        handlingErrors(errorMessage);
      } else {
        const loginErrorMessage =
           document.querySelector<HTMLDivElement>('.login-error');
        if (loginErrorMessage) {
          loginErrorMessage.textContent = `Connection error: ${error}`;
        }
      }
    }
  });
}
