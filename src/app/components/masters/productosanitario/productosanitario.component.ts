import { Component, OnInit } from '@angular/core';
import { FormsModule, ReactiveFormsModule, UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProductoSanitarioDto } from '../../../models/productosanitario';
import { ApiService } from '../../../services/api.service';
import Swal from 'sweetalert2';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-productosanitario',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, NgbModule, CommonModule, RouterLink],
  templateUrl: './productosanitario.component.html',
  styleUrls: ['./productosanitario.component.css']
})
export class ProductoSanitarioComponent implements OnInit {

  /*===========================================================================
   =                                  Variables                                =
   ===========================================================================*/
  formProductoSanitario: UntypedFormGroup;
  productosanitario: ProductoSanitarioDto;
  productoSanitario_Id: number = 0;
  nEstado: boolean = false;
  sAccion: string = '';
  sMensaje: string = 'No existe data cargada';
  /**************************************************************************/
  usuarioSesion_Id: number = 0;
  collectionSize = 0;

  constructor(private fb: UntypedFormBuilder, private route: ActivatedRoute, private apiService: ApiService, private router: Router) {
    this.crearFormProductoSanitario();
  }

  ngOnInit(): void {
    const usuarioLocalStorage = JSON.parse(localStorage.getItem('user'));
    this.usuarioSesion_Id = usuarioLocalStorage.param1;

    const Id = this.route.snapshot.paramMap.get('ProductoSanitario_Id');
    this.productoSanitario_Id = parseInt(Id);
    console.log(Id)
    if (this.productoSanitario_Id == 0) {
      this.sAccion = "Nuevo Registro"
    } else {
      this.sAccion = "Editar Registro";
      this.ObtenerProductoSanitario(this.productoSanitario_Id);
      console.log("se va a editar el registro")
    }
  }

  /*===========================================================================
  =                                   Metodos                                 =
  ============================================================================*/

  crearFormProductoSanitario() {
    this.formProductoSanitario = this.fb.group({
      ProductoSanitario_Id: [0],
      sProCodigo: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(10)]],
      sProNombre: ['', Validators.required],
      sProPresentacion: ['', Validators.required],
      sProCaracteristicas: ['', Validators.required],
      sProFarmaceutica: ['', Validators.required],
      sProConcentracion: ['', Validators.required],
      nProUsuario_Id: [0, Validators.required],
      nProEstado: [0, Validators.required],
    });
  }

  ObtenerProductoSanitario(Id: number) {
    let req = {
      "Id": Id,
    };
    console.log(req)
    this.apiService.query('ProductoSanitario/ObtenerProductoSanitarioId', req).subscribe((d) => {
      let result = d.headerResponse.resultResponse;
      console.log(result)
      if (result.Status == 'OK') {

        let oProductoSanitario: any = d.bodyResponse;
        this.productosanitario = oProductoSanitario;
        console.log(oProductoSanitario)
        this.cargarProductoSanitario(this.productosanitario);

        this.collectionSize = d.bodyResponse.totalElements;

        if (oProductoSanitario.length == 0) {
          this.sMensaje = 'No existen';
        }
      } else {

      }
    },
      (e) => {
        this.sMensaje = 'Ocurrio un error al realizar la consulta';
      })
  }

  cargarProductoSanitario(productosanitario: ProductoSanitarioDto) {
    this.formProductoSanitario.setValue({
      ProductoSanitario_Id: productosanitario.ProductoSanitario_Id,
      sProCodigo: productosanitario.sProCodigo,
      sProNombre: productosanitario.sProNombre,
      sProPresentacion: productosanitario.sProPresentacion,
      sProCaracteristicas: productosanitario.sProCaracteristicas,
      sProFarmaceutica: productosanitario.sProFarmaceutica,
      sProConcentracion: productosanitario.sProConcentracion,
      nProUsuario_Id: productosanitario.nProUsuario_Id,
      nProEstado: productosanitario.nProEstado,
    });
  }

  guardarInsumo() {
    let oIns = this.formProductoSanitario.value;
    console.log(oIns)
    let productosanitario: ProductoSanitarioDto = {
      ProductoSanitario_Id: oIns.ProductoSanitario_Id,
      sProCodigo: oIns.sProCodigo,
      sProNombre: oIns.sProNombre,
      sProPresentacion: oIns.sProPresentacion,
      sProCaracteristicas: oIns.sProCaracteristicas,
      sProFarmaceutica: oIns.sProFarmaceutica,
      sProConcentracion: oIns.sProConcentracion,
      nProUsuario_Id: this.usuarioSesion_Id,
      nProEstado: oIns.nProEstado === false ? 0 : 1
    }
    console.log(productosanitario)
    if (this.formProductoSanitario.invalid) {
      Object.values(this.formProductoSanitario.controls).forEach(control => {
        control.markAllAsTouched();
      });
      return;
    }

    Swal.fire({
      allowOutsideClick: true,
      text: 'Espere porfavor...',
    })
    Swal.showLoading();

    this.apiService.query('ProductoSanitario/Guardar', productosanitario).subscribe((d) => {

      let result = d.headerResponse.resultResponse;
      console.log(result)
      let usu: ProductoSanitarioDto = d.bodyResponse;

      if (result.Status == 'OK') {

        Swal.close();

        Swal.fire({
          icon: 'success',
          title: 'Proceso',
          text: 'El Producto Sanitario se ha guardado correctamente',
          showConfirmButton: true,
          showCancelButton: false,
          confirmButtonColor: '#3085d6',
          confirmButtonText: 'OK.!'
        })
        this.router.navigate(['/insumoconsultar'])
      } else {

        Swal.fire({
          title: 'Error..!',
          text: result.Description,
          icon: 'error',
          showConfirmButton: false,
          showCancelButton: true,
          cancelButtonColor: '#d33',
          cancelButtonText: 'OK.!'
        })
      }
    },
      (e) => {

      })
  }
  /*===========================================================================
  =                                Validaciones                               =
  ===========================================================================*/
  get validarCodigo() {
    return this.formProductoSanitario.get('sProCodigo').invalid && this.formProductoSanitario.get('sProCodigo').touched
  }
  get validarNombre() {
    return this.formProductoSanitario.get('sProNombre').invalid && this.formProductoSanitario.get('sProNombre').touched
  }
  get validarForma() {
    return this.formProductoSanitario.get('sProPresentacion').invalid && this.formProductoSanitario.get('sProPresentacion').touched
  }
  get validarCaracteristicas() {
    return this.formProductoSanitario.get('sProCaracteristicas').invalid && this.formProductoSanitario.get('sProCaracteristicas').touched
  }
  get validarPresentacion() {
    return this.formProductoSanitario.get('sProFarmaceutica').invalid && this.formProductoSanitario.get('sProFarmaceutica').touched
  }
  get validarConcentracion() {
    return this.formProductoSanitario.get('sProConcentracion').invalid && this.formProductoSanitario.get('sProConcentracion').touched
  }
}
