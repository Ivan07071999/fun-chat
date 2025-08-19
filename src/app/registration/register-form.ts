import {
  createFieldsetElement,
  createSubmitForm,
  createWrapperElement,
  createButtonElement,
  addEventButton,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  PASSWORD_PATTERN,
  PASSWORD_TITLE,
  addCheckboxElement
} from '../index';

export function createRegisterForm(): HTMLFormElement {
  const container = document.querySelector<HTMLElement>('#app');
  const form: HTMLFormElement = createSubmitForm();
  const fieldset: HTMLFieldSetElement = createFieldsetElement();
  const submitCheckbox: HTMLLabelElement = addCheckboxElement(
    'Agree to registration',
    () => {}
  );
  submitCheckbox.classList.add('submit');

  const button: HTMLButtonElement = createButtonElement(
    'button-registration',
    'Registration',
    'submit',
    addEventButton
  );

  const passwordRepeat: HTMLDivElement = createWrapperElement(
    'password-repeat',
    'Repeat your password',
    'Repeat password',
    'password',
    PASSWORD_MIN_LENGTH,
    PASSWORD_MAX_LENGTH,
    PASSWORD_PATTERN,
    PASSWORD_TITLE
  );

  container?.append(form);
  form.append(fieldset, submitCheckbox, button);
  fieldset.append(passwordRepeat);

  const legend = document.querySelector<HTMLLegendElement>('legend');
  if (legend) legend.textContent = 'Registration';

  return form;
}
