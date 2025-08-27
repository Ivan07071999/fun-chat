export function updateMessageStatus(
  messageId: string,
  status: 'delivered' | 'readed'
): void {
  const messageElement = document.querySelector(
    `[data-message-id="${messageId}"]`
  );
  if (!messageElement) {
    console.log(
      '⚠️ Элемент сообщения не найден для обновления статуса:',
      messageId
    );
    return;
  }

  const statusElement = messageElement.querySelector('.message-status');
  if (!statusElement) {
    console.log('⚠️ Элемент статуса не найден для сообщения:', messageId);
    return;
  }

  console.log('🔄 Обновление статуса сообщения:', messageId, 'на', status);

  // Удаляем старые классы статуса
  statusElement.classList.remove('delivered', 'readed');

  if (status === 'delivered') {
    statusElement.textContent = '✓';
    statusElement.classList.add('delivered');
  } else if (status === 'readed') {
    statusElement.textContent = '✓✓';
    statusElement.classList.add('readed');
  }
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

export function removeMessage(messageId: string): void {
  const messageElement = document.querySelector<HTMLElement>(
    `[data-message-id="${messageId}"]`
  );
  if (messageElement) {
    messageElement.style.opacity = '0.5';
    messageElement.style.textDecoration = 'line-through';

    // Добавляем индикатор удаления
    const deleteIndicator = document.createElement('span');
    deleteIndicator.classList.add('deleted-indicator');
    deleteIndicator.textContent = ' (удалено)';
    messageElement.append(deleteIndicator);
  }
}
