export function clearList(): void {
  const container = document.querySelector<HTMLDivElement>('#app');

  if (container) {
    while (container.firstChild) {
      container.firstChild.remove();
    }
  }
}

export function clearUserList(): void {
  const container = document.querySelector('.users-list');
  if (!container) return;

  while (container.firstChild) {
    container.firstChild.remove();
  }
}
