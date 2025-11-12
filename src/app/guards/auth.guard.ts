import { Injectable } from '@angular/core';
// import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree } from '@angular/router';
import { ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree, Router } from '@angular/router';
import { Observable } from 'rxjs';
import { environment } from './../../environments/environment';
import { UserService } from '../services/user.service';
import { ApiService } from '../services/api.service';

@Injectable({
  providedIn: 'root'
})
/**/ 
export class AuthGuard  {

  constructor(private usersrv: UserService) {}
  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
      if(!environment.production) return true;
    return this.usersrv.isLogin();
  }
  
}
/**/

/*export class AuthGuard implements CanActivate {

  // constructor(private usersrv: UserService) {}
  constructor(private api: ApiService,private router :Router) {}

  canActivate(): boolean {
      console.log('Guard');
      
      if(this.api.estaAutenticado()){
        return true;
      }else{
        this.router.navigateByUrl('/login');
        return false;
      }
  }
  
}
*/
