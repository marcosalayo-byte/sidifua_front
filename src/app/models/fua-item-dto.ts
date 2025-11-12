export interface FuaItemDTO {
  Fua_Id: number;
  nFuaIpress_Id: number;
  dFUAFechaAtencion: string;
  dFuaHoraAtencion: string;
  sFuaNro: string;
  sPerDocumento: string;
  sPrsNombreCompleto: string;
  nFuaEstado: number;
  nFuaEstadoEnvio?: number;
  seleccionado?: boolean;
  sPreCodigo?: string;
  nFuaAceptacion?: number;
  IdEstadoEnvio?: number;
  cRutaAnexo1:string;
  cRutaAnexo2:string;
}

export interface FuaDTO {
  Fua_Id: number;
  sFuaNro1: string;
  sFuaNro2: string;
  sFuaNro3: string;
}

export interface FuaAprobacionDTO {
  Fua_Id: number;
  nFuaAceptacion: number;
  sFuaAceptacionComentario: string;
}
