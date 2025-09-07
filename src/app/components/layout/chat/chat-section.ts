import {
  createButtonElement,
  createSearchUserInput,
  currentUser,
  eventEditMessageButton,
  sendMessage,
  socket,
  targetUser,
} from '../../../index';

export function createMainSection(): HTMLElement {
  const mainSection: HTMLElement = document.createElement('section');
  mainSection.classList.add('section-chat');

  return mainSection;
}

export function createUsersList(): HTMLElement {
  const usersWrapper: HTMLElement = document.createElement('aside');
  usersWrapper.classList.add('users-wrapper');

  return usersWrapper;
}

export function appendChatElements(): HTMLElement {
  const section: HTMLElement = createMainSection();
  const usersWrapper: HTMLElement = createUsersList();
  const chatArea: HTMLDivElement = createChatArea();
  const searchInput: HTMLInputElement = createSearchUserInput();
  const allUsers: HTMLDivElement = document.createElement('div');
  const list: HTMLUListElement = document.createElement('ul');
  list.classList.add('users-list');
  allUsers.id = 'users';

  section.append(usersWrapper, chatArea);
  usersWrapper.append(searchInput, allUsers);
  allUsers.append(list);

  return section;
}

export function createCompanionInformation(
  name: string,
  status: string
): HTMLDivElement {
  const companionWrapper: HTMLDivElement = document.createElement('div');
  const companionName: HTMLHeadingElement = document.createElement('h1');
  const companionStatus: HTMLSpanElement = document.createElement('span');

  companionWrapper.classList.add('companion-wrapper');
  companionName.classList.add('companion-name');
  companionStatus.classList.add('companion-status');

  companionName.textContent = name;
  companionStatus.textContent = status;

  companionWrapper.append(companionName, companionStatus);

  return companionWrapper;
}

export function createMessageArea(): HTMLDivElement {
  const messageArea: HTMLDivElement = document.createElement('div');
  messageArea.classList.add('message-area');

  return messageArea;
}

export function createMessageInput(): HTMLDivElement {
  const messageInputWrapper: HTMLDivElement = document.createElement('div');
  const messageInput: HTMLTextAreaElement = document.createElement('textarea');
  const messageButton: HTMLButtonElement = createButtonElement(
    'button-message',
    'Send',
    'button',
    () => {
      if (socket && currentUser && targetUser) {
        sendMessage(socket, targetUser);
      }
    }
  );
  const editButton = createButtonElement(
    'button-edit_send',
    'Edit',
    'button',
    () => eventEditMessageButton()
  );
  editButton.style.display = 'none';

  messageInputWrapper.classList.add('message-input_wrapper');
  messageInput.classList.add('text-area_input');
  messageInputWrapper.append(messageInput, messageButton, editButton);

  return messageInputWrapper;
}

export function createChatArea(): HTMLDivElement {
  const chatArea: HTMLDivElement = document.createElement('div');
  const companion: HTMLDivElement = createCompanionInformation('', '');
  const messageArea: HTMLDivElement = createMessageArea();
  const messageInput: HTMLDivElement = createMessageInput();
  chatArea.classList.add('chat-wrapper');
  messageArea.textContent = 'Select a user to start a dialogue';

  chatArea.append(companion, messageArea, messageInput);

  return chatArea;
}
