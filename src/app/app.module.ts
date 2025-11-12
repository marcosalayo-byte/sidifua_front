import { BrowserModule } from "@angular/platform-browser";
import { NgModule, NO_ERRORS_SCHEMA } from "@angular/core";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { HttpClientModule } from "@angular/common/http";
import { RouterModule } from "@angular/router";
import { BrowserAnimationsModule } from "@angular/platform-browser/animations";
// import { NgxMaskIonicModule } from 'ngx-mask-ionic';

import { AppComponent } from "./app.component";
import { NavMenuComponent } from "./nav-menu/nav-menu.component";
import { HomeComponent } from "./home/home.component";
import {
  NgbActiveModal,
  NgbDateAdapter,
  NgbDateParserFormatter,
  NgbModule,
} from "@ng-bootstrap/ng-bootstrap";
import { LoginComponent } from "./components/user/login/login.component";
import { DatosGeneralesComponent } from "./components/fua/datos-generales/datos-generales.component";
import { ActividadesPreventivasComponent } from "./components/fua/actividades-preventivas/actividades-preventivas.component";
import { DiagnosticoComponent } from "./components/fua/diagnostico/diagnostico.component";
import { FuaIndexComponent } from "./components/fua/fua-index/fua-index.component";
import { FirmaDigitalComponent } from "./components/firma-digital/firma-digital.component";
import { NuevoDiagnosticoComponent } from "./modals/diagnostico/nuevo-diagnostico/nuevo-diagnostico.component";
import {
  FaIconLibrary,
  FontAwesomeModule,
} from "@fortawesome/angular-fontawesome";
import {
  faArrowCircleDown,
  faArrowCircleUp,
  faCheck,
  faCubes,
  faEdit,
  faFilePdf,
  faHandHoldingMedical,
  faHospital,
  faLock,
  faMedkit,
  faNotesMedical,
  faPills,
  faPlus,
  faPrescriptionBottle,
  faRocket,
  faSpinner,
  faSyringe,
  faTimesCircle,
  faTrash,
  faTrashAlt,
  faUserMd,
} from "@fortawesome/free-solid-svg-icons";
import { DiagnosticoProductosComponent } from "./components/fua/diagnostico-productos/diagnostico-productos.component";
import { DiagnosticoDispositivosComponent } from "./components/fua/diagnostico-dispositivos/diagnostico-dispositivos.component";
import { DiagnosticoProcedimientosComponent } from "./components/fua/diagnostico-procedimientos/diagnostico-procedimientos.component";
import { DiagnosticoSubcomponentesComponent } from "./components/fua/diagnostico-subcomponentes/diagnostico-subcomponentes.component";
import { NuevoProductoComponent } from "./modals/diagnostico/nuevo-producto/nuevo-producto.component";
import { ToastrModule } from "ngx-toastr";
import { DiagnosticoTableDispositivosComponent } from "./components/fua/diagnostico-table-dispositivos/diagnostico-table-dispositivos.component";
import { DiagnosticoTableProductosComponent } from "./components/fua/diagnostico-table-productos/diagnostico-table-productos.component";
import { NuevoDispositivoComponent } from "./modals/diagnostico/nuevo-dispositivo/nuevo-dispositivo.component";
import { DiagnosticoTableProcedimientosComponent } from "./components/fua/diagnostico-table-procedimientos/diagnostico-table-procedimientos.component";
import { NuevoProcedimientoComponent } from "./modals/diagnostico/nuevo-procedimiento/nuevo-procedimiento.component";
import { DiagnosticoTableSubcomponentesComponent } from "./components/fua/diagnostico-table-subcomponentes/diagnostico-table-subcomponentes.component";
import { NuevoSubcomponenteComponent } from "./modals/diagnostico/nuevo-subcomponente/nuevo-subcomponente.component";
import { FuaNuevoComponent } from "./components/fua/fua-nuevo/fua-nuevo.component";
import { LoaderComponent } from "./utils/loader/loader.component";
import { CustomDateAdapterService } from "./services/custom-date-adapter.service";
import { AuthGuard } from "./guards/auth.guard";
import { UserGeneralGuard } from "./guards/user-general.guard";
import { TableEmptyComponent } from "./utils/table-empty/table-empty.component";
import { ObservacionesComponent } from "./components/fua/observaciones/observaciones.component";
import { NuevaObservacionComponent } from "./modals/observacion/nueva-observacion/nueva-observacion.component";
import { ConfirmaEntregaComponent } from "./modals/diagnostico/confirma-entrega/confirma-entrega.component";
import { ConfirmaEntregaProductoComponent } from "./modals/diagnostico/confirma-entrega-producto/confirma-entrega-producto.component";
import { ConfirmaEntregaDispositivoComponent } from "./modals/diagnostico/confirma-entrega-dispositivo/confirma-entrega-dispositivo.component";
import { ShowInDevDirective } from "./directives/show-in-dev.directive";
import { ConfirmacionComponent } from "./modals/general/confirmacion/confirmacion.component";
import { FuaPDFComponent } from "./components/fua/fua-pdf/fua-pdf.component";
import { ShowCheckComponent } from "./utils/show-check/show-check.component";
import { VacunasComponent } from "./components/fua/vacunas/vacunas.component";
import { SisInfoComponent } from "./modals/sis/sis-info/sis-info.component";
import { BuscarCIEComponent } from "./modals/diagnostico/buscar-cie/buscar-cie.component";

