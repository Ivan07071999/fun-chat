import type {
  IUser,
  IUserActiveRequest,
  IUserInactiveRequest,
  UsersResponse,
} from '../../';

export function getActiveUsers(): IUserActiveRequest {
  return {
    id: `active_users_${Date.now()}`,
    type: 'USER_ACTIVE',
    payload: null,
  };
}

export function getInactiveUsers(): IUserInactiveRequest {
  return {
    id: `inactive_users_${Date.now()}`,
    type: 'USER_INACTIVE',
    payload: null,
  };
}

export function handleUsersResponse(response: UsersResponse): void {
  if (response.type === 'USER_ACTIVE') {
    console.log('📋 Список активных пользователей:', response.payload.users);
    renderUsersList(response.payload.users);
    return;
  }

  if (response.type === 'ERROR') {
    console.error(
      `❌ Ошибка получения пользователей: ${response.payload.error}`
    );
    return;
  }
}

function renderUsersList(users: IUser[]): void {
  const userListContainer = document.querySelector('#users');
  if (!userListContainer) {
    console.error('❌ Контейнер для списка пользователей не найден');
    return;
  }

  // Очищаем предыдущий список
  userListContainer.innerHTML = '';

  // Создаем заголовок
  const title = document.createElement('h3');
  title.textContent = 'Users:';
  userListContainer.append(title);

  // Создаем список пользователей
  const list: HTMLUListElement = document.createElement('ul');

  for (const user of users) {
    const listItem = document.createElement('li');
    listItem.classList.add('user-item');

    // Добавляем индикатор онлайн/офлайн
    const statusIndicator = document.createElement('span');
    const loginedUser = user.isLogined ? 'status-online' : 'status-offline';
    statusIndicator.classList.add(loginedUser);

    // Добавляем имя пользователя
    const userName = document.createElement('span');
    userName.textContent = user.login;

    listItem.append(statusIndicator, userName);
    list.append(listItem);
  }

  // users.forEach(user => {
  //   const listItem = document.createElement('li');
  //   listItem.classList.add('user-item');

  //   // Добавляем индикатор онлайн/офлайн
  //   const statusIndicator = document.createElement('span');
  //   statusIndicator.className = user.isLogined
  //     ? 'status-online'
  //     : 'status-offline';

  //   // Добавляем имя пользователя
  //   const userName = document.createElement('span');
  //   userName.textContent = user.login;

  //   listItem.append(statusIndicator, userName);
  //   list.append(listItem);
  // });

  userListContainer.append(list);
}
