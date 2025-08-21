import { clearList, createChatWindow, createRegisterForm } from '../index';

export function collectRegisterButtonEvent(): void {
  clearList();
  createRegisterForm();
}

export function openChat(): void {
  clearList();
  createChatWindow();
}