import { Cie10Component } from "./components/masters/cie10/cie10.component";
import { Cie10ConsultarComponent } from "./components/masters/cie10-consultar/cie10-consultar.component";
import { ProcedimientoComponent } from "./components/masters/procedimiento/procedimiento.component";
import { ProcedimientoConsultarComponent } from "./components/masters/procedimiento-consultar/procedimiento-consultar.component";
import { MedicamentoComponent } from "./components/masters/medicamento/medicamento.component";
import { MedicamentoConsultarComponent } from "./components/masters/medicamento-consultar/medicamento-consultar.component";
import { SubcomponenteComponent } from "./components/masters/subcomponente/subcomponente.component";
import { SubcomponenteConsultarComponent } from "./components/masters/subcomponente-consultar/subcomponente-consultar.component";
import { FilterPipe } from "./pipes/filter.pipe";
import { AuthenticationGuard } from "./guards/authentication.guard";
import { NotfountComponent } from "./components/notfount/notfount.component";
import { DashboardsComponent } from "./dashboards/dashboards.component";
import { MenuGeneralComponent } from "./shared/menu-general/menu-general.component";
import { InformacionCuentaComponent } from "./shared/informacion-cuenta/informacion-cuenta.component";
import { UsuarioConsultarComponent } from "./components/masters/usuario-consultar/usuario-consultar.component";
import { PermisoUsuarioComponent } from "./components/configurators/permiso-usuario/permiso-usuario.component";
import { UsuarioComponent } from "./components/masters/usuario/usuario.component";
import { ReglaConsultarComponent } from "./components/masters/regla-consultar/regla-consultar.component";
import { ReglaComponent } from "./components/masters/regla/regla.component";
import { FooterComponent } from "./shared/footer/footer.component";
import { IpressComponent } from "./components/masters/ipress/ipress.component";
import { IpressConsultarComponent } from "./components/masters/ipress-consultar/ipress-consultar.component";
import { IpressNumeracionComponent } from "./components/masters/ipress-numeracion/ipress-numeracion.component";
import { PrestacionConsultarComponent } from "./components/masters/prestacion-consultar/prestacion-consultar.component";
import { PrestacionComponent } from "./components/masters/prestacion/prestacion.component";
import { FuaRecetaComponent } from "./components/fua/fua-receta/fua-receta.component";
import { CambiarClaveComponent } from "./shared/cambiar-clave/cambiar-clave.component";

import { ScrollButtonsComponent } from "./shared/scroll-buttons/scroll-buttons.component";
import { ScrollButtonsDownComponent } from "./shared/scroll-buttons-down/scroll-buttons-down.component";
import { ScrollButtonsUpComponent } from "./shared/scroll-buttons-up/scroll-buttons-up.component";

//Laboratorio
import { ExamenDatosComponent } from "./components/laboratory/examen-datos/examen-datos.component";
import { ExamenPersonaComponent } from "./components/laboratory/examen-persona/examen-persona.component";
import { FuaAuditoriaComponent } from "./components/audit/fua-auditoria/fua-auditoria.component";
import { FuaAuditoriaVerComponent } from "./components/audit/fua-auditoria-ver/fua-auditoria-ver.component";
import { FuaAprobarComponent } from "./components/fua/fua-aprobar/fua-aprobar.component";

