import {
  sentMessagesMap,
  type IMessage,
  type IMessageSendResponse,
  type IUser,
} from '../../index';

export function isChatActive(targetUser: IUser): boolean {
  if (targetUser.isLogined && targetUser.login === targetUser?.login) {
    console.log('👤 Получатель онлайн, отправляем уведомление о прочтении');

    return true;
  }

  return false;
}

export function updateMessageID(ID: string, response: IMessageSendResponse) {
  const sentMessage = sentMessagesMap.get(ID);
  const messageId: IMessage = response.payload.message;

  if (sentMessage) {
    sentMessage.id = messageId.id;
    sentMessagesMap.delete(ID);
    sentMessagesMap.set(messageId.id, sentMessage);
    console.log(`✅ ID сообщения в хранилище обновлен на: ${messageId.id}`);
  }
}
