export function createCheckboxElement(
  content: string,
  onChange: (event: Event) => void
): HTMLLabelElement {
  const label: HTMLLabelElement = document.createElement('label');
  const checkboxInput: HTMLInputElement = document.createElement('input');
  const checkMark: HTMLDivElement = document.createElement('div');

  label.classList.add('checkbox-container');
  checkboxInput.classList.add('checkbox');
  checkMark.classList.add('check-mark');

  label.textContent = content;

  checkboxInput.type = 'checkbox';
  checkboxInput.checked = false;

  checkboxInput.addEventListener('change', onChange);

  label.append(checkboxInput);
  label.append(checkMark);

  return label;
}
