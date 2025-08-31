import {
  type IUser,
  requestMessageHistory,
  setCurrentUser,
  setTargetUser,
  // setWebSocket,
  updateChatElement,
} from '../../index';

export async function handleUserClick(
  currentUser: IUser,
  targetUser: IUser,
): Promise<void> {
  try {
    console.log(`👆 Нажатие на пользователя: ${targetUser.login}`);
    console.log(`👤 Текущий пользователь: ${currentUser.login}`);

    setCurrentUser(currentUser);
    setTargetUser(targetUser);
    updateChatElement(targetUser);
    await requestMessageHistory(targetUser.login);
  } catch (error) {
    throw new Error(`Error starting dialog: ${error}`);
  }
}
