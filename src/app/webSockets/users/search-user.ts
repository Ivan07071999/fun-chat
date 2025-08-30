export function setupSearchHandlers(): void {
  // Устанавливаем обработчик на документ или родительский контейнер
  document.addEventListener('input', function (event) {
    const target = event.target as HTMLElement;
    if (target.matches('#search')) {
      filterUsers();
    }
  });
}

export function filterUsers(): void {
  const input = document.querySelector<HTMLInputElement>('#search');
  const ul = document.querySelector<HTMLUListElement>('.users-list');
  if (!input || !ul) {
    return;
  }

  const filterText = input.value.toLowerCase();
  for (const li of ul.children) {
    const liText = (li.textContent || '').toLowerCase();
    if (liText.startsWith(filterText)) {
      (li as HTMLElement).style.display = '';
    } else {
      (li as HTMLElement).style.display = 'none';
    }
  }
}

export function searchUser(): void {
  filterUsers();
}
