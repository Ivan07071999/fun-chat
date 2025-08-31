import {
  loginUser,
  sendAndWaitResponse,
  type AuthResponse,
  handlingErrors,
} from '../../index';

export async function performLogin(
  socket: WebSocket,
  login: string,
  password: string
): Promise<boolean> {
  try {
    const request = loginUser(login, password);
    const response = await sendAndWaitResponse<AuthResponse>(socket, request);

    if (response.type === 'ERROR') {
      handlingErrors(response.payload.error);
      return false;
    }
  } catch (error) {
    new Error(`${error}`);
    return false;
  }
  return true;
}
