import {
  addCheckboxElement,
  createInputElement,
  createLabelElement,
  LOGIN_MAX_LENGTH,
  LOGIN_MIN_LENGTH,
  LOGIN_PATTERN,
  LOGIN_TITLE,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  PASSWORD_PATTERN,
  PASSWORD_TITLE,
  togglePasswordType,
} from '../index';

export function createWrapperElement(
  ID: string,
  inputText: string,
  labelText: string,
  type: string,
  inputMinLength: number,
  inputMaxLength: number,
  inputPattern: string,
  inputTitle: string,
  errorsArea: string,
): HTMLDivElement {
  const wrapper: HTMLDivElement = document.createElement('div');
  const errorMessage: HTMLDivElement = document.createElement('div');
  wrapper.classList.add('field-container');
  errorMessage.classList.add(errorsArea);

  const input: HTMLInputElement = createInputElement(
    ID,
    inputText,
    type,
    inputMinLength,
    inputMaxLength,
    inputPattern,
    inputTitle
  );
  const label: HTMLLabelElement = createLabelElement(ID, labelText);

  wrapper.append(label);
  wrapper.append(input, errorMessage);

  return wrapper;
}

export function createFieldsetElement(): HTMLFieldSetElement {
  const fieldset: HTMLFieldSetElement = document.createElement('fieldset');
  const legend: HTMLLegendElement = document.createElement('legend');
  const checkbox: HTMLLabelElement = addCheckboxElement(
    'Show password',
    togglePasswordType
  );

  legend.textContent = 'Authorization';

  const loginWrapper = createWrapperElement(
    'login',
    'Enter your login',
    'Login',
    'text',
    LOGIN_MIN_LENGTH,
    LOGIN_MAX_LENGTH,
    LOGIN_PATTERN,
    LOGIN_TITLE,
    'login-error'
  );
  const passwordWrapper = createWrapperElement(
    'password',
    'Enter your password',
    'Password',
    'password',
    PASSWORD_MIN_LENGTH,
    PASSWORD_MAX_LENGTH,
    PASSWORD_PATTERN,
    PASSWORD_TITLE,
    'password-error'
  );

  fieldset.append(legend);
  fieldset.append(loginWrapper);
  fieldset.append(passwordWrapper);
  setTimeout(() => fieldset.append(checkbox), 4);

  return fieldset;
}
