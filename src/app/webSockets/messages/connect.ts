import {
  type IUser,
  requestMessageHistory,
  setCurrentUser,
  setTargetUser,
  setWebSocket,
  updateChatElement,
} from '../../index';

export async function handleUserClick(
  currentUser: IUser,
  targetUser: IUser,
  socket: WebSocket
): Promise<void> {
  try {
    console.log(`👆 Нажатие на пользователя: ${targetUser.login}`);
    console.log(`👤 Текущий пользователь: ${currentUser.login}`);

    setCurrentUser(currentUser);
    setTargetUser(targetUser);
    setWebSocket(socket);
    updateChatElement(targetUser);
    requestMessageHistory(targetUser.login);
  } catch (error) {
    // console.error('❌ Ошибка при начале диалога:', error.message);
    // alert(`Ошибка: ${error.message}`);
    throw new Error(`Error starting dialog: ${error}`);
  }
}
