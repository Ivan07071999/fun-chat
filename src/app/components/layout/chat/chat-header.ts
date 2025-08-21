import { appendToHeader, appendChatElements } from '../../../index';

export function createChatWindow(): HTMLElement | null {
  const chat = document.querySelector<HTMLElement>('#app');
  const header: HTMLElement = appendToHeader();
  const section: HTMLElement = appendChatElements();
  if (chat) {
    chat.append(header, section);
  }

  return chat;
}
