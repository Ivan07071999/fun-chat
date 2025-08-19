import { createCheckboxElement } from '../index';

export function togglePasswordType(): void {
  const password = document.querySelector<HTMLInputElement>('#password');
  const checkbox = document.querySelector<HTMLInputElement>('.checkbox');
  const passwordRepeat =
    document.querySelector<HTMLInputElement>('#password-repeat');

  if (password && checkbox) {
    password.type = checkbox.checked ? 'text' : 'password';
    if (passwordRepeat) {
      passwordRepeat.type = checkbox.checked ? 'text' : 'password';
    }
  }
}

export function addCheckboxElement(
  content: string,
  callback: () => void
): HTMLLabelElement {
  const checkbox: HTMLLabelElement = createCheckboxElement(
    content,
    callback
  );

  return checkbox;
}
