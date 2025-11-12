import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class UtilesService {

  constructor() { }

  soloNumeros(event: KeyboardEvent) {
    const input = event.target as HTMLInputElement;
    const valorOriginal = input.value;
    const valorSinNoNumeros = valorOriginal.replace(/[^0-9]/g, '');
    if (valorOriginal !== valorSinNoNumeros) {
      input.value = valorSinNoNumeros;
      event.preventDefault();
    }
  }

}
