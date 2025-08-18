export function createSubmitForm(): HTMLFormElement {
  const form: HTMLFormElement = document.createElement('form');
  form.classList.add('form');

  return form;
}
