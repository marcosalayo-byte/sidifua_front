import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from './../../../services/api.service';

import { DataListService } from '../../../services/data-list.service';

import { ToastService } from './../../../services/toast.service';
import { ModuloFua, ModuloMenuUsuario }    from '../../../models/modulo';
import { UsuarioDto }     from '../../../models/usuario';
import { TipoUsuario }    from '../../../models/tipoUsuario';
import { IpressDTO }      from '../../../models/ipress-dto';
import { eServiceStatus } from './../../../models/api-response';
//Formularios reactivos
import { UntypedFormBuilder, FormControl, UntypedFormGroup, Validators}from '@angular/forms';
import { UtilesService } from '../../../services/utiles.service';
import Swal from 'sweetalert2';
import { EspecialidadDTO} from '../../../models/especialidad';
import { MessageAlertService } from '../../../services/message-alert.service';


@Component({
  selector: 'app-usuario',
  templateUrl: './usuario.component.html',
  styleUrls: ['./usuario.component.css']
})
export class UsuarioComponent implements OnInit {

/*===========================================================================
=                                  Variables                                =
===========================================================================*/
  formUsuario     : UntypedFormGroup;
  usuario         : UsuarioDto;
  usuario_Id      : number =0;
  nEstado         : boolean=false;
  sAccion         : string ='';
  sMensaje        : string = 'No existe data cargada';

  lstIpress       : IpressDTO[];
  lstEspecialidad : EspecialidadDTO[];
  lstTipoUsuario  : TipoUsuario[];


 /**************************************************************************/
  formModuloMenuUsuario: UntypedFormGroup;
  lstModuloMenuUsuario : ModuloMenuUsuario [];
  selectedModulo       : ModuloMenuUsuario[]=[];
  unselectedModulo     : ModuloMenuUsuario[]=[];

  bSeleccionarModMenUsuarioFua : boolean     =false; 

 /**************************************************************************/
  lstModuloFua          : ModuloFua [];
  seleccionModuloFua    : ModuloFua []=[];
  selectAllChecked      : boolean = false;


  bSeleccionarModuloFua : boolean =false;
  TotalModuloFua        : number  =0;
  /*===========================================================================
  =                         Control de campos de formulario                   =
  ===========================================================================*/
  bCamposLoginBloqueados: boolean = false;


  /**************************************************************************/


  collectionSize = 0;


 

 
 

 /**************************************************************************/
 chkSelectTodosModuloFua  : boolean = false;
 chkDeselectTodosModuloFua: boolean = false;

   constructor(private fb:UntypedFormBuilder,private route:ActivatedRoute,private api: ApiService, private toastr: ToastService,private dt: DataListService,private util:UtilesService,private messageAlert : MessageAlertService)
   { 
      //this.crearFormUsuario(); Tony     
      //this.crearListernersUsuario(); Tony
	  
      this.ListarTipoUsuario();
      this.ListarIpress();
      this.ListarEspecialidad();


      //  this.crearFormModuloMenuUsuario();
      //  this.crearListernersModuloMenu();
   }

