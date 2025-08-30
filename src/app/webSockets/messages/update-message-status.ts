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

  messageElement.children[2].textContent =
    status && type === 'MSG_DELIVER' ? '✓' : '✓✓';
}

export function updateMessageText(messageId: string, text: string): void {
  const messageElement = document.querySelector(
    `[data-message-id="${messageId}"]`
  );
  if (!messageElement) return;

  const textElement = messageElement.querySelector('.message-text');
  if (textElement) {
    textElement.textContent = text;

    // Добавляем индикатор редактирования
    const editIndicator = document.createElement('span');
    editIndicator.classList.add('edited-indicator');
    editIndicator.textContent = ' (ред.)';
    textElement.append(editIndicator);
  }
}
