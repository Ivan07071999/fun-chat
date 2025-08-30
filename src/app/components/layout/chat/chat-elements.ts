import {
  createButtonElement,
  deleteMessage,
  type IMessage,
  type IUser,
} from '../../../index';

export function createDeleteButton(
  deletedID: string | undefined
): HTMLButtonElement {
  const deleteButton = createButtonElement('delete-button', '✕', 'button', () =>
    deleteMessage(deletedID)
  );

  return deleteButton;
}

export function createMessageElement(
  message: IMessage,
  outgoing: boolean
): {
  currentMessage: HTMLDivElement;
  userName: HTMLDivElement;
} {
  const messageElement = document.createElement('div');
  const timeAndName = document.createElement('div');
  const nameElement = document.createElement('div');
  const timeElement = document.createElement('div');
  const textElement = document.createElement('div');
  messageElement.dataset.messageId = message.id;

  messageElement.classList.add('message', outgoing ? 'outgoing' : 'incoming');
  timeElement.classList.add('message-time');
  nameElement.classList.add('message-name');
  timeAndName.classList.add('tine-name-wrapper');
  textElement.classList.add('message-text');

  textElement.textContent = message.text;
  timeElement.textContent = new Date(message.datetime).toLocaleTimeString();

  timeAndName.append(nameElement, timeElement);
  messageElement.append(timeAndName, textElement);
  return {
    currentMessage: messageElement,
    userName: nameElement,
  };
}

export function updateChatElement(targetUserParameter: IUser): void {
  const companionName =
    document.querySelector<HTMLHeadingElement>('.companion-name');
  const companionStatus =
    document.querySelector<HTMLSpanElement>('.companion-status');
  const areaText = document.querySelector<HTMLDivElement>('.message-area');
  const status = targetUserParameter.isLogined ? 'Online' : 'Offline';

  if (companionName && companionStatus && areaText) {
    companionName.textContent = targetUserParameter.login;
    companionStatus.textContent = status;
    areaText.textContent = '';
  }
  console.log(targetUserParameter.isLogined, 'Статус пользователя');
}