   /*ngOnInit(): void {
      const Id= this.route.snapshot.paramMap.get('Usuario_Id');
      this.usuario_Id=parseInt(Id);

      if(parseInt(Id)==0){
        this.sAccion="Nuevo Registro";
  

      }else{
        this.sAccion="Editar Registro";
        this.ObtenerDatosUsuario(parseInt(Id)); 
      }
      
      this.ListarModuloFua(parseInt(Id)); 
      this.ListarModuloMenu_UsuarioId(parseInt(Id))
      
   }*/
   ngOnInit(): void {
	   const Id = this.route.snapshot.paramMap.get('Usuario_Id');
	   this.usuario_Id = parseInt(Id);
	   console.log("ver usuario_Id", this.usuario_Id);
	   
	   if (this.usuario_Id === 0) {
		   this.sAccion = "Nuevo Registro";
		   this.bCamposLoginBloqueados = false;
		   console.log("Campos bloqueados:", this.bCamposLoginBloqueados);
		   
		   this.crearFormUsuario(); // Creamos el form limpio
		   this.limpiarFormularioUsuario(); // Limpiamos todos los campos
		   
		   // Aseguramos que los campos estén habilitados por si quedaron bloqueados
		   this.formUsuario.get('sUsuLogin')?.enable();
		   this.formUsuario.get('sUsuContrasena')?.enable();
	   } else {
		   this.sAccion = "Editar Registro";
		   this.bCamposLoginBloqueados = true;
		   console.log("Campos bloqueados:", this.bCamposLoginBloqueados);
		   this.crearFormUsuario(); // Creamos el form
		   this.ObtenerDatosUsuario(this.usuario_Id); // Cargamos data
		   
		   // Bloqueamos campos de login y contraseña
		   this.formUsuario.get('sUsuLogin')?.disable();
		   this.formUsuario.get('sUsuContrasena')?.disable();
	   }
	   
	   this.crearListernersUsuario();
	   // Cargar combos
	   this.ListarTipoUsuario();
	   this.ListarIpress();
	   this.ListarEspecialidad();
	   
	   // Cargar módulos
	   this.ListarModuloFua(this.usuario_Id); 
	   this.ListarModuloMenu_UsuarioId(this.usuario_Id);
   }
  
/*===========================================================================
=                                Validaciones                               =
===========================================================================*/
//#region validaciones
  get usuarioNoValido(){
    return this.formUsuario.get('sUsuLogin').invalid && this.formUsuario.get('sUsuLogin').touched
  }
  get contrasenaNoValido(){
    return this.formUsuario.get('sUsuContrasena').invalid && this.formUsuario.get('sUsuContrasena').touched
  }
  get apellidosNoValido(){
    return this.formUsuario.get('sUsuApellidos').invalid && this.formUsuario.get('sUsuApellidos').touched
  } 
  get nombresNoValido(){
    return this.formUsuario.get('sUsuNombres').invalid && this.formUsuario.get('sUsuNombres').touched
  } 
  get dniNoValido(){
    return this.formUsuario.get('sUsuDNI').invalid && this.formUsuario.get('sUsuDNI').touched
  }

  // get rneNoValido(){
  //   return this.formUsuario.get('sUsuRNE').invalid && this.formUsuario.get('sUsuRNE').touched
  // }
  // get colegiaturaNoValido(){
  //   return this.formUsuario.get('sUsuColegiatura').invalid && this.formUsuario.get('sUsuColegiatura').touched
  // }
  
  soloNumeros(event: KeyboardEvent) {
    this.util.soloNumeros(event);
  }
//#endregion
/*==================================================================================
 =                                        Metodos                                  =
 ==================================================================================*/


/*==================================================================================
 =                                        Usuario                                  =
 ==================================================================================*/
//#region Usuario
  crearFormUsuario(){
    this.formUsuario=this.fb.group({
      Usuario_Id            :[0],  
      sUsuLogin	            :['',[Validators.required,Validators.minLength(5)]],  
      sUsuContrasena	      :['',Validators.required],
      sUsuApellidos	        :['',Validators.required],
      sUsuNombres	          :['',Validators.required],
      sUsuDNI	              :['',[Validators.required,Validators.maxLength(8),Validators.pattern('^[0-9]+$')]],

      nUsuTipoUsuario_Id    :[0,Validators.required], 
      // sUsuEspecialidad	    :[''],
      Especialidad_Id	      :[0],

      sUsuRNE	              :[''],
      sUsuColegiatura	      :[''],

      nUsuEstado            :[0,Validators.required],
      nUsuIpressPreferida_Id:[0],
    });
  }
  
  private limpiarFormularioUsuario() {
	  this.formUsuario.reset({
		Usuario_Id: 0,
		sUsuLogin: '',
		sUsuContrasena: '',
		sUsuApellidos: '',
		sUsuNombres: '',
		sUsuDNI: '',
		nUsuTipoUsuario_Id: 0,
		Especialidad_Id: 0,
		sUsuRNE: '',
		sUsuColegiatura: '',
		nUsuEstado: 1,
		nUsuIpressPreferida_Id: 0
	  });
	}




