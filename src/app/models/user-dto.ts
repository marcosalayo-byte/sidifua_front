export enum eModulo{
    GENERAL = 1,
    TRIAJE = 2,
    DIAGNOSTICO = 3,
    FARMACIA = 4,
    PRODUCTO = 5,
    PROCEDIMIENTO = 6,
    SUBCOMPONENTE = 7,
    FIRMA = 8,
    ELIMINAR_FUA = 9,
    VACUNAS = 10,
    ELIMINAR_INFORME = 11
}
export interface UserModulo{
    Modulo_Id: eModulo
}
export interface UserDTO {
    param1: number;
    param2: number;
    sPrsNombrePersonal: string;
    sUsuExpiracion:string
    sUsuLogin: string;
    LstUsuario_Modulo: UserModulo[];

}
export class loginDTO {
    sUsuLogin: string;
    sUsuPassword: string;

}
export class changePasswordDTO {
    sUsuLogin: string;
    sUsuPassword: string;
    sUsuNewPassword: string;
}

export class User {
    param1: number;
    param2: number;
    sPrsNombrePersonal: string;
    sUsuLogin: string;
    LstUsuario_Modulo: UserModulo[];

}
