import { Component, OnInit } from '@angular/core';
import { UntypedFormControl, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { DataListService } from './../../../services/data-list.service';
import { eServiceStatus } from './../../../models/api-response';
import { ApiService } from './../../../services/api.service';
import { Cie10DTO } from './../../../models/cie10-dto';

@Component({
  selector: 'app-buscar-cie',
  templateUrl: './buscar-cie.component.html',
  styleUrls: ['./buscar-cie.component.css']
})
export class BuscarCIEComponent implements OnInit {

  itemList: any[] = [];
  filterList: any[] = [];
  search = new UntypedFormControl('', [Validators.required, Validators.minLength(3)])
  filter = new UntypedFormControl('');
  textEmpty = 'No hay referencias de CIE-10.';

  constructor(
    private modalRef: NgbActiveModal,
    private api: ApiService,
    private fuaList: DataListService
    ) { }

  ngOnInit(): void {
    this.filter.valueChanges.subscribe((text)=>{
      this.filterList = this.fuaList.searchIn(this.itemList,['sCieCodigo','sCieDescripcion'],text);
    })
  }

  close(cie10: Cie10DTO){
    this.modalRef.close(cie10);
  }
  dismiss(){
    this.modalRef.dismiss()
  }

  buscar(){
    this.api.setLoader('buscar');
    this.api.query('CIE10/Buscar',{Cadenabusqueda:this.search.value}).subscribe((d)=>{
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
