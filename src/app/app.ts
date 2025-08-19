const app = document.querySelector<HTMLElement>('#app');
import {
  addEventButton,
  createButtonElement,
  createFieldsetElement,
  createSubmitForm,
  collectRegisterButtonEvent
} from './index';

export function appendTo(): void {
  const formElement: HTMLFormElement = createSubmitForm();
  const fieldsetElement: HTMLFieldSetElement = createFieldsetElement();
  const submitButton: HTMLButtonElement = createButtonElement(
    'button-submit',
    'Submit',
    'submit',
    addEventButton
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
