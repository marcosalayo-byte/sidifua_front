export class ExamenCampoDto {
    ExamenCampo_Id	    :number;    
    Examen_Id		    :number;    
    sExaCamNombre	    :string;    
    nExaCamEsNumerico   :boolean;
    sExaCamValor	    :string;    
    nExaCamTipo		    :number;
    sExaCamTipo		    :string;
    nExaCamOrden	    :number;    
    sExaCamUnidad	    :string;    
    sExaCamRango	    :string;  
    sExaCamDescricion   :string; 
    sExaCamMetodoEnsayo :string; 
    nExaCamEstado	    :number;
    nExaCamUsuario_Id   :number;
}

export class ExamenDto {

    Examen_Id		    :number;    
    Procedimiento_Id    :number;    
    sExaCodigo	        :string;
    sExaNombre          :string;  
    sExaDescripcion     :string;  
    nExaEstado	        :number;
    nExaUsuario_Id	    :number;

    Fua_Id              :number;
    sFuaNro             :string; 
    Ipress_Id           :number;
    nPersona_Id         :number;
    sPerDocumento       :string; 
    sPerNombres         :string; 
    dExaFechaExamen     :Date;

}


export class ExamenDtoApi {

    value		        :number;    
    viewValue	        :string;
    viewValue2          :string;  
}


export class ExamenPersonaDto {

    Fua_Id  		    :number;  
    sFuaNro             :string;  
    sExaNombre          :string;  

    Examen_Id		    :number;    
    sExaCodigo          :string;
    nPersona_Id	        :number;

    sPerDocumento       :string;  
    sPerNombres         :string;  
    dExaFechaExamen     :Date

}

export class Examen {

    Examen_Id		    :number;    
    Procedimiento_Id    :number;    
    sPrcNombre          :string;
    sExaCodigo	        :string;
    sExaNombre          :string;  
    sExaDescripcion     :string;  
    nExaEstado	        :number;
    nExaUsuario_Id	    :number;
}

export class ExamenCampo {
    ExamenCampo_Id	    :number;    
    Examen_Id		    :number;    
    sExaCamNombre	    :string;    
    nExaCamEsNumerico   :boolean;
    sExaCamValor	    :string;    
    nExaCamTipo		    :number;
    sExaCamTipo		    :string;
    nExaCamOrden	    :number;    
    sExaCamUnidad	    :string;    
    sExaCamRango	    :string;  
    sExaCamDescricion   :string; 
    sExaCamMetodoEnsayo :string; 
    nExaCamEstado	    :number;
    nExaCamUsuario_Id   :number;
}