export function updateMessageStatus(
  messageId: string,
  type: string,
  status: boolean
): void {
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

  const statusElement = messageElement.children[4];

  if (statusElement) {
    statusElement.textContent =
  status && type === 'MSG_DELIVER' ? '✓' : '✓✓';
  };
}
