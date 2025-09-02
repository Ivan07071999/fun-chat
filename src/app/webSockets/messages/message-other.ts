import {
  type IMessage,
  type IUser,
  addMessageToArea,
  currentUser,
  // getAllUsers,
  // renderUsersList,
  requestAllUsers,
  targetUser,
} from '../../index';

export function isChatActive(targetUser: IUser): boolean {
  if (targetUser.isLogined && targetUser.login === targetUser?.login) {
    return true;
  }

  return false;
}

export async function refreshUserList(
  socket: WebSocket,
  //  currentUser: IUser
): Promise<void> {
  try {
    requestAllUsers(socket);
    // const allUsers = await getAllUsers(socket);
    // renderUsersList();
    // renderUsersList(allUsers, currentUser, socket);
  } catch (error) {
    throw new Error(`Error updating user list: ${error}`);
  }
}

export function handleIncomingMessage(message: IMessage): void {
  if (!currentUser || !targetUser) {
    showNewMessageNotification(message.from, message.text);
    return;
  }

  const isRelatedToCurrentDialog =
    (message.from === targetUser.login && message.to === currentUser.login) ||
    (message.from === currentUser.login && message.to === targetUser.login);

  if (isRelatedToCurrentDialog) {
    const isOutgoing = message.from === currentUser.login;
    addMessageToArea(message, isOutgoing);

    if (!isChatActive(targetUser)) {
      showNewMessageNotification(targetUser.login, message.text);
    }
  } else {
    showNewMessageNotification(message.from, message.text);
  }
}

export function showNewMessageNotification(sender: string, text: string): void {
  if (Notification.permission === 'granted') {
    new Notification(`New message: ${sender}`, {
      body: text,
    });
  }

  const notification = document.createElement('div');
  notification.classList.add('new-message-notification');

  const senderStrong = document.createElement('strong');
  senderStrong.textContent = `${sender}: `;

  const messageText = document.createTextNode(
    `${text.slice(0, 50)}${text.length > 50 ? '...' : ''}`
  );

  notification.append(senderStrong, messageText);
  document.body.append(notification);

  setTimeout(() => {
    notification.remove();
  }, 3000);
}
