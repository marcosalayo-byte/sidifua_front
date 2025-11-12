import { Component, OnInit } from '@angular/core';
import { FormsModule, ReactiveFormsModule, FormControl } from '@angular/forms';
import { NgbModal, NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { ProductoSanitarioDto } from '../../../models/productosanitario';
import { ApiService } from '../../../services/api.service';
import { ToastService } from '../../../services/toast.service';
import { ConfirmacionComponent } from '../../../modals/general/confirmacion/confirmacion.component';
import { eServiceStatus } from '../../../models/api-response';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-productosanitario-consultar',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, NgbModule, CommonModule, RouterLink],
  templateUrl: './productosanitario-consultar.component.html',
  styleUrls: ['./productosanitario-consultar.component.css']
})
export class ProductoSanitarioConsultarComponent implements OnInit {

  sBuscar = new FormControl('')
  page = 1;
  pageSize = 10;
  collectionSize = 0;

  lstProductoSanitario: ProductoSanitarioDto[] = [];
  sMessage: string = 'No existe data cargada';

  constructor(private api: ApiService, private toastr: ToastService, private modal: NgbModal) { }

  ngOnInit(): void {
    this.filtrar();
  }
  filtrar() {
    let req = {
      "ProductoSanitario_Id": 0,
      "sProCodigo": "",
      "sProNombre": "",
      "sProPresentacion": "",
      "sProCaracteristicas": "",
      "sProFarmaceutica": "",
      "sProConcentracion": "",
      "nProEstado": -1,
      "sProComodin": this.sBuscar.value == "" ? "" : this.sBuscar.value,
      "sortOrder": "Asc",
      "pageNumber": this.page,
      "pageSize": this.pageSize,
    };
    console.log(req);

    this.api.setLoader('filtro');
    this.api.query('ProductoSanitario/ConsultarFiltroProductoSanitario', req).subscribe((d) => {
      this.api.remLoader('filtro');
      let result = d.headerResponse.resultResponse;
      if (result.Status == 'OK') {
        let list: any[] = d.bodyResponse.content

        console.log(list);
        this.lstProductoSanitario = list;

        this.sBuscar.setValue("");

		this.collectionSize = d.bodyResponse.totalElements;

        if (list.length == 0) {
          this.sMessage = 'No existe el Producto Sanitario';
        }
      } else {
        this.toastr.fail(result.Status, result.Description);
      }
    },
      (e) => {
        this.sMessage = 'Ocurrio un error al realizar la consulta';
        this.api.remLoader('filtro');
      })
  }

  confirmarEliminar(productosanitario: ProductoSanitarioDto) {
    const modal = this.modal.open(ConfirmacionComponent);
    modal.componentInstance.description = `Seguro que desea eliminar el Producto ${productosanitario.sProNombre}?`;

    modal.result
      .then((confirm: boolean) => {
        if (confirm) {
          this.Eliminar(productosanitario.ProductoSanitario_Id);
        }
      })
  }

  Eliminar(ProductoSanitario_Id: number) {
    let req = {
      "Id": ProductoSanitario_Id
    }

    this.api.query('ProductoSanitario/Eliminar', req).subscribe((d) => {
      let result = d.headerResponse.resultResponse;
      if (result.Status == eServiceStatus.OK) {
        this.lstProductoSanitario = this.lstProductoSanitario.filter((o)=>o.ProductoSanitario_Id!==ProductoSanitario_Id);
        this.toastr.success(result.Description);
      } else {
        this.toastr.fail(result.Status, result.Description);
      }
    })
  }
}
