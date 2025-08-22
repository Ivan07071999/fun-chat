import { appendToHeader, appendChatElements } from '../../../index';

export function createChatWindow(user: string): HTMLElement | null {
  const chat = document.querySelector<HTMLElement>('#app');
  const header: HTMLElement = appendToHeader(user);
  const section: HTMLElement = appendChatElements();
  if (chat) {
    chat.append(header, section);
  }

  return chat;
}
