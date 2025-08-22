import type { IBaseMessage } from "./base-interface";
// Ошибки
export interface IErrorResponse
  extends IBaseMessage<{
    error: string;
  }> {
  type: 'ERROR';
}
