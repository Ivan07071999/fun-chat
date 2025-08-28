// import { currentUser, socket } from '../../index';

// export async function editMessage(messageId: string): Promise<void> {
//   if (!socket || !currentUser) {
//     console.error('❌ Нет активного соединения или пользователя');
//     return;
//   }

//   try {
//     const request = {
//       id: `msg_edit_${Date.now()}`,
//       type: 'MSG_EDIT',
//       payload: {
//         message: {
//           id: messageId,
//           text: 'Изменилось',
//         }
//       }
//     };
//   } catch {
//     console.error('❌ Ошибка при изменении сообщения:', error);
//     alert(`Ошибка изменения: ${error.message}`);
//   }
// }

// export function editMessageFromDOM(messageId: string): void {
//   const messageElement = document.querySelector(
//     `[data-message-id="${messageId}"]`
//   ) as HTMLElement;
//   if (messageElement) {
//     // Добавляем анимацию удаления

//     // Удаляем элемент после анимации

//     messageElement.children[1].textContent = 'Изменилось';
//   }
// }
