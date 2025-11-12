import { Component, OnInit  } from '@angular/core';
import { NgbModalConfig, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { UntypedFormControl, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Observable } from 'rxjs';

import { ApiService } from   './../../../services/api.service';
import { ToastService } from './../../../services/toast.service';
import { UserService } from './../../../services/user.service';

@Component({
  selector: 'app-usuario-consultar',
  templateUrl: './usuario-consultar.component.html',
  styleUrls: ['./usuario-consultar.component.css']
})
export class UsuarioConsultarComponent implements OnInit {


  isMostrarBtnNuevo$    :Observable<boolean>;

  sMensaje: string = 'No existe data cargada';
  sBuscar = new UntypedFormControl('', [Validators.required, Validators.minLength(3)])
  lstUsuario: any[] = [];

  page = 1;
  pageSize = 10;
  collectionSize = 0;


  constructor(config: NgbModalConfig, private modalService: NgbModal, private api: ApiService, private toastr: ToastService, private usersrv: UserService,private route: ActivatedRoute) {
    config.backdrop = 'static';
    config.keyboard = false;
  }

  ngOnInit() {

  /*
    const Invocar= this.route.snapshot.paramMap.get('Invocar');
      console.log(Invocar,'Invocar');    
      if(parseInt(Invocar)==0){
        this.nMostrarBtnNuevo=true;
      }
  */
 
    this.isMostrarBtnNuevo$=this.api.isMostrarBtnNuevo;
    this.obtenerValorObservableIsMostrarBtnNuevo();

    this.filtrar();
  }

  open(content) {
    this.modalService.open(content);
  }


  // Metodos
  filtrar(){
 
    let req = {
      "Usuario_Id": 0,
      "sIprNombre": "",
      "sUsuLogin": "",
      "sUsuDNI": "",
      "sUsuTipoUsuario": "",
      "nUsuEstado": -1,
      "sUsuComodin": this.sBuscar.value==""?'':this.sBuscar.value,

      "filter": "",
      "filterValue": "",
      "sortOrder": "",
      "pageNumber": this.page-1,
      "pageSize": this.pageSize,
    };

    this.api.query('Usuario/ConsultarFiltro',req).subscribe((d)=>{
      let result = d.headerResponse.resultResponse;

      if(result.Status=='OK'){
        let list: any[] = d.bodyResponse.content

        this.lstUsuario = list;
        this.collectionSize = d.bodyResponse.totalElements;

        // console.log('Lista lstUsuario',this.lstUsuario);
        if(list.length==0){
          this.sMensaje = 'No existen ';
        }
      }else{
        this.toastr.fail(result.Status,result.Description);
      }
    },
    (e)=>{
      this.sMensaje = 'Ocurrio un error al realizar la consulta';
    })


  }

  obtenerValorObservableIsMostrarBtnNuevo(): void {
    this.isMostrarBtnNuevo$.subscribe((valor) => {
    });
  }


}
