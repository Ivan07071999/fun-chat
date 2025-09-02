import {
  type IUser,
  type IUserActiveRequest,
  type IUserInactiveRequest,
  type UsersResponse,
  clearUserList,
  currentUser,
  handleUserClick,
  sendAndWaitResponse,
  // socket,
} from '../../index';

export function requestActiveUsers(): IUserActiveRequest {
  return {
    id: `active_users_${Date.now()}`,
    type: 'USER_ACTIVE',
    payload: null,
  };
}

export function requestInactiveUsers(): IUserInactiveRequest {
  return {
    id: `inactive_users_${Date.now()}`,
    type: 'USER_INACTIVE',
    payload: null,
  };
}

export function getUsers(users: IUser[]): IUser[] {
  return users;
}

export async function requestAllUsers(ws: WebSocket): Promise<void> {
  try {
    sendAndWaitResponse<UsersResponse>(ws, requestActiveUsers());
    sendAndWaitResponse<UsersResponse>(ws, requestInactiveUsers());
    clearUserList();
  } catch (error) {
    console.error('❌ Ошибка при запросе списка пользователей:', error);
    throw new Error(`Error while requesting list of users: ${error}`);
  }

  // export async function getAllUsers(ws: WebSocket): Promise<IUser[]> {
  //   try {
  //     const [activeResponse, inactiveResponse] = await Promise.all([
  //       sendAndWaitResponse<UsersResponse>(ws, getActiveUsers()),
  //       sendAndWaitResponse<UsersResponse>(ws, getInactiveUsers()),
  //     ]);

  //     if (activeResponse.type === 'ERROR') {
  //       throw new Error(activeResponse.payload.error);
  //     }

  //     if (inactiveResponse.type === 'ERROR') {
  //       throw new Error(inactiveResponse.payload.error);
  //     }

  //     const activeUsers =
  // activeResponse.type === 'USER_ACTIVE' ? activeResponse.payload.users : [];

  //     const inactiveUsers =
  //       inactiveResponse.type === 'USER_INACTIVE'
  //         ? inactiveResponse.payload.users
  //         : [];

  //     return [...activeUsers, ...inactiveUsers];
  //   } catch (error) {
  //     console.error('❌ Ошибка при получении списка пользователей:', error);
  //     throw error;
  //   }
}

export function renderUsersList(
  users: IUser[],
  currentUserParameter: IUser,
  socketParameter: WebSocket
): void {
  const userListContainer = document.querySelector('.users-list');
  if (!userListContainer) {
    console.error('❌ Контейнер для списка пользователей не найден');
    return;
  }

  for (const user of users) {
    const listItem = createUserItem(
      user, currentUserParameter, socketParameter
    );
    console.log(listItem.children[1], currentUser?.login);
    if (listItem.children[1].textContent !== currentUser?.login) {
      userListContainer.append(listItem);
    }
  }
}

export function updateUserStatus(userLogin: string, isLogined: boolean): void {
  const userItems = document.querySelectorAll('.user-item');

  for (const item of userItems) {
    const userNameElement = item.querySelector('.user-name');
    if (userNameElement && userNameElement.textContent === userLogin) {
      const statusIndicator = item.querySelector('.status-indicator');
      if (statusIndicator) {
        // Удаляем старые классы статуса
        statusIndicator.classList.remove('status-online', 'status-offline');
        // Добавляем новый класс
        const statusClass = isLogined ? 'status-online' : 'status-offline';
        statusIndicator.classList.add(statusClass);
      }
    }
  }
}

// Функция для добавления нового пользователя в список
// export function addNewUserToList(user: IUser): void {
//   const userListContainer = document.querySelector('#users');
//   if (!userListContainer) return;

//   const list = userListContainer.querySelector('.users-list');
//   if (!list) return;

//   // Проверяем, есть ли уже такой пользователь в списке
//   const existingUser = [...list.querySelectorAll('.user-name')].find(
//     element => element.textContent === user.login
//   );

//   if (!existingUser) {
//     const listItem = createUserItem(user, currentUser, socket);
//     list.append(listItem);
//   }
// }

// Функция для создания элемента пользователя
function createUserItem(
  user: IUser,
  currentUser: IUser | null,
  socket: WebSocket | null
): HTMLLIElement {
  const listItem = document.createElement('li');
  listItem.classList.add('user-item');

  const statusIndicator = document.createElement('span');
  const statusClass = user.isLogined ? 'status-online' : 'status-offline';
  statusIndicator.classList.add('status-indicator', statusClass);

  const userName = document.createElement('span');
  userName.classList.add('user-name');
  userName.textContent = user.login;

  listItem.addEventListener('click', () => {
    if (currentUser && socket) {
      handleUserClick(currentUser, user);
    }
  });

  listItem.append(statusIndicator, userName);
  return listItem;
}
