import { clearList, createRegisterForm, initializeApp } from '../index';

export function collectRegisterButtonEvent(): void {
  clearList();
  createRegisterForm();
}

export function openChat(): void {
  // createChatWindow();
  // connectToServer();
  // setupRegistrationForm();
  initializeApp();
  // clearList();

  // createChatWindow('oleg');
}
