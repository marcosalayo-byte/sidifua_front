export interface DxProducto{
    DiaMedicamento_Id: number;
    Diagnostico_Id: number;
    dDiaMedFecha_Act: string;
    nDiaMedUsuario_Id: number;

    Medicamento_Id: number;
    nDiaMedPrescripcion: number;
    nDiaMedEntregado: number;
    sMedCodigoSISMED: string;
    sMedNombre: string;
    sMedPresentacion: string;
}
export interface DxDispositivo{
    DiaProductoSanitario_Id: number;
    Diagnostico_Id: number;
    dDiaProFecha_Act: string;
    nDiaProUsuario_Id: number;

    ProductoSanitario_Id: number;
    nDiaProPrescripcion: number;
    nDiaProEntregado: number;
    sProCodigo: string;
    sProNombre: string;
    sProPresentacion: string;
}
export interface DxProcedimiento{
    DiaProcedimiento_Id: number;
    Diagnostico_Id: number;
    dDiaPrcFecha_Act: string;
    nDiaPrcUsuario_Id: number;

    Procedimiento_Id: number;
    sDiaPrcIndicacion: string;
    sDiaPrcEje: string;
    sDiaPrcResultado: string;
    sPrcCodigo: string;
    sPrcNombre: string;
}
export interface DxSubcomponente{
    DiaSubComponente_Id: number;
    Diagnostico_Id: number;
    dDiaSubFecha_Act: string;
    nDiaSubUsuario_Id: number;

    SubComponente_Id: number;
    sDiaSubCaracteristica: string;
    sDiaSubPrescripcion: string;
    sDiaSubEje: string;
    sDiaSubResultado: string;
    sDiaSubNoTicket: string;
    sDiaSubPo: string;
    sSubCodigo: string;
    sSubNombre: string;
}
export interface Dx {
    Fua_Id: number;
    Diagnostico_Id: number;
    dDiaFecha_Act: string;
    nDiaUsuario_Id: number;

    sDiaDescripcionIngreso: string;
    sDiaTipoIngreso: string;
    sDiaCIE10Ingreso: string;
    sDiaDescripcionSalida: string;
    sDiaTipoSalida: string;
    sDiaCIE10Salida: string;

    LstDiagnostico_Medicamento: DxProducto[];
    LstDiagnostico_ProductoSanitario: DxDispositivo[];
    LstDiagnostico_Procedimiento: DxProcedimiento[];
    LstDiagnostico_SubComponente: DxSubcomponente[];
}