  ListarTipoUsuario(){
    let req = {
      "Estado": 1,
    };
    
    this.api.query('TipoUsuario/ListarTipoUsuario',req).subscribe((d)=>{
      let result = d.headerResponse.resultResponse;
      if(result.Status=='OK'){
        let list: any[] = d.bodyResponse;
  
        this.lstTipoUsuario = list;
        this.collectionSize = d.bodyResponse.totalElements;
        //  console.log(this.lstTipoUsuario,'lstTipoUsuario');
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
  
  ListarIpress(){
    let req = {
      "Estado": 1,
    };
    
    this.api.query('Ipress/GetDataSelect',req).subscribe((d)=>{
      let result = d.headerResponse.resultResponse;
      if(result.Status=='OK'){
        let list: any[] = d.bodyResponse;
  
        this.lstIpress = list;
        this.collectionSize = d.bodyResponse.totalElements;
        // console.log(this.lstIpress,'lstIpress');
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

  ListarEspecialidad(){
    let req = {
      "Estado": 1,
    };
    
    this.api.query('Especialidad/GetDataSelect',req).subscribe((d)=>{
      let result = d.headerResponse.resultResponse;
      if(result.Status=='OK'){
        let list: any[] = d.bodyResponse;
  
        this.lstEspecialidad = list;
        this.collectionSize = d.bodyResponse.totalElements;
        // console.log(this.lstIpress,'lstIpress');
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

  ObtenerDatosUsuario(Usuario_Id){
	  if (Usuario_Id === 0) {
      console.log("No debería llamar a ObtenerDatosUsuario con ID 0");
      return;
    }
		
    let req = {
      "Id": Usuario_Id,
    };
   
    this.api.query('Usuario/ObtenerUsuarioId',req).subscribe((d)=>{
      let result = d.headerResponse.resultResponse;
      console.log('Usuario_Id obtener',Usuario_Id);
      if(result.Status=='OK'){
        let lista: any[] = d.bodyResponse;

        // this.lstUsuario = lista;
        this.usuario=lista[0];
        console.log('ObtenerDatosUsuario', this.usuario,'this.usuario');
        this.cargarDataFormUsuario(this.usuario);

        this.collectionSize = d.bodyResponse.totalElements;  
        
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
  
  cargarDataFormUsuario(usuario: UsuarioDto){
    this.usuario_Id=usuario.Usuario_Id;
    this.formUsuario.setValue({
      Usuario_Id            :usuario.Usuario_Id,
      sUsuLogin             :usuario.sUsuLogin,
      sUsuContrasena        :usuario.sUsuContrasena,
      sUsuApellidos         :usuario.sUsuApellidos,
      sUsuNombres           :usuario.sUsuNombres,
      sUsuDNI               :usuario.sUsuDNI,

      nUsuTipoUsuario_Id    :usuario.nUsuTipoUsuario_Id,
      // sUsuEspecialidad      :usuario.sUsuEspecialidad,
      Especialidad_Id      :usuario.Especialidad_Id,

      sUsuRNE               :usuario.sUsuRNE,
      sUsuColegiatura       :usuario.sUsuColegiatura,

      nUsuEstado            :usuario.nUsuEstado,
      nUsuIpressPreferida_Id:usuario.nUsuIpressPreferida_Id
    });
	
	console.log('nUsuIpressPreferida_Id', this.formUsuario.get('nUsuIpressPreferida_Id')?.value);
	console.log('usuario.nUsuIpressPreferida_Id', usuario.nUsuIpressPreferida_Id);
  }

  crearListernersUsuario(){
    this.formUsuario.valueChanges.subscribe( 
      valor=>{ console.log(valor);}
    );
    // this.formUsuario.statusChanges.subscribe( status=>console.log({ status}));
  }
  private obtenerFirstLine(text: string): string {
    const lines = text.split('\r\n');
    return lines[0];
  }

  guardarUsuario(){
    console.log("Valor de usuario al llegar a guardar",this.formUsuario);

    let u=this.formUsuario.getRawValue();//value
 
    let usuario: UsuarioDto ={
     Usuario_Id	            :    parseInt(u.Usuario_Id)	            
    ,nUsuIpressPreferida_Id	:    parseInt(u.nUsuIpressPreferida_Id)	
    ,sUsuIpress	            :    u.sUsuIpress	            
    ,sUsuLogin	            :    u.sUsuLogin	            
    ,sUsuContrasena	        :    u.sUsuContrasena	        
    ,sUsuApellidos	        :    u.sUsuApellidos	        
    ,sUsuNombres	          :    u.sUsuNombres	          
    ,sUsuDNI	              :    u.sUsuDNI	              
    ,nUsuTipoUsuario_Id	    :    parseInt(u.nUsuTipoUsuario_Id)	    
    ,sUsuTipoUsuario	      :    u.sUsuTipoUsuario	      
    ,Especialidad_Id	      :    parseInt(u.Especialidad_Id)    
    // ,sUsuEspecialidad	      :    u.sUsuEspecialidad	      
    ,sUsuRNE	              :    u.sUsuRNE	              
    ,sUsuColegiatura	      :    u.sUsuColegiatura	      
    ,nUsuEstado	            :    u.nUsuEstado === false ? 0 : 1          
    }

      if(this.formUsuario.invalid){
        Object.values( this.formUsuario.controls).forEach( control=>{
          control.markAsTouched();
        });
        return;
      }

      this.messageAlert.alert_load('Espere porfavor...');
    
      this.api.query('Usuario/Guardar',usuario).subscribe((d)=>{

       
        let result = d.headerResponse.resultResponse;
        console.log('[d] data response',d);
        console.log('data response **',d.bodyResponse);
        let usu:UsuarioDto=d.bodyResponse

        if(result.Status==eServiceStatus.OK){
          this.cargarDataFormUsuario(usu);         

          this.messageAlert.alert_close();
          this.messageAlert.alert_success('success','Proceso','El usuario se ha guardado correctamente');
          
        }else{
          this.messageAlert.alert_error('error','Error..!',this.obtenerFirstLine(d.headerResponse.resultResponse.Description));
        
        }
      },
      (e)=>{
      })
    
  }
  //#endregion


/*==================================================================================
 =                                    Modulo Menu                                  =
 ==================================================================================*/
//#region Modulo Menu


  ListarModuloMenu_UsuarioId(usuario_Id){
    let req = {
      "Id": usuario_Id,
    };
    this.api.query('ModuloMenu/ListarModuloMenu_UsuarioId',req).subscribe((d)=>{
      let result = d.headerResponse.resultResponse;
      

      if(result.Status=='OK'){
        let list: any[] = d.bodyResponse;

        this.lstModuloMenuUsuario = list;
       
        //verificar si la opcion de la Fua del modulo menu usuario esta seleccionada.   
        let oModuloMenuUsuario= list.find(o=>o.ModuloMenu_Id==2)
        this.bSeleccionarModMenUsuarioFua=oModuloMenuUsuario.nUsuModMenEstado==0?false:true;

        if(this.bSeleccionarModMenUsuarioFua){
          this.bSeleccionarModuloFua=true;
        }else{
          this.bSeleccionarModuloFua=false;
        }
        this.collectionSize = d.bodyResponse.totalElements;

        if(list.length==0){
          this.sMensaje = 'No existen ';
        }

      }else{
        // this.toastr.fail(result.Status,result.Description);
      }
    },
    (e)=>{
      this.sMensaje = 'Ocurrio un error al realizar la consulta';
    })  
  }
 
  crearListernersModuloMenu(){
    this.formModuloMenuUsuario.valueChanges.subscribe( 
      valor=>{ console.log(valor);}
    );
  }

  updateSelectedModulo(o:any) {

    this.selectedModulo = this.lstModuloMenuUsuario.filter(item => item.nUsuModMenEstado || !item.nUsuModMenEstado);     
    this.selectedModulo.forEach(item => { item.nUsuModMenEstado = item.nUsuModMenEstado ? 1 : 0; });
    this.selectedModulo.forEach(item => { item.Usuario_Id =this.usuario_Id  });
    
   
    let oModuloMenuUsuario= this.lstModuloMenuUsuario.find(o=>o.ModuloMenu_Id==2)
    this.bSeleccionarModMenUsuarioFua  =oModuloMenuUsuario.nUsuModMenEstado==0?false:true;

    let lstModuloFuaActivo=this.lstModuloFua;     
    this.TotalModuloFua=lstModuloFuaActivo.filter(o => o.Acceso==1).length; 
  
    if(this.bSeleccionarModMenUsuarioFua){
      
      this.bSeleccionarModuloFua=true;

    }else{
      
      this.bSeleccionarModuloFua=false;
      if(this.TotalModuloFua > 0){

          this.messageAlert.alert_info('info','Error..!','No se puede deseleccionar FUA. Tiene modulos fua asignados');
          this.lstModuloMenuUsuario.forEach(oModuloMenuUsuario => {
            if (oModuloMenuUsuario.ModuloMenu_Id === 2) {
              oModuloMenuUsuario.nUsuModMenEstado = 1;
            } 
          });

          return;
         
      }else{
        this.selectDeselectAllCheckbox(0);
      }


    }
    this.guardarModuloMenu();

  }

  guardarModuloMenu(){

    if(this.usuario_Id===0){

      this.messageAlert.alert_info('info','Validación..!','No ha creado el usuario para asignar permisos');
      return;
    }

    this.messageAlert.alert_load('Espere porfavor...');
  
      this.api.query('ModuloMenu/Guardar',this.lstModuloMenuUsuario).subscribe((d)=>{

        console.log('[lstModuloMenuUsuario] data response',d.headerResponse.resultResponse);
        let result = d.headerResponse.resultResponse;
        console.log('data response **',d.bodyResponse);
        let usu:ModuloMenuUsuario[]=d.bodyResponse

        if(result.Status==eServiceStatus.OK){
              
          this.messageAlert.alert_close();
          this.messageAlert.alert_success('success','Proceso','El módulo menu se ha guardado correctamente');

        }else{
         
          this.messageAlert.alert_error('error','Error..!',result.Description);
        }

      },
      (e)=>{
        // this.setComplete('FUA1');
        // this.api.remLoader('fua_full');
      })

   
  }

  
  deselectAll() {
    this.lstModuloMenuUsuario.forEach(checkbox => checkbox.nUsuModMenEstado = 0);
  }

//#endregion

 /*==================================================================================
 =                                    Modulo Fua                                    =
 ==================================================================================*/
//#region Modulo Fua

  ListarModuloFua(usuario_Id){
    console.log(usuario_Id,'ver usuario_Id');
    let req = {
      "Id": usuario_Id,
    };

    this.api.query('Modulo/ListarModuloAcceso_UsuarioId',req).subscribe((d)=>{
      let result = d.headerResponse.resultResponse;
      if(result.Status=='OK'){
        let list: any[] = d.bodyResponse;
        
        console.log(list,'ver ListarModuloAcceso_UsuarioId');
        /*
        Obtener Total de Modulos fuas seleccionadas
        */

          this.TotalModuloFua=(list.filter(o=> o.Acceso==1).length);

        this.lstModuloFua = list;
        this.collectionSize = d.bodyResponse.totalElements;
  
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

  updateSelectedModuloFua(oModuloFua:any) {

    const originalTotalModuloFua = this.TotalModuloFua;

    this.lstModuloFua.forEach(item => {
     
      if (item.Modulo_Id === oModuloFua.Modulo_Id) {
        item.Acceso = oModuloFua.Acceso;
      }
    });
    this.lstModuloFua.forEach(item => { item.Acceso = item.Acceso ? 1 : 0; });
    this.lstModuloFua.forEach(item => { item.Usuario_Id =this.usuario_Id  });  
    this.TotalModuloFua = this.lstModuloFua.filter(item => item.Acceso === 1).length;
    
    // Buscar el elemento con Modulo_Id igual a 1
    this.lstModuloMenuUsuario.find(o=>o.ModuloMenu_Id==2)
  let oModulo = this.lstModuloFua.find(item => item.Modulo_Id === 1);

  if (this.TotalModuloFua === 1 && originalTotalModuloFua !== 1 && oModulo) {
    oModulo.Acceso = 1;
  }


    if(this.bSeleccionarModMenUsuarioFua){
      this.guardarModuloFua();
    }else{
      this.selectDeselectAllCheckbox(0);
    }

  }
  selectElement(oModuloFua: any) {
    // Marcar el elemento como seleccionado (por ejemplo, configurar su propiedad 'checked' a true)
    oModuloFua.Acceso = true;
  }
  guardarModuloFua(){
    let lstModulo:ModuloFua[]=[];
    console.log(this.selectedModulo,'selectedModulo');
    console.log(this.lstModuloFua,'lstModuloFua');
    console.log(this.usuario_Id);

    this.messageAlert.alert_load('Espere porfavor...');
  
   this.api.query('Modulo/Guardar',this.lstModuloFua).subscribe((d)=>{

    console.log('[lstModuloFua] data response',d.headerResponse.resultResponse);
    let result = d.headerResponse.resultResponse;
    console.log('data response **',d.bodyResponse);
    let usu:ModuloMenuUsuario[]=d.bodyResponse

    if(result.Status==eServiceStatus.OK){
              
      this.messageAlert.alert_close();
      this.messageAlert.alert_success('success','Proceso','El módulo fua se ha guardado correctamente');



      let o=this.lstModuloFua;
      this.TotalModuloFua=o.filter(o => o.Acceso==1).length; 

      //actualiza la variable global
     
      if(this.TotalModuloFua==0){
        // this.bSeleccionarModuloFua=true;
      }


    }else{
      this.messageAlert.alert_error('error','Error..!',result.Description);
    }
  },
  (e)=>{

  })

   
  }
  //#endregion

  selectDeselectAllCheckbox(habilitar:number) {
    for (const oModuloFua of this.lstModuloFua) {
      oModuloFua.Acceso = habilitar;
    }

    // this.guardarModuloFua();
  }
 

  /*
  
  selectDeselectCheckbox(checkboxType: string) {
    if (checkboxType === 'select') {
      this.selectDeselectAllCheckbox(1);
      this.chkSelectTodosModuloFua = true;
      this.chkDeselectTodosModuloFua = false;
    } else if (checkboxType === 'deselect') {
      this.selectDeselectAllCheckbox(0);
      this.chkSelectTodosModuloFua = false;
      this.chkDeselectTodosModuloFua = true;
    } else {
      this.chkSelectTodosModuloFua = false;
      this.chkDeselectTodosModuloFua = false;
    }
  }
  */
 
 
}
