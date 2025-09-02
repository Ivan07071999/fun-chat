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
  IUserInactiveResponse,
  IUserLoginResponse,
  IUserLogoutResponse,
} from '../index';

export type AuthResponse =
  | IUserLoginResponse
  | IUserLogoutResponse
  | IErrorResponse;
export type UsersResponse =
  | IUserActiveResponse
  | IUserInactiveResponse
  | IErrorResponse;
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

export type IServerResponse =
    IUserLoginResponse | IErrorResponse;
