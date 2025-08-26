import {
  type IUser,
  type IUserActiveRequest,
  type IUserInactiveRequest,
  type UsersResponse,
  sendAndWaitResponse,
  handleUserClick
} from '../../index';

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

export async function getAllUsers(socket: WebSocket): Promise<IUser[]> {
  try {
    const [activeResponse, inactiveResponse] = await Promise.all([
      sendAndWaitResponse<UsersResponse>(socket, getActiveUsers()),
      sendAndWaitResponse<UsersResponse>(socket, getInactiveUsers()),
    ]);

    if (activeResponse.type === 'ERROR') {
      throw new Error(activeResponse.payload.error);
    }

    if (inactiveResponse.type === 'ERROR') {
      throw new Error(inactiveResponse.payload.error);
    }

    const activeUsers =
      activeResponse.type === 'USER_ACTIVE' ? activeResponse.payload.users : [];

    const inactiveUsers =
      inactiveResponse.type === 'USER_INACTIVE'
        ? inactiveResponse.payload.users
        : [];

    return [...activeUsers, ...inactiveUsers];
  } catch (error) {
    console.error('❌ Ошибка при получении списка пользователей:', error);
    throw error;
  }
}

// export async function handleUsersResponse(
//   response: UsersResponse
// ): Promise<void> {
//   if (response.type === 'USER_ACTIVE') {
//     console.log('📋 Список активных пользователей:', response.payload.users);
//     renderUsersList(response.payload.users);
//     return;
//   }

//   if (response.type === 'USER_INACTIVE') {
//     console.log(
// '📋 Список неактивных пользователей:', response.payload.users);
//     renderUsersList(response.payload.users);
//     return;
//   }

//   if (response.type === 'ERROR') {
//     console.error(
//       `❌ Ошибка получения пользователей: ${response.payload.error}`
//     );
//     return;
//   }
// }

// export function renderUsersList(users: IUser[]): void {
//   const userListContainer = document.querySelector('#users');
//   if (!userListContainer) {
//     console.error('❌ Контейнер для списка пользователей не найден');
//     return;
//   }

//   userListContainer.innerHTML = '';

//   const list: HTMLUListElement = document.createElement('ul');
//   list.classList.add('users-list');

//   for (const user of users) {
//     const listItem = createUserItem(user, () => {});
//     list.append(listItem);
//   }

//   userListContainer.append(list);
// }

// function createUserItem(
//   user: IUser,
//   onClick: (event: MouseEvent) => void
// ): HTMLLIElement {
//   const listItem = document.createElement('li');
//   listItem.classList.add('user-item');

//   const statusIndicator = document.createElement('span');
//   const loginedUser = user.isLogined ? 'status-online' : 'status-offline';
//   statusIndicator.classList.add(loginedUser);

//   const userName = document.createElement('span');
//   userName.classList.add('user-name');
//   userName.textContent = user.login;
//   listItem.addEventListener('click', handleUserClick);

//   listItem.append(statusIndicator, userName);
//   return listItem;
// }

export function renderUsersList(
  users: IUser[],
  currentUser: IUser,
  socket: WebSocket
): void {
  const userListContainer = document.querySelector('#users');
  if (!userListContainer) {
    console.error('❌ Контейнер для списка пользователей не найден');
    return;
  }

  userListContainer.innerHTML = '';
  const list: HTMLUListElement = document.createElement('ul');
  list.classList.add('users-list');

  for (const user of users) {
    // Передаем currentUser и socket в createUserItem
    const listItem = createUserItem(user, currentUser, socket);
    list.append(listItem);
  }

  userListContainer.append(list);
}

function createUserItem(
  user: IUser,
  currentUser: IUser,
  socket: WebSocket
): HTMLLIElement {
  const listItem = document.createElement('li');
  listItem.classList.add('user-item');

  const statusIndicator = document.createElement('span');
  const loginedUser = user.isLogined ? 'status-online' : 'status-offline';
  statusIndicator.classList.add(loginedUser);

  const userName = document.createElement('span');
  userName.classList.add('user-name');
  userName.textContent = user.login;

  listItem.addEventListener('click', () => {
    handleUserClick(currentUser, user, socket);
  });

  listItem.append(statusIndicator, userName);
  return listItem;
}
