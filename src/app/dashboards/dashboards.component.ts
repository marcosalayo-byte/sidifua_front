import { Component, inject, OnInit } from "@angular/core";
import { Router } from "@angular/router";
import { Observable } from "rxjs";

import { UserDTO } from "../models/user-dto";
import { IpressDTO } from "../models/ipress-dto";

import { DataListService } from "../services/data-list.service";
import { UserService } from "../services/user.service";
import { ApiService } from "../services/api.service";

@Component({
  selector: "app-dashboards",
  templateUrl: "./dashboards.component.html",
  styleUrls: ["./dashboards.component.css"],
})
export class DashboardsComponent implements OnInit {
  public isMenuCollapsed = true;

  //variables del menu
  isCatalogo$: Observable<boolean>;
  isFua$: Observable<boolean>;
  isAuditoria$: Observable<boolean>;
  isSisMed$: Observable<boolean>;
  isLaboratorio$: Observable<boolean>;
  isUsuario$: Observable<boolean>;
  isReporte$: Observable<boolean>;
  isInformeMedico$: Observable<boolean>;
  isFirmaDigital$: Observable<boolean>;
  // isMostrarBtnNuevo$: Observable<boolean>;

  //23-05-2023
  isLogin$: Observable<boolean>;

  usuario$: Observable<UserDTO>;
  ipress$: Observable<IpressDTO[]>;

  isAutenticado$: Observable<boolean>;

  constructor(
    private router: Router,
    private dtLstService: DataListService,
    private usersrv: UserService,
    private apiService: ApiService
  ) {}

  ngOnInit() {

    this.isLogin$ = this.usersrv.isLoginObs();
    this.usuario$ = this.usersrv.getUserObs();
    this.isAutenticado$ = this.apiService.isAutenticadoObs;

    //Menu
    this.isCatalogo$ = this.apiService.isCatalogoObs;
    this.isFua$ = this.apiService.isFuaObs;
    this.isAuditoria$ = this.apiService.isAuditoriaObs;
    this.isSisMed$ = this.apiService.isSisMedObs;
    this.isLaboratorio$ = this.apiService.isLaboratorioObs;
    this.isUsuario$ = this.apiService.isUsuarioObs;
    this.isReporte$ = this.apiService.isReporteObs;
    this.isInformeMedico$ = this.apiService.isInformeMedicoObs;
    this.isFirmaDigital$ = this.apiService.isFirmaDigitalObs;

    this.obtenerValorObservableUsuario();
    this.obtenerValorObservableIsCatalogo();
    this.obtenerValorObservableIsFua();
    this.obtenerValorObservableIsAuditoria();
    this.obtenerValorObservableIsSisMed();
    this.obtenerValorObservableIsLaboratorio();
    this.obtenerValorObservableIsUsuario();
    this.obtenerValorObservableIsReporte();
    this.obtenerValorObservableIsInformeMedico();
    this.obtenerValorObservableIsFirmaDigital();
    // this.obtenerValorObservableIsMostrarBtnNuevo();

    this.usuario$.subscribe((u) => {
      if (u == null) return;
      //si esta logueado
      this.ipress$ = this.dtLstService.getIpressObs();

      this.dtLstService.getIpressObs().subscribe((d) => {
        let select = this.dtLstService.searchByIpressId(u.param2);

        if (select == undefined) return;
        //console.log('seteando ipress seleccionada',select);
        this.dtLstService.setSelectIpress(select);
      });

      this.dtLstService.setCurrentIpress(u.param2);
      // this.current_ipress.setValue(u.param2,{emitEvent:false});
    });
  }

  // Metodos

  Logout() {
    this.usersrv.clearUser();
    this.apiService.logout();
    this.router.navigate(["/login"]);
  }

  obtenerValorObservableUsuario(): void {
    this.usuario$.subscribe((valor) => {
      console.log(valor);
    });
  }

  obtenerValorObservableIsCatalogo(): void {
    this.isCatalogo$.subscribe((valor) => {
      // console.log('isCatalogo',valor);
    });
  }

  obtenerValorObservableIsFua(): void {
    this.isFua$.subscribe((valor) => {
      // console.log('isFua',valor);
    });
  }

  obtenerValorObservableIsAuditoria(): void {
    this.isAuditoria$.subscribe((valor) => {
      // console.log('isAuditoria',valor);
    });
  }

  obtenerValorObservableIsSisMed(): void {
    this.isSisMed$.subscribe((valor) => {
      // console.log('isSisMed',valor);
    });
  }

  obtenerValorObservableIsLaboratorio(): void {
    this.isLaboratorio$.subscribe((valor) => {
      // console.log("isLaboratorio", valor);
    });
  }

  obtenerValorObservableIsUsuario(): void {
    this.isUsuario$.subscribe((valor) => {
      // console.log('isUsuario',valor);
    });
  }

  obtenerValorObservableIsReporte(): void {
    this.isReporte$.subscribe((valor) => {
      // console.log("isReporte", valor);
    });
  }
  obtenerValorObservableIsInformeMedico(): void {
    this.isInformeMedico$.subscribe((valor) => {
      // console.log('isInformeMedico',valor);
    });
  }
  obtenerValorObservableIsFirmaDigital(): void {
    this.isFirmaDigital$.subscribe((valor) => {
      // console.log('isFirmaDigital',valor);
    });
  }

  // obtenerValorObservableIsMostrarBtnNuevo(): void {
  //   this.isMostrarBtnNuevo$.subscribe((valor) => {
  //     // console.log(valor,'boton ');
  //   });
  // }
}
