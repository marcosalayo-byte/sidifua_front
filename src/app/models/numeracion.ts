import { IpressDto } from './ipress';

export class NumeracionDto{
	Numeracion_Id: number;
	nNumIpress_Id: number;
	nNumNumeroInicial: number;
	nNumEstado: number;
	nNumUsuario_Id: number;
	ipress: IpressDto;
}