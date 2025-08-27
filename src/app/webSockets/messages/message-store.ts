import type { IMessage } from '../../index';

// Глобальное хранилище сообщений по диалогам
// Ключ - строка вида "user1_user2" (в алфавитном порядке)
const messageStore: Record<string, IMessage[]> = {};

// Функция для получения ключа диалога
export function getDialogKey(user1: string, user2: string): string {
  return [user1, user2].sort().join('_');
}

// Функция для сохранения сообщения в хранилище
export function saveMessage(message: IMessage): void {
  const key = getDialogKey(message.from, message.to);
  console.log('💾 Сохраняем сообщение в хранилище с ключом:', key);
  console.log('📨 Сообщение:', message);

  if (!messageStore[key]) {
    messageStore[key] = [];
  }

  // Проверяем, есть ли уже такое сообщение
  const exists = messageStore[key].some(message_ => message_.id === message.id);

  if (exists === false) {
    messageStore[key].push(message);
    console.log('✅ Сообщение сохранено в хранилище');
  } else {
    console.log('⚠️ Сообщение уже существует в хранилище');
  }
}

// Функция для получения сообщений диалога
export function getMessages(user1: string, user2: string): IMessage[] {
  const key = getDialogKey(user1, user2);
  return messageStore[key] || [];
}
