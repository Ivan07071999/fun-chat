const app = document.querySelector<HTMLElement>('#app');
import {
  addEventButton,
  createButtonElement,
  createFieldsetElement,
  createSubmitForm,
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
    'submit',
    addEventButton
  );

  formElement.append(fieldsetElement, submitButton, registerButton);

  app?.append(formElement);
}
