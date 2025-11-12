import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { environment } from './../../environments/environment';
import { eModulo, UserDTO } from '../models/user-dto';
import { LocalStorageService } from './local-storage.service';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  readonly user_key = 'user';

  private login: boolean = false;
  private bLogin = new BehaviorSubject<boolean>(this.login);
  private user: UserDTO;
  private bUser = new BehaviorSubject<UserDTO>(null);

  constructor(private ls: LocalStorageService) {
    this.loadUser();
  }

  private loadUser(){
    let user = this.ls.get(this.user_key);
    if(user==null){
      console.log('[LS] No existe datos de usuario');
      return;
    }
    this.setUser(user,true);
  }

  getDateISOString(): string{
    return (new Date()).toISOString();
  }

  isLogin(): boolean{
    return this.login;
  }
  isLoginObs(): Observable<boolean>{
    return this.bLogin.asObservable();
  }

  getUser(): UserDTO{
    return this.user;
  }
  getUserObs(): Observable<UserDTO>{
    return this.bUser.asObservable();
  }
  setUser(user: UserDTO, login: boolean){
    this.user = user;
    this.login = login;
    this.refreshUser();
  }

  hasPermission(permision: eModulo): boolean{
    if(this.user==undefined && !environment.production) return true;
    return this.user.LstUsuario_Modulo.find((u)=>u.Modulo_Id==permision)!=undefined;
  }
  isAdmin(): boolean{
    if(this.user==undefined) return false;
    return this.getUser().sUsuLogin=='admin';
  }

  getUserId(): number{
    if(this.user==undefined) return 0;
    return this.user.param1;
  }
  getUserFullName(): string{
    if(this.user==undefined) return 'default';
    return this.user.sPrsNombrePersonal;
  }

  refreshUser(){
    //console.log('update')
    this.bUser.next(this.user);
    this.bLogin.next(this.login);
    this.ls.set(this.user_key,this.user);
  }
  clearUser(){
    this.login = false;
    this.user = null;
    this.ls.rem(this.user_key);
    this.refreshUser();
  }

  unsubscribeUser(){
    this.bLogin.unsubscribe();
    this.bUser.unsubscribe();
  }
}
