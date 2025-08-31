import type { IBaseMessage } from "./base-interface";
export interface IErrorResponse
  extends IBaseMessage<{
    error: string;
  }> {
  type: 'ERROR';
}
