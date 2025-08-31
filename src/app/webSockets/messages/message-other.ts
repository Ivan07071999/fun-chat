import {
  type IUser,
} from '../../index';

export function isChatActive(targetUser: IUser): boolean {
  if (targetUser.isLogined && targetUser.login === targetUser?.login) {
    return true;
  }

  return false;
}
