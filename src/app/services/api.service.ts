import { environment } from "../../environments/environment";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { BehaviorSubject, Observable, ReplaySubject } from "rxjs";
import { ApiResponse } from "../models/api-response";
import { SISResponse } from "../models/sis-response";
import { UserService } from "./user.service";
import { Router } from "@angular/router";
import { EnuMenuGeneral } from "../enum/enu-menu-general.enum";
import { MenuGeneral } from "../models/menuGeneral";

const endPoint: string = environment.UrlApi;

interface FMSAC_Config {
  noParseDates?: string[];
  noParseNumbers?: string[];
}

@Injectable({
  providedIn: "root",
})
export class ApiService {
  oClase: any;

  private autenticado: boolean = false;
  private _Autenticado = new BehaviorSubject<boolean>(false);

  //Menu
  private _isCatalogo = new BehaviorSubject<boolean>(false);
  private _isFua = new BehaviorSubject<boolean>(false);
  private _isFirmaDigital = new BehaviorSubject<boolean>(false);
  private _isAuditoria = new BehaviorSubject<boolean>(false);
  private _isSisMed = new BehaviorSubject<boolean>(false);
  private _isLaboratorio = new BehaviorSubject<boolean>(false);
  private _isUsuario = new BehaviorSubject<boolean>(false);
  private _isReporte = new BehaviorSubject<boolean>(false);
  private _isInformeMedico = new BehaviorSubject<boolean>(false);

  private _isMostrarBtnNuevo = new BehaviorSubject<boolean>(false);

  private _sRutaLink = new BehaviorSubject<string>("");
  private _idFua = new BehaviorSubject<number>(0);
  private _nNroExpiracion = new BehaviorSubject<number>(0);

  private enuMenuGeneral: EnuMenuGeneral;

  private oMenuGeneralObs = new BehaviorSubject<MenuGeneral>(null);
  menuGeneral: MenuGeneral = {
    catalogo: false,
    fua: false,
    firmaDigital: false,
    auditoria: false,
    sisMed: false,
    laboratorio: false,
    usuario: false,
    reporte: false,
    informeMedico: false,
  };

  /*variable general para token*/
  userToken: string;

  loadings: string[] = [];
  loadings$ = new BehaviorSubject<string[]>([]);
  loading$ = new ReplaySubject<boolean>(0);

  constructor(
    private http: HttpClient,
    private usersrv: UserService,
    private router: Router
  ) {
    this.leerToken();
  }

  public guardarToken(idToken: string) {
    localStorage.setItem("token", idToken);

    let hoy = new Date();
    hoy.setSeconds(3000);
    localStorage.setItem("Expira", hoy.getTime().toString());
  }

  public leerToken() {
    if (localStorage.getItem("token")) {
      this.userToken = localStorage.getItem("token");
      console.log("this.userToken");
      console.log(this.userToken);
    } else {
      this.userToken = "";
    }
    return this.userToken;
  }

  estaAutenticado(): boolean {
    // Asegúrate de obtener el token guardado
    this.userToken = localStorage.getItem("token") || "";

    console.log("Estamos en el metodo estaAutenticado");
    if (this.userToken.length < 2) {
      this._Autenticado.next(false);
      this._isCatalogo.next(false);
      return false;
    }

    // Usa la misma clave que usas al guardar
    const expira = Number(localStorage.getItem("Expira"));
    const expiraDate = new Date();
    expiraDate.setTime(expira);

    if (expiraDate > new Date()) {
      this._Autenticado.next(true);
      console.log(
        "token:",
        this.userToken,
        "expira:",
        expira,
        "ahora:",
        new Date().getTime()
      );
      return true;
    } else {
      console.log("EN LA PARTE DEL FALSE");
      this._Autenticado.next(false);
      return false;
    }
  }

  get isAutenticadoObs(): Observable<boolean> {
    return this._Autenticado.asObservable();
  }

  editIsAutenticadoObs(valor: boolean) {
    this._Autenticado.next(valor);
  }

  logout() {
    this._Autenticado.next(false);
    this._isCatalogo.next(false);
    this._isFua.next(false);
    this._isFirmaDigital.next(false);
    this._isAuditoria.next(false);
    this._isSisMed.next(false);
    this._isLaboratorio.next(false);
    this._isUsuario.next(false);
    this._isReporte.next(false);
    this._isInformeMedico.next(false);
    this._isMostrarBtnNuevo.next(false);

    this._sRutaLink.next("");
    this._idFua.next(0);
    this._nNroExpiracion.next(0);

    localStorage.removeItem("token");
    this.router.navigateByUrl("/login");
  }

  /***********************************************Menu General**********************************************/
  //ok
  get isCatalogoObs(): Observable<boolean> {
    return this._isCatalogo.asObservable();
  }
  editCatalogoObs(valor: boolean) {
    this._isCatalogo.next(valor);
  }
  //ok
  get isFuaObs(): Observable<boolean> {
    return this._isFua.asObservable();
  }
  editFuaObs(valor: boolean) {
    this._isFua.next(valor);
  }

  get isFirmaDigitalObs(): Observable<boolean> {
    return this._isFirmaDigital.asObservable();
  }
  editFirmaDigitalObs(valor: boolean) {
    this._isFirmaDigital.next(valor);
  }

  get isAuditoriaObs(): Observable<boolean> {
    return this._isAuditoria.asObservable();
  }
  editAuditoriaObs(valor: boolean) {
    this._isAuditoria.next(valor);
  }

