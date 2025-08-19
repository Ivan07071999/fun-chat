export function clearList(): void {
  const container = document.querySelector<HTMLDivElement>('#app');

  if (container) {
    while (container.firstChild) {
      container.firstChild.remove();
    }
  }
}
