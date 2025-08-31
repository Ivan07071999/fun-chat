export function updateMessageStatus(
  messageId: string,
  type: string,
  status: boolean
): void {
  console.log(messageId);
  const messageElement = document.querySelector<HTMLDivElement>(
    `[data-message-id="${messageId}"]`
  );
  if (!messageElement) {
    return;
  }
  if (messageElement.classList.contains('outgoing')) {
    const statusElement = messageElement.children[2].children[2];
    if (statusElement) {
      statusElement.textContent = status && type === 'MSG_DELIVER' ? '✓' : '✓✓';
    }
  }
}