  get isInformeMedicoObs(): Observable<boolean> {
    return this._isInformeMedico.asObservable();
  }
  editInformeMedicoObs(valor: boolean) {
    this._isInformeMedico.next(valor);
  }

  get isSisMedObs(): Observable<boolean> {
    return this._isSisMed.asObservable();
  }
  editSisMedObs(valor: boolean) {
    this._isSisMed.next(valor);
  }

  get isLaboratorioObs(): Observable<boolean> {
    return this._isLaboratorio.asObservable();
  }
  editLaboratorioObs(valor: boolean) {
    this._isLaboratorio.next(valor);
  }
  get isUsuarioObs(): Observable<boolean> {
    return this._isUsuario.asObservable();
  }

  editUsuarioObs(valor: boolean) {
    this._isUsuario.next(valor);
  }

  get isReporteObs(): Observable<boolean> {
    return this._isReporte.asObservable();
  }

  editReporteObs(valor: boolean) {
    this._isReporte.next(valor);
  }

  get isMostrarBtnNuevo(): Observable<boolean> {
    return this._isMostrarBtnNuevo.asObservable();
  }
  editMostrarBtnNuevoObs(valor: boolean) {
    this._isMostrarBtnNuevo.next(valor);
  }

  get isIdFuaObs(): Observable<number> {
    return this._idFua.asObservable();
  }
  editIdFuaObs(valor: number) {
    this._idFua.next(valor);
  }
  //
  get isRutaLinkObs(): Observable<string> {
    return this._sRutaLink.asObservable();
  }
  editRutaLinkObs(valor: string) {
    this._sRutaLink.next(valor);
  }
  //

  get isNroExpiracionObs(): Observable<number> {
    return this._nNroExpiracion.asObservable();
  }
  editNroExpiracionObs(valor: number) {
    this._nNroExpiracion.next(valor);
  }

  isLoading(): Observable<boolean> {
    return this.loading$.asObservable();
  }
  setLoadingStop() {
    this.loading$.next(false);
  }
  setLoadingStart() {
    this.loading$.next(true);
  }
  isLoadingAt(key: string): Observable<boolean> {
    // console.log('buscando loading:',key,'en',this.loadings);
    if (this.loadings.indexOf(key) > -1) {
      // console.log('encontro')
      return this.loading$.asObservable();
    }
    return new ReplaySubject<boolean>(0);
  }
  getLoader(): Observable<string[]> {
    return this.loadings$.asObservable();
  }
  setLoader(key: string) {
    this.loadings.push(key);
    this.loadings$.next(this.loadings);
  }
  remLoader(key: string) {
    this.loadings = this.loadings.filter((i) => i !== key);
    this.loadings$.next(this.loadings);
  }

  private getURL(path: string): string {
    return `${endPoint}${path}`;
  }

  private getUsuLogin() {
    let user = this.usersrv.getUser();
    if (user == undefined) return "";
    return user.sUsuLogin;
  }
  private getUsuParam() {
    let user = this.usersrv.getUser();
    if (user == undefined) return "";
    return "_" + user.param1;
  }

  query(path: string, body: {}): Observable<ApiResponse> {
    let request = {
      headerRequest: {
        consumer: {
          sysCode: "string",
          countryCode: "string",
        },
        trace: {
          service: {
            version: "string",
            name: "string",
            operation: "string",
          },
          clientReqTimestamp: "string",
          reqTimestamp: "string",
          responseTimestamp: "string",
          login: this.getUsuLogin(),
          businessID: "1",
          hidden: "FMSAC-V1" + this.getUsuParam(),
          traceID: "string",
        },
      },
      bodyRequest: body,
    };

    let options = { withCredentials: false };
    return this.http.post<ApiResponse>(this.getURL(path), request, options);
  }

  parseFMSAC(data: object, config: FMSAC_Config = null) {
    for (let prop in data) {
      if (prop.match(/^d/)) {
        let date = data[prop];
        if (date == "" || date == null) date = "1900-01-01"; //for default

        if (config == null || !config.noParseDates?.includes(prop)) {
          const parsed = new Date(`${date}T00:00:00.000Z`);
          data[prop] = !isNaN(parsed.getTime()) ? parsed.toISOString() : null;
        }
      }

      if (prop.match(/^n/)) {
        if (
          config != null &&
          config.noParseNumbers != undefined &&
          config.noParseNumbers.includes(prop)
        ) {
        } else if (typeof data[prop] == "boolean") {
          data[prop] = data[prop] ? 1 : 0;
        } else if (!isNaN(parseFloat(data[prop]))) {
          data[prop] = parseFloat(data[prop]);
        }
      }
    }
    return data;
  }

  sis(dni: string, tdi: number): Observable<SISResponse> {
    let td = "DNI";
    if (tdi == 3) td = "CE";
    const url = `http://colibri-fm.ddns.net:8088/webservices/SIS/api/sis/${td}/${dni}`;
    return this.http.get<SISResponse>(url);
  }

  get(path: string, params?: { [key: string]: any }): Observable<any> {
    const url = this.getURL(path);

    if (params) {
      let httpParams = new HttpParams();
      Object.keys(params).forEach((k) => {
        const v = params[k];
        if (v !== undefined && v !== null) {
          httpParams = httpParams.set(k, String(v));
        }
      });
      return this.http.get<any>(url, { params: httpParams });
    }

    return this.http.get<any>(url);
  }
}