// Maestros: 06.08.2025
import { ExamenComponent } from "./components/masters/examen/examen.component";
import { ExamenConsultarComponent } from "./components/masters/examen-consultar/examen-consultar.component";
import { ExamenCampoComponent } from "./components/masters/examen-campo/examen-campo.component";
import { FuaEnviarComponent } from "./components/audit/fua-enviar/fua-enviar.component";
import { SisEnviarComponent } from "./components/audit/sis-enviar/sis-enviar.component";
import { FuaProfesionalesComponent } from "./components/reports/fua-profesionales/fua-profesionales.component";
import { MediacmentosEtareoComponent } from "./components/reports/mediacmentos-etareo/mediacmentos-etareo.component";
import { InsumosEtareoComponent } from "./components/reports/insumos-etareo/insumos-etareo.component";
import { ProcedimientosEtareoComponent } from "./components/reports/procedimientos-etareo/procedimientos-etareo.component";
import { ServiciosEtareoComponent } from "./components/reports/servicios-etareo/servicios-etareo.component";
import { AtencionesDetalladoComponent } from "./components/reports/atenciones-detallado/atenciones-detallado.component";
import { DiagnosticosDetalladoComponent } from "./components/reports/diagnosticos-detallado/diagnosticos-detallado.component";
import { MedicamentosDetalladoComponent } from "./components/reports/medicamentos-detallado/medicamentos-detallado.component";
import { InsumosDetalladoComponent } from "./components/reports/insumos-detallado/insumos-detallado.component";
import { ProcedimientosDetalladoComponent } from "./components/reports/procedimientos-detallado/procedimientos-detallado.component";
import { ExamenListaPendienteComponent } from "./components/laboratory/examen-lista-pendiente/examen-lista-pendiente.component";
import { FuaSinProcedimientosComponent } from "./components/laboratory/fua-sin-procedimientos/fua-sin-procedimientos.component";
import { ProductoSanitarioConsultarComponent } from "./components/masters/productosanitario-consultar/productosanitario-consultar.component";
import { ProductoSanitarioComponent } from "./components/masters/productosanitario/productosanitario.component";
import { ProcedimientoLaboratorioComponent } from "./components/laboratory/procedimiento-laboratorio/procedimiento-laboratorio.component";
import { InformesIndexComponent } from "./components/informes/informes-index/informes-index.component";
import { InformesMedicosComponent } from "./components/informes/informes-medicos/informes-medicos.component";
import { ErrorPaqueteComponent } from './modals/audit/error-paquete/error-paquete.component';
import { ErrorFuaComponent } from './modals/audit/error-fua/error-fua.component';
import { DetallePaqueteComponent } from './modals/audit/detalle-paquete/detalle-paquete.component';
import { EstadoProcesoComponent } from './modals/audit/estado-proceso/estado-proceso.component';
import { ExamenHistoricoComponent } from "./components/laboratory/examen-historico/examen-historico.component";
import { ExamenListaComponent } from "./components/laboratory/examen-lista/examen-lista.component";
import { MedicamentoListaComponent } from "./components/farmacia/medicamento-lista/medicamento-lista.component";
import { MedicamentoEntregaComponent } from "./components/farmacia/medicamento-entrega/medicamento-entrega.component";

