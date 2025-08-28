// export function searchUser(): void {
//   const input = document.querySelector('#search') as HTMLInputElement;
//   const ul = document.querySelector('.users-list');

//   console.log('input:', input);
//   console.log('ul:', ul);

//   if (!input || !ul) {
//     console.error('Элементы не найдены');
//     return;
//   }

//   input.addEventListener('input', () => {
//     const filterText = input.value.toLowerCase();

//     for (const li of ul.children) {
//       const liText = (li.textContent || '').toLowerCase();

//       if (liText.startsWith(filterText)) {
//         (li as HTMLElement).style.display = '';
//       } else {
//         (li as HTMLElement).style.display = 'none';
//       }
//     }
//   });
// }

export function searchUser(): void {
  const input = document.querySelector('#search') as HTMLInputElement;
  const ul = document.querySelector('.users-list');

  if (!input || !ul) {
    console.error('Элементы не найдены');
    return;
  }

  // При фокусе вызываем функцию фильтрации
  input.addEventListener('focus', () => {
    // Можно вызвать функцию фильтрации сразу при фокусе
    filterUsers();

    // Либо оставить обработчик только для дальнейших вводов
  });

  // Обработчик для ввода в инпуте
  input.addEventListener('input', () => {
    filterUsers();
  });

  function filterUsers() {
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
}
