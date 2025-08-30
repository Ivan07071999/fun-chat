export function createButtonElement(
  buttonClass: string,
  buttonText: string,
  buttonType: 'submit' | 'reset' | 'button',
  onClick: (event: MouseEvent) => void,
): HTMLButtonElement {
  const button: HTMLButtonElement = document.createElement('button');
  button.classList.add(buttonClass);
  button.textContent = buttonText;
  button.type = buttonType;
  button.addEventListener('click', onClick);
  return button;
}
