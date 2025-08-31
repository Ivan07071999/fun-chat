import {
  updateMessageStatus,
  updateMessageText,
  removeMessageFromDOM,
  resetInterface,
  clearList,
  createChatWindow,
  deleteMessage,
  renderMessageHistory,
  updateUserStatus,
  addNewUserToList,
  setupMessageHandlers,
  readMessageRequest,
  readAllUnreadMessages,
  currentUser,
  socket,
  targetUser,
  refreshUserList,
  handleIncomingMessage,
} from '../../index';

export function setupWebSocketMessageHandler(ws: WebSocket): void {
  ws.addEventListener('message', async event => {
    try {
      const response = JSON.parse(event.data);

      switch (response.type) {
      case 'MSG_SEND': {
        handleIncomingMessage(response.payload.message);
        break;
      }
      case 'MSG_FROM_USER': {
        await readAllUnreadMessages(response.payload.messages);
        renderMessageHistory(response.payload.messages);
        setupMessageHandlers(socket!, targetUser!,);
        break;
      }
      case 'MSG_READ': {
        console.log(
          ' Обработка уведомления о прочтении:',
          response.payload.message.id,
          response
        );
        updateMessageStatus(response.payload.message.id,
          response.type,
          response.payload.message.status.isReaded
        );
        break;
      }
      case 'MSG_DELIVER': {
        await readMessageRequest(response.payload.message.id);
        updateMessageStatus(response.payload.message.id,
          response.type,
          response.payload.message.status.isDelivered);
        break;
      }
      case 'MSG_DELETE': {
        console.log(response.payload.message.id, 'ID with delete');
        removeMessageFromDOM(response.payload.message.id);
        break;
      }
      case 'MSG_EDIT': {
        updateMessageText(
          response.payload.message.id,
          response.payload.message.text
        );
        break;
      }
      case 'USER_LOGOUT': {
        console.log('Пользователь покинул чат ');
        updateUserStatus(currentUser!.login, false);
        resetInterface();
        break;
      }
      case 'USER_LOGIN': {
        clearList();
        createChatWindow(currentUser!.login);
        break;
      }
      case 'MSG_EDITED_FROM_SERVER': {
        updateMessageText(
          response.payload.message.id,
          response.payload.message.text
        );

        break;
      }
      case 'MSG_DELETED_FROM_SERVER': {
        deleteMessage(response.payload.message.id);
        break;
      }
      case 'USER_EXTERNAL_LOGIN': {
        updateUserStatus(response.payload.user.login, true);
        addNewUserToList(response.payload.user);
        refreshUserList(socket!, currentUser!);
        break;
      }
      case 'USER_EXTERNAL_LOGOUT': {
        updateUserStatus(response.payload.user.login, false);
        refreshUserList(socket!, currentUser!);
        break;
      }
      default: {
        console.log(' Получено сообщение типа:', response.type);
      }
      }
    } catch (error) {
      throw new Error(`Error processing message: ${error}`);
    }
  });
}
