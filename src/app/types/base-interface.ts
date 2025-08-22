// export interface IUserLogin {
//   id: string;
//   type: string;
//   payload: {
//     user: {
//       login: string;
//       password: string;
//     };
//   };
// }

// export interface IFormValues {
//   login: string;
//   password: string;
// }

// export interface IBaseMessage {
//   id: string;
//   type: string;
// }

// export interface IUserLoginSuccessResponse {
//   type: 'USER_LOGIN';
//   payload: {
//     user: {
//       login: string;
//       isLogined: boolean;
//     };
//   };
// }

// export interface IErrorResponse extends IBaseMessage {
//   type: 'ERROR';
//   payload: {
//     error: string;
//   };
// }

// export interface IRegistrationMessage {
//   id: string;
//   type: 'USER_LOGIN';
//   payload: {
//     user: {
//       login: string;
//       password: string;
//     };
//   };
// }

// export interface IUserLoginSuccessResponse extends IBaseMessage {
//   type: 'USER_LOGIN';
//   payload: {
//     user: {
//       login: string;
//       isLogined: boolean;
//     };
//   };
// }

// export interface IErrorResponse {
//   type: 'ERROR';
//   payload: {
//     error: string;
//   };
// }

// export type RegistrationResponse = IUserLoginSuccessResponse | IErrorResponse;



// Базовый интерфейс с дженериком
export interface IBaseMessage<TPayload = unknown> {
  id: string | null;
  type: string;
  payload: TPayload;
}

// Пользователь
export interface IUser {
  login: string;
  isLogined: boolean;
}
