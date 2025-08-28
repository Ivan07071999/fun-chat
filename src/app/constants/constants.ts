import { connectToServer } from '../index';
export const LOGIN_MIN_LENGTH: number = 4;
export const LOGIN_MAX_LENGTH: number = 12;
export const PASSWORD_MIN_LENGTH: number = 6;
export const PASSWORD_MAX_LENGTH: number = 16;
export const webSocket = await connectToServer();

export const LOGIN_PATTERN: string = String.raw`^\S+$`;
export const PASSWORD_PATTERN: string =
  String.raw`(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{6,16}`;

export const LOGIN_TITLE = `Login must be between ${
  LOGIN_MIN_LENGTH} and ${
  LOGIN_MAX_LENGTH} long, and do not contain spaces.`;

export const PASSWORD_TITLE = `The password must be between
 ${PASSWORD_MIN_LENGTH} and ${PASSWORD_MAX_LENGTH}
  characters long, consist of Latin letters, including at least one number,
  one letter in the entry, and one uppercase letter.`;
