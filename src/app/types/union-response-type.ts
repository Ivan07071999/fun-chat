import type {
  IErrorResponse,
  IMessageDeleteNotification,
  IMessageDeleteResponse,
  IMessageEditNotification,
  IMessageEditResponse,
  IMessageFromUserResponse,
  IMessageReadNotification,
  IMessageReadResponse,
  IMessageReceivedMessage,
  IMessageSendResponse,
  IUserActiveResponse,
  IUserExternalLoginMessage,
  IUserExternalLogoutMessage,
  IUserLoginResponse,
  IUserLogoutResponse,
} from '../index';

// Объединенные типы ответов
export type AuthResponse =
  | IUserLoginResponse
  | IUserLogoutResponse
  | IErrorResponse;
export type UsersResponse = IUserActiveResponse | IErrorResponse;
export type MessageResponse =
  | IMessageSendResponse
  | IMessageFromUserResponse
  | IMessageReadResponse
  | IMessageDeleteResponse
  | IMessageEditResponse
  | IErrorResponse;

export type ServerNotification =
  | IUserExternalLoginMessage
  | IUserExternalLogoutMessage
  | IMessageReceivedMessage
  | IMessageReadNotification
  | IMessageDeleteNotification
  | IMessageEditNotification;
