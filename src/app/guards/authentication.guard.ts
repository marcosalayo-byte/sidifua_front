import { Injectable } from '@angular/core';
import { UrlTree, Router } from '@angular/router';
import { Observable } from 'rxjs';
import { ApiService } from '../services/api.service';

@Injectable({
  providedIn: 'root'
})
export class AuthenticationGuard  {

  /**
   *
   */
  constructor(private api: ApiService,private router :Router) {}
  canActivate(): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
    console.log('Guard AuthenticationGuard');
      
      if(this.api.estaAutenticado()){
        return true;
      }else{
        this.router.navigateByUrl('login');
        return false;
      }
  }
  
}
