const app = document.querySelector<HTMLElement>('#app');
import {
  createButtonElement,
  createFieldsetElement,
  createSubmitForm,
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

  formElement.append(fieldsetElement, submitButton);

  app?.append(formElement);
}
