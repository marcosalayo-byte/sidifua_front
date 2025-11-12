import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { ToastService } from '../../services/toast.service';
import { UsuarioDto } from '../../models/usuario';

@Component({
  selector: 'app-informacion-cuenta',
  templateUrl: './informacion-cuenta.component.html',
  styleUrls: ['./informacion-cuenta.component.css']
})
export class InformacionCuentaComponent implements OnInit {

  //Variables
  lstUsuario : UsuarioDto[];
  usuario: UsuarioDto;

   sMensaje: string = 'No existe data cargada';   
   collectionSize = 0;
   
  constructor(private api: ApiService, private toastr: ToastService) { }

  ngOnInit() {
    this.leerLocalStorage();
  }




  public leerLocalStorage(){
    let nUsuario_Id:Number;
    if( localStorage.getItem('user') ){
      const usuarioLocalStorage = JSON.parse(localStorage.getItem('user'));
        console.log(usuarioLocalStorage.param1,'Usuario_Id storage');
        
        nUsuario_Id=usuarioLocalStorage.param1;
        // console.log(nUsuario_Id,'nUsuario_Id storage');
        this.ObtenerDatosUsuario(nUsuario_Id);
    }
   
  }

  ObtenerDatosUsuario(Usuario_Id){
    let req = {
      "Id": Usuario_Id,
    };
    this.api.query('Usuario/ObtenerUsuarioId',req).subscribe((d)=>{
      let result = d.headerResponse.resultResponse;
      if(result.Status=='OK'){
        let lista: any[] = d.bodyResponse;

        // this.lstUsuario = lista;
        this.usuario=lista[0];
        this.collectionSize = d.bodyResponse.totalElements;
  
        // console.log('Datos usuario',this.lstUsuario);
        console.log('objeto usuario',this.usuario);
        if(lista.length==0){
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

}
