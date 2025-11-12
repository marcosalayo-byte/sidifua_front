import { UserDTO } from './user-dto';

export interface UserLogin {
    isLogin: boolean;
    user: UserDTO;
    date: Date;
}
