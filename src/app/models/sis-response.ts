export interface SISDataResponse{
    sFUADisaAsegurado: string;
    sFuaNumAsegurado: string;
    sFuaNumeroAsegurado: string;
    sPerApellidoPaterno: string;
    sPerApellidoMaterno: string;
    sPerPrimerNombre: string;
    sPerOtrosNombres: string;
    estado: string;
    table: string;
}
export interface SISResponse {
    success: boolean;
    message: string;
    data: SISDataResponse|null;
}
