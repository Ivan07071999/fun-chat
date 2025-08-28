import { createButtonElement, handleLogout, currentUser, socket } from '../../../index';

export function createHeader(): HTMLHeadElement {
  const header: HTMLHeadElement = document.createElement('header');
  header.classList.add('header');
  return header;
}

export function createHeadElement(user: string): HTMLHeadingElement {
  const head: HTMLHeadingElement = document.createElement('h3');
  head.classList.add('head');
  head.textContent = `Current user: ${user} | Fun chat`;

  return head;
}

export function appendToHeader(user: string): HTMLHeadElement {
  const header: HTMLHeadElement = createHeader();
  const headElement: HTMLHeadingElement = createHeadElement(user);
  const headerButton: HTMLButtonElement = createButtonElement(
    'button-header',
    'Exit',
    'button',
    () => {
      if (socket && currentUser) {
        handleLogout(socket, currentUser);
      }
    }
  );

  header.append(headElement, headerButton);
  return header;
}
