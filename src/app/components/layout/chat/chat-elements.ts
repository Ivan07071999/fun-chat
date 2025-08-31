import {
  createButtonElement,
  // currentUser,
  deleteMessage,
  getEditedMessageParameters,
  // targetUser,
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

export function createMessageElement(
  message: IMessage,
  outgoing: boolean
): HTMLDivElement {
  const messageElement = document.createElement('div');
  const timeAndName = document.createElement('div');
  const nameElement = document.createElement('div');
  const timeElement = document.createElement('div');
  const textElement = document.createElement('div');
  const statusElement = document.createElement('div');
  const buttonsContainer = document.createElement('div');
  const deleteButton = createDeleteButton(message.id);
  messageElement.dataset.messageId = message.id;

  messageElement.dataset.from = message.from;
  messageElement.dataset.to = message.to;

  messageElement.classList.add('message', outgoing ? 'outgoing' : 'incoming');
  timeElement.classList.add('message-time');
  nameElement.classList.add('message-name');
  timeAndName.classList.add('tine-name-wrapper');
  textElement.classList.add('message-text');
  statusElement.classList.add('message-status');
  buttonsContainer.classList.add('buttons-container');

  console.log(message,
    message.from,
    message.to
  );

  const statusText: string = generateStatus(message.status);

  textElement.textContent = message.text;
  timeElement.textContent = new Date(message.datetime)
    .toLocaleTimeString()
    .slice(0, -3);
  statusElement.textContent = statusText;
  const editButton = createButtonElement(
    'button-edit',
    'Edit',
    'button',
    () => getEditedMessageParameters(message.id, message.text)
  );

  nameElement.textContent = outgoing ? `${message.from}11` : `${message.to}22`;

  buttonsContainer.append(editButton, deleteButton, statusElement);
  timeAndName.append(nameElement, timeElement);
  messageElement.append(timeAndName, textElement);

  if (outgoing) {
    messageElement.append(buttonsContainer);
  }

  return messageElement;
}

function generateStatus(status: {
  isDelivered: boolean,
  isReaded: boolean}): string {
  if (status.isDelivered) {
    return '✓';
  } else if (status.isReaded) {
    return  '✓✓';
  } else {
    return '...';
  }
}
