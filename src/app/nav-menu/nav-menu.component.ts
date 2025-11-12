import { Component, OnInit } from '@angular/core';
import { UntypedFormControl } from '@angular/forms';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { IpressDTO } from '../models/ipress-dto';
import { UserDTO } from '../models/user-dto';
import { DataListService } from '../services/data-list.service';
import { ToastService } from '../services/toast.service';
import { UserService } from '../services/user.service';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-nav-menu',
  templateUrl: './nav-menu.component.html',
  styleUrls: ['./nav-menu.component.css']
})
export class NavMenuComponent implements OnInit {
  public isMenuCollapsed = true;

  isLogin$: Observable<boolean>;
  user$: Observable<UserDTO>;
  isAutenticado$:Observable<boolean>;


  ipress$: Observable<IpressDTO[]>;
  //user_ipress = null;
  current_ipress = new UntypedFormControl(0);

  constructor(
    private usersrv: UserService,
    private dt: DataListService,
    private toastr: ToastService,
    private router: Router,
    private api:ApiService
    ){
    
  }

  ngOnInit(){
    this.isLogin$ = this.usersrv.isLoginObs();
    this.user$ = this.usersrv.getUserObs();
    // this.isAutenticado$=this.api.isAutenticadoObs();

    console.log(this.api.estaAutenticado(),'Esta autenticado');
    //

      this.current_ipress.valueChanges.subscribe((value)=>{
        this.dt.setCurrentIpress(value);
      })
    
      //this.ipress$ = this.dt.getIpressObs();
      this.user$.subscribe((u)=>{
        if(u==null) return;
        //this.user_ipress = u.param2;

        //si esta logueado
        this.ipress$ = this.dt.getIpressObs();

        this.dt.getIpressObs().subscribe((d)=>{
          let select = this.dt.searchByIpressId(u.param2);
          if(select==undefined) return;
          //console.log('seteando ipress seleccionada',select);
          this.dt.setSelectIpress(select);
        })
        
        this.dt.setCurrentIpress(u.param2);
        this.current_ipress.setValue(u.param2,{emitEvent:false});
      })
  }

  doLogout(){
    this.usersrv.clearUser();
    // this.toastr.info('Hasta pronto.')
    // this.router.navigate(['/ingresar'])
    this.api.logout();
    this.router.navigate(['/login'])
  }
}
