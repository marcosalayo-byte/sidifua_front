import { Component, OnInit, PipeTransform, Input } from '@angular/core';
import { UntypedFormControl, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ApiService } from './../../../services/api.service';
import { DiagnosticoProducto } from './../../../models/diagnostico-producto';
import { DataListService } from './../../../services/data-list.service';
import { eServiceStatus } from './../../../models/api-response';

@Component({
  selector: 'app-nuevo-producto',
  templateUrl: './nuevo-producto.component.html',
  styleUrls: ['./nuevo-producto.component.css']
})
export class NuevoProductoComponent implements OnInit {
  @Input() idIPress: number;
  itemList: any[] = [];
  filterList: any[] = [];
  search = new UntypedFormControl('', [Validators.required, Validators.minLength(3)])
  filter = new UntypedFormControl('');
  textEmpty = 'No hay productos.';

  constructor(
    private modalRef: NgbActiveModal,
    private fuaList: DataListService,
    private api: ApiService
    ) { }

  ngOnInit(): void {
	  console.log('IdIPress en NuevoProducto:', this.idIPress); // Debe mostrar 1
    this.filter.valueChanges.subscribe((text)=>{
      this.filterList = this.fuaList.searchIn(this.itemList,['sMedCodigoSISMED','sMedNombre','sMedPresentacion','sMedConcentracion'],text);
    })
  }
  

  close(data: DiagnosticoProducto){
    this.modalRef.close(data);
  }
  dismiss(){
    this.modalRef.dismiss()
  }

  buscar(){
	  console.log(this.idIPress, 'this.idIPress');
    this.api.setLoader('buscar');
    this.api.query('Medicamento/Buscar',{Cadenabusqueda:this.search.value, IdIPress: this.idIPress}).subscribe((d)=>{
      this.api.remLoader('buscar');
      if(d.headerResponse.resultResponse.Status=eServiceStatus.OK){
        let lista: any[] = d.bodyResponse;
        if(lista.length==0){
          this.textEmpty = `No hay resultados para ${this.search.value}`;
        }
        this.itemList = lista;
        this.filterList = lista;
      }
    },
    (e)=>{
      this.api.remLoader('buscar');
    })
  }

}
