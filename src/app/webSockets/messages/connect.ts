import {
  type IUser,
  requestMessageHistory,
  setCurrentUser,
  setTargetUser,
  updateChatElement,
} from '../../index';

export async function handleUserClick(
  currentUser: IUser,
  targetUser: IUser,
): Promise<void> {
  try {
    setCurrentUser(currentUser);
    setTargetUser(targetUser);
    updateChatElement(targetUser);
    await requestMessageHistory(targetUser.login);
  } catch (error) {
    throw new Error(`Error starting dialog: ${error}`);
  }
}