@NgModule({
  declarations: [
    AppComponent,
    NavMenuComponent,
    HomeComponent,
    LoginComponent,
    //FuaIndexComponent,
    DatosGeneralesComponent,
    ActividadesPreventivasComponent,
    DiagnosticoComponent,
    NuevoDiagnosticoComponent,
    DiagnosticoProductosComponent,
    DiagnosticoDispositivosComponent,
    DiagnosticoProcedimientosComponent,
    DiagnosticoSubcomponentesComponent,
    NuevoProductoComponent,
    DiagnosticoTableDispositivosComponent,
    DiagnosticoTableProductosComponent,
    NuevoDispositivoComponent,
    DiagnosticoTableProcedimientosComponent,
    NuevoProcedimientoComponent,
    DiagnosticoTableSubcomponentesComponent,
    NuevoSubcomponenteComponent,
    FuaNuevoComponent,
    TableEmptyComponent,
    ObservacionesComponent,
    NuevaObservacionComponent,
    ConfirmaEntregaComponent,
    ConfirmaEntregaProductoComponent,
    ConfirmaEntregaDispositivoComponent,
    ShowInDevDirective,
    ConfirmacionComponent,
    VacunasComponent,
    SisInfoComponent,
    BuscarCIEComponent,

    // NavGeneralComponent,
    Cie10Component,
    Cie10ConsultarComponent,
    ProcedimientoComponent,
    ProcedimientoConsultarComponent,
    MedicamentoComponent,
    MedicamentoConsultarComponent,
    SubcomponenteComponent,
    SubcomponenteConsultarComponent,
    FilterPipe,
    NotfountComponent,
    DashboardsComponent,
    MenuGeneralComponent,
    InformacionCuentaComponent,
    UsuarioConsultarComponent,
    PermisoUsuarioComponent,
    UsuarioComponent,
    ReglaConsultarComponent,
    ReglaComponent,
    FooterComponent,
    IpressComponent,
    IpressConsultarComponent,
    IpressNumeracionComponent,
    PrestacionConsultarComponent,
    PrestacionComponent,
    FuaRecetaComponent,
    CambiarClaveComponent,
    ScrollButtonsComponent,
    ScrollButtonsDownComponent,
    ScrollButtonsUpComponent,
    ExamenComponent, //06.08.2025
    ExamenConsultarComponent,
    IpressNumeracionComponent,
    ExamenCampoComponent,
    FuaEnviarComponent,
    SisEnviarComponent,
    FuaProfesionalesComponent,
    MediacmentosEtareoComponent,
    InsumosEtareoComponent,
    ProcedimientosEtareoComponent,
    ServiciosEtareoComponent,
    AtencionesDetalladoComponent,
    DiagnosticosDetalladoComponent,
    MedicamentosDetalladoComponent,
    InsumosDetalladoComponent,
    ProcedimientosDetalladoComponent,
    FuaSinProcedimientosComponent,
    ProcedimientoLaboratorioComponent,
    ErrorPaqueteComponent,
    ErrorFuaComponent,
    DetallePaqueteComponent,
    EstadoProcesoComponent,
  ],
  imports: [
    BrowserModule.withServerTransition({ appId: "ng-cli-universal" }),
    HttpClientModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule.forRoot(
      [
        //23-05-2023
        { path: "login", component: LoginComponent },
        { path: "", pathMatch: "full", redirectTo: "login" },
        { path: "general", component: MenuGeneralComponent },
        //  { path: 'footer', component: FooterComponent},
        {
          path: "home",
          component: HomeComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },

        {
          path: "fua/:fua_id/edit",
          component: FuaNuevoComponent,
          canActivate: [AuthGuard],
        },
        {
          path: "fua/:fua_id/pdf",
          component: FuaPDFComponent,
          canActivate: [AuthGuard],
        },
        {
          path: "firma-digital/:fua_id/pdf",
          component: FuaPDFComponent,
          canActivate: [AuthGuard],
        },
        {
          path: "fua/nuevo",
          component: FuaNuevoComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },
        {
          path: "fua",
          component: FuaIndexComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },
        {
          path: "receta/:Fua_Id",
          component: FuaRecetaComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },
        {
          path: "firma-digital",
          component: FirmaDigitalComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },
        {
          path: "cie10/:Cie10_Id",
          component: Cie10Component,
          canActivate: [AuthGuard, UserGeneralGuard],
        },
        {
          path: "cie10consultar",
          component: Cie10ConsultarComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },
        {
          path: "procedimiento/:Procedimiento_Id",
          component: ProcedimientoComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },
        {
          path: "procedimientoconsultar",
          component: ProcedimientoConsultarComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },
        {
          path: "medicamento/:Medicamento_Id",
          component: MedicamentoComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },
        {
          path: "medicamentoconsultar",
          component: MedicamentoConsultarComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },
        {
          path: "insumo/:ProductoSanitario_Id",
          component: ProductoSanitarioComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },
        {
          path: "insumoconsultar",
          component: ProductoSanitarioConsultarComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },
        {
          path: "subcomponente/:SubComponente_id",
          component: SubcomponenteComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },
        {
          path: "subcomponenteconsultar",
          component: SubcomponenteConsultarComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },
        {
          path: "regla/:Regla_Id",
          component: ReglaComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },
        {
          path: "reglaconsultar",
          component: ReglaConsultarComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },

        {
          path: "usuarioconsultar",
          component: UsuarioConsultarComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },
        {
          path: "usuario/:Usuario_Id",
          component: UsuarioComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },

        {
          path: "ipressconsultar",
          component: IpressConsultarComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },
        {
          path: "ipress/:Ipress_Id",
          component: IpressComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },
        {
          path: "ipressnumeracion/:Ipress_Id",
          component: IpressNumeracionComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },

        {
          path: "prestacionconsultar",
          component: PrestacionConsultarComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },
        {
          path: "prestacion/:Prestacion_Id",
          component: PrestacionComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },

        {
          path: "info",
          component: InformacionCuentaComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },
        {
          path: "permisousuario",
          component: PermisoUsuarioComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },
        {
          path: "cambiarclave",
          component: CambiarClaveComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },
        {
          path: "examenlista",
          component: ExamenListaComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        }, //06.08.2025
        {
          path: "examenconsultar",
          component: ExamenConsultarComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        }, //06.08.2025
        {
          path: "examen/:Examen_Id",
          component: ExamenComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },
        {
          path: "exam/:fuaId",
          component: ExamenDatosComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        }, //06.08.2025
        {
          path: "examenhistorico",
          component: ExamenHistoricoComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },

        {
          path: "medicamentolista",
          component: MedicamentoListaComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },

        {
          path: "medicamentoentrega/:fuaId",
          component: MedicamentoEntregaComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },
        //procedimientos fua laboratorio

        {
          path: "labprocedimientos",
          component: ExamenListaPendienteComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },
        {
          path: "labnoprocedimientos",
          component: FuaSinProcedimientosComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },

        {
          path: "procedimientolaboratorio/:Item",
          component: ProcedimientoLaboratorioComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },

        {
          path: "examenpersona/:fuaId/:examenId",
          component: ExamenPersonaComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },

        {
          path: "auditoria",
          component: FuaAuditoriaComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },
        {
          path: "auditoria/:id/ver",
          component: FuaAuditoriaVerComponent,
          canActivate: [AuthGuard],
        },
        {
          path: "fuaenviar",
          component: FuaEnviarComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },
        {
          path: "sisenviar",
          component: SisEnviarComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },

        {
          path: "informes",
          component: InformesIndexComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },
        {
          path: "informes/nuevo",
          component: InformesMedicosComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },
        //Reportes
        {
          path: "reportefuaprofesionales",
          component: FuaProfesionalesComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },
        {
          path: "reportemedicamentosetareo",
          component: MediacmentosEtareoComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },
        {
          path: "reporteinsumosetareo",
          component: InsumosEtareoComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },
        {
          path: "reporteprocedimientosetareo",
          component: ProcedimientosEtareoComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },
        {
          path: "reporteserviciosetareo",
          component: ServiciosEtareoComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },
        {
          path: "reporteatencionesdetallado",
          component: AtencionesDetalladoComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },
        {
          path: "reportediagnosticosdetallado",
          component: DiagnosticosDetalladoComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },
        {
          path: "reportemedicamentosdetallado",
          component: MedicamentosDetalladoComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },
        {
          path: "reporteinsumosdetallado",
          component: InsumosDetalladoComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },
        {
          path: "reporteprocedimientosdetallado",
          component: ProcedimientosDetalladoComponent,
          canActivate: [AuthGuard, UserGeneralGuard],
        },

        { path: "**", component: NotfountComponent },
      ],
      { useHash: true }
    ),
    NgbModule,
    FontAwesomeModule,
    BrowserAnimationsModule,
    // NgxMaskIonicModule,           //Se agrego 31-08-2023
    ToastrModule.forRoot(),
  ],
  schemas: [NO_ERRORS_SCHEMA],
  providers: [
    NgbActiveModal,
    { provide: NgbDateAdapter, useClass: CustomDateAdapterService },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {
  constructor(faLib: FaIconLibrary) {
    faLib.addIcons(
      faTrash,
      faTrashAlt,
      faEdit,
      faPlus,
      faMedkit,
      faSyringe,
      faHospital,
      faUserMd,
      faNotesMedical,
      faPrescriptionBottle,
      faSpinner,
      faCubes,
      faLock,
      faRocket,
      faHandHoldingMedical,
      faArrowCircleDown,
      faArrowCircleUp,
      faFilePdf,
      faTimesCircle,
      faCheck
    );
  }
}
