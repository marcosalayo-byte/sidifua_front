import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { environment } from './../../environments/environment';
import { eModulo } from '../models/user-dto';
import { ToastService } from '../services/toast.service';
import { UserService } from '../services/user.service';

@Injectable({
  providedIn: 'root'
})
export class UserGeneralGuard  {
  constructor(private usersrv: UserService, private toastr: ToastService){}
  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
      if(!environment.production) return true;
      if(!this.usersrv.hasPermission(eModulo.GENERAL)){
        this.toastr.error('No tienes permiso para acceder a esta seccion');
      }
    return this.usersrv.hasPermission(eModulo.GENERAL);
  }
  
}
