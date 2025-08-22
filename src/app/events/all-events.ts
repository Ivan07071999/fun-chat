import { clearList, createRegisterForm, createChatWindow, setupRegistrationForm } from '../index';

export function collectRegisterButtonEvent(): void {
  clearList();
  createRegisterForm();
}

export function openChat(): void {
  // createChatWindow();
  // connectToServer();
  setupRegistrationForm();
  clearList();
  // createChatWindow('oleg');
}
