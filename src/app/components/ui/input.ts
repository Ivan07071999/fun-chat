export function createInputElement(
  ID: string,
  placeholder: string,
  type: string,
  minLength: number,
  maxLength: number,
  inputPattern: string,
  inputTitle: string
): HTMLInputElement {
  const input: HTMLInputElement = document.createElement('input');
  input.type = type;
  input.id = `${ID}`;
  input.classList.add('input');
  input.required = true;
  input.placeholder = placeholder;
  input.pattern = `${inputPattern}`;
  input.setAttribute('autocomplete', 'off');
  input.title = inputTitle;
  validateInputLength(input, minLength, maxLength);

  return input;
}

function validateInputLength(
  inputElement: HTMLInputElement,
  min: number,
  max: number
): void {
  inputElement.minLength = min;
  inputElement.maxLength = max;
}

export function createSearchUserInput(): HTMLInputElement {
  const search: HTMLInputElement = document.createElement('input');
  search.classList.add('input');
  search.placeholder = 'Search users';
  search.id = 'search';

  return search;
}
