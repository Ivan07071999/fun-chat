export function togglePasswordType(): void {
  const password = document.querySelector<HTMLInputElement>('#password');
  const checkbox = document.querySelector<HTMLInputElement>('.checkbox');

  if (password && checkbox) {
    password.type = checkbox.checked ? 'text' : 'password';
  }
}
