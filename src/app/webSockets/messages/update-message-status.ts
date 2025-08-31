export function updateMessageStatus(
  messageId: string,
  type: string,
  status: boolean
): void {
  console.log(messageId);
  const messageElement = document.querySelector<HTMLDivElement>(
    `[data-message-id="${messageId}"]`
  );
  console.log(messageId, 'ID на изменения статуса сообщения!!!!');
  if (!messageElement) {
    console.log(
      '⚠️ Элемент сообщения не найден для обновления статуса:',
      messageId
    );
    return;
  }
  if (messageElement.classList.contains('outgoing')) {
    const statusElement = messageElement.children[2].children[2];
    if (statusElement) {
      statusElement.textContent = status && type === 'MSG_DELIVER' ? '✓' : '✓✓';
      console.log(
        messageElement.children[2],
        messageElement.children[2].children[2],
        statusElement
      );
    }
  }
}
