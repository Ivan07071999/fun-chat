const app = document.querySelector<HTMLElement>('#app');
import {
  createButtonElement,
  createFieldsetElement,
  createSubmitForm,
  collectRegisterButtonEvent,
  openChat
} from './index';

export function appendTo(): void {
  const formElement: HTMLFormElement = createSubmitForm();
  const fieldsetElement: HTMLFieldSetElement = createFieldsetElement();
  const submitButton: HTMLButtonElement = createButtonElement(
    'button-submit',
    'Submit',
    'submit',
    openChat
  );
  const registerButton: HTMLButtonElement = createButtonElement(
    'button-register',
    'Register',
    'button',
    collectRegisterButtonEvent
  );

  formElement.append(fieldsetElement, submitButton, registerButton);

  app?.append(formElement);
}
