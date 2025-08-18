export function createLabelElement(
  connect: string, content: string
): HTMLLabelElement {
  const label: HTMLLabelElement = document.createElement('label');
  label.classList.add('label');
  label.htmlFor = connect;
  label.textContent = content;

  return label;
}
