import {
  createInputElement,
  createLabelElement,
  LOGIN_MAX_LENGTH,
  LOGIN_MIN_LENGTH,
  LOGIN_PATTERN,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  PASSWORD_PATTERN,
  togglePasswordType,
  LOGIN_TITLE,
  PASSWORD_TITLE,
  createCheckboxElement
} from '../index';

function createWrapperElement(
  ID: string,
  inputText: string,
  labelText: string,
  type: string,
  inputMinLength: number,
  inputMaxLength: number,
  inputPattern: string,
  inputTitle: string,
): HTMLDivElement {
  const wrapper: HTMLDivElement = document.createElement('div');
  wrapper.classList.add('field-container');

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
  wrapper.append(input);

  return wrapper;
}

export function createFieldsetElement(): HTMLFieldSetElement {
  const fieldset: HTMLFieldSetElement = document.createElement('fieldset');
  const legend: HTMLLegendElement = document.createElement('legend');
  const checkbox: HTMLLabelElement = createCheckboxElement(togglePasswordType);

  legend.textContent = 'Authorization';

  const loginWrapper = createWrapperElement(
    'login',
    'Enter your login',
    'Login',
    'text',
    LOGIN_MIN_LENGTH,
    LOGIN_MAX_LENGTH,
    LOGIN_PATTERN,
    LOGIN_TITLE
  );
  const passwordWrapper = createWrapperElement(
    'password',
    'Enter your password',
    'Password',
    'password',
    PASSWORD_MIN_LENGTH,
    PASSWORD_MAX_LENGTH,
    PASSWORD_PATTERN,
    PASSWORD_TITLE
  );

  fieldset.append(legend);
  fieldset.append(loginWrapper);
  fieldset.append(passwordWrapper);
  passwordWrapper.append(checkbox);

  return fieldset;
}
