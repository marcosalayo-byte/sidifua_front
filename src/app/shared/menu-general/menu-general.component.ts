import { Component, inject, OnInit } from "@angular/core";
import { ApiService } from "../../services/api.service";
import { ModuloMenuUsuario } from "../../models/modulo";
import { FilterStateService } from "../../services/filter-state.service";

@Component({
  selector: "app-menu-general",
  templateUrl: "./menu-general.component.html",
  styleUrls: ["./menu-general.component.css"],
})
export class MenuGeneralComponent implements OnInit {
  private filterService = inject(FilterStateService);

  lstModuloMenuUsuario: ModuloMenuUsuario[];
  sMensaje: string = "";
  collectionSize = 0;
  parametro = true;
  bloqueado: boolean = false;

  public moduloMenuRows: any[][] = [];
  private itemsPorFila = 3;

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.filterService.resetAllFilters();
    this.leerLocalStorage();
    this.iniciarMenuGeneral();
    console.log("Pagina principal cargada, reseteando filtros...");
  }

  onImgClick(objeto: number) {
    console.log(this.lstModuloMenuUsuario[objeto]);
    switch (this.lstModuloMenuUsuario[objeto].ModuloMenu_Id) {
      case 1:
        this.onImgCatalogoClick();
        break;
      case 2:
        this.onImgFuaClick();
        break;
      case 3:
        this.onImgAuditoriaClick();
        break;
      case 4:
        this.onImgSisMedClick();
        break;
      case 5:
        this.onImgLaboratorioClick();
        break;
      case 6:
        this.onImgUsuarioClick();
        break;
      case 7:
        this.onImgReporteClick();
        break;
      case 8:
        this.onImgInformeMedicoClick();
        break;
      case 9:
        this.onImgFirmaDigitalClick();
        break;
    }

    this.lstModuloMenuUsuario.forEach((oModuloMenuUsuario) => {
      if (
        oModuloMenuUsuario.ModuloMenu_Id ==
        this.lstModuloMenuUsuario[objeto].ModuloMenu_Id
      ) {
        oModuloMenuUsuario.nModMenSeleccion = true;
      } else {
        oModuloMenuUsuario.nModMenSeleccion = false;
      }
    });
  }

  onImgCatalogoClick() {
    this.apiService.editCatalogoObs(true);
    this.apiService.editFuaObs(false);
    this.apiService.editAuditoriaObs(false);
    this.apiService.editSisMedObs(false);
    this.apiService.editLaboratorioObs(false);
    this.apiService.editUsuarioObs(false);
    this.apiService.editReporteObs(false);
    this.apiService.editInformeMedicoObs(false);
    this.apiService.editFirmaDigitalObs(false);
  }

  onImgFuaClick() {
    this.apiService.editCatalogoObs(false);
    this.apiService.editFuaObs(true);
    this.apiService.editAuditoriaObs(false);
    this.apiService.editSisMedObs(false);
    this.apiService.editLaboratorioObs(false);
    this.apiService.editUsuarioObs(false);
    this.apiService.editReporteObs(false);
    this.apiService.editInformeMedicoObs(false);
    this.apiService.editFirmaDigitalObs(false);
  }

  onImgAuditoriaClick() {
    this.apiService.editCatalogoObs(false);
    this.apiService.editFuaObs(false);
    this.apiService.editAuditoriaObs(true);
    this.apiService.editSisMedObs(false);
    this.apiService.editLaboratorioObs(false);
    this.apiService.editUsuarioObs(false);
    this.apiService.editReporteObs(false);
    this.apiService.editInformeMedicoObs(false);
    this.apiService.editFirmaDigitalObs(false);
  }

  onImgSisMedClick() {
    this.apiService.editCatalogoObs(false);
    this.apiService.editFuaObs(false);
    this.apiService.editAuditoriaObs(false);
    this.apiService.editSisMedObs(true);
    this.apiService.editLaboratorioObs(false);
    this.apiService.editUsuarioObs(false);
    this.apiService.editReporteObs(false);
    this.apiService.editInformeMedicoObs(false);
    this.apiService.editFirmaDigitalObs(false);
  }

  onImgLaboratorioClick() {
    this.apiService.editCatalogoObs(false);
    this.apiService.editFuaObs(false);
    this.apiService.editAuditoriaObs(false);
    this.apiService.editSisMedObs(false);
    this.apiService.editLaboratorioObs(true);
    this.apiService.editUsuarioObs(false);
    this.apiService.editReporteObs(false);
    this.apiService.editInformeMedicoObs(false);
    this.apiService.editFirmaDigitalObs(false);
  }

  onImgUsuarioClick() {
    this.apiService.editCatalogoObs(false);
    this.apiService.editFuaObs(false);
    this.apiService.editAuditoriaObs(false);
    this.apiService.editSisMedObs(false);
    this.apiService.editLaboratorioObs(false);
    this.apiService.editUsuarioObs(true);
    this.apiService.editReporteObs(false);
    this.apiService.editInformeMedicoObs(false);
    this.apiService.editFirmaDigitalObs(false);
  }

  onImgReporteClick() {
    console.log("Dentro de onImgReporteClick");
    this.apiService.editCatalogoObs(false);
    this.apiService.editFuaObs(false);
    this.apiService.editAuditoriaObs(false);
    this.apiService.editSisMedObs(false);
    this.apiService.editLaboratorioObs(false);
    this.apiService.editUsuarioObs(false);
    this.apiService.editReporteObs(true);
    this.apiService.editInformeMedicoObs(false);
    this.apiService.editFirmaDigitalObs(false);
  }
  onImgInformeMedicoClick() {
    this.apiService.editCatalogoObs(false);
    this.apiService.editFuaObs(false);
    this.apiService.editAuditoriaObs(false);
    this.apiService.editSisMedObs(false);
    this.apiService.editLaboratorioObs(false);
    this.apiService.editUsuarioObs(false);
    this.apiService.editReporteObs(false);
    this.apiService.editInformeMedicoObs(true);
    this.apiService.editFirmaDigitalObs(false);
  }

  onImgFirmaDigitalClick() {
    this.apiService.editCatalogoObs(false);
    this.apiService.editFuaObs(false);
    this.apiService.editAuditoriaObs(false);
    this.apiService.editSisMedObs(false);
    this.apiService.editLaboratorioObs(false);
    this.apiService.editUsuarioObs(false);
    this.apiService.editReporteObs(false);
    this.apiService.editInformeMedicoObs(false);
    this.apiService.editFirmaDigitalObs(true);
  }

  onMouseEnter(idControl: string) {
    const imageElement = document.getElementById(idControl);
    if (imageElement) {
      imageElement.style.filter = "grayscale(100%)";
    }
  }

  onMouseLeave(idControl: string) {
    const imageElement = document.getElementById(idControl);
    if (imageElement) {
      imageElement.style.filter = "none";
    }
  }

  public leerLocalStorage() {
    let UsuarioId: Number;
    if (localStorage.getItem("user")) {
      const usuarioLocalStorage = JSON.parse(localStorage.getItem("user"));

      UsuarioId = usuarioLocalStorage.param1;
      this.ListarModuloMenu(UsuarioId);
    }
  }

  ListarModuloMenu(usuario_Id) {
    let req = {
      Id: usuario_Id,
    };

    this.apiService
      .query("ModuloMenu/ListarModuloMenu_UsuarioId", req)
      .subscribe(
        (d) => {
          let result = d.headerResponse.resultResponse;
          if (result.Status == "OK") {
            let list: any[] = d.bodyResponse;

            this.lstModuloMenuUsuario = list;
            this.collectionSize = d.bodyResponse.totalElements;

            if (list.length == 0) {
              this.sMensaje = "No existen ";
            }
            this.armarFilas();
          } else {
          }
        },
        (e) => {
          this.sMensaje = "Ocurrio un error al realizar la consulta";
        }
      );
  }

  iniciarMenuGeneral() {
    this.apiService.editCatalogoObs(false);
    this.apiService.editFuaObs(false);
    this.apiService.editAuditoriaObs(false);
    this.apiService.editSisMedObs(false);
    this.apiService.editLaboratorioObs(false);
    this.apiService.editUsuarioObs(false);
    this.apiService.editReporteObs(false);
    this.apiService.editInformeMedicoObs(false);
    this.apiService.editFirmaDigitalObs(false);
  }

  private armarFilas() {
    this.moduloMenuRows = [];
    for (
      let i = 0;
      i < this.lstModuloMenuUsuario.length;
      i += this.itemsPorFila
    ) {
      this.moduloMenuRows.push(
        this.lstModuloMenuUsuario.slice(i, i + this.itemsPorFila)
      );
    }
  }
}
